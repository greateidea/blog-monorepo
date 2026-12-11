import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'fs-extra';
import { fileURLToPath } from 'node:url';

/**
 * 发布构建入口（供 .github/workflows/release.yml 的 Build Project 步骤调用）
 *
 * 来龙去脉：
 * 1. 原来的发布构建直接用 `pnpm -w run build:changed`，也就是
 *      turbo run build:prod --filter='...[origin/main]'
 *    turbo 的过滤规则是「自 origin/main 以来发生改动的包 + 依赖这些包的包」。
 *    实测：当检出的 HEAD 就是 origin/main 本身时（手动 workflow_dispatch），
 *    或者刚把 changeset 发布 PR 合并进 main、工作区与 origin/main 完全一致时，
 *    这个过滤结果会是 0 个包（--dry=json 的 packages 为空数组），
 *    于是一个包都不构建。
 * 2. scripts/collect-dist.mjs 对缺失的产物目录只 console.warn 然后跳过，
 *    如果两个应用的 dist 都不存在，根目录 dist/ 就是空目录，
 *    而 deploy job 仍然会 `wrangler pages deploy dist/`——
 *    等于把线上站点发布成空目录（全站 404）。这是必须堵住的缺口。
 *
 * 所以这里的策略是：
 *   - 保留增量构建（CI 效率，老板明确要求）：有真实改动时只构建受影响的包。
 *   - 当增量过滤挑出 0 个包时兜底全量构建（turbo run build:prod）。
 *
 * 为什么兜底全量可以接受：
 *   turbo 有本地/远程缓存，未改动的包直接命中缓存（实测同一台机器上，
 *   全量构建冷缓存约 13s，热缓存约 2s），代价远小于发一个空站点出去。
 *
 * 退出码：
 *   任何一步失败都会立刻以非 0 退出；构建完成后还会再确认 dist/ 里
 *   至少有一个 .html 文件，否则同样以非 0 退出，绝不让空产物进入部署。
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// 优先用仓库根安装的 turbo（CI 在 pnpm install 之后一定存在）。
// 退回 `turbo` 依赖 PATH，方便在极端环境下运行。
const turboBin = path.join(rootDir, 'node_modules', '.bin', 'turbo');
const turboCmd = fs.existsSync(turboBin) ? turboBin : 'turbo';

// 与 package.json 里 build:changed 使用的是同一个过滤表达式
const CHANGED_FILTER = '...[origin/main]';

function run(cmd, args, options = {}) {
  const result = spawnSync(cmd, args, {
    cwd: rootDir,
    stdio: options.capture ? 'pipe' : 'inherit',
    encoding: 'utf8',
    env: process.env,
    // dry-run 的 JSON 可能比较大，给足缓冲区
    maxBuffer: 64 * 1024 * 1024
  });

  if (result.error) {
    throw result.error;
  }
  return result;
}

/**
 * 用 turbo 的 --dry=json 计算出「增量构建会影响哪些包」。
 * 注意：packages 数组里会包含一个 "//" 根包条目（它永远算「改动」），
 * 必须排除掉，否则 0 个真实应用的场景会被误判成有改动。
 */
function detectChangedPackages() {
  const result = run(turboCmd, ['run', 'build:prod', `--filter=${CHANGED_FILTER}`, '--dry=json'], {
    capture: true
  });

  if (result.status !== 0) {
    // 过滤表达式本身跑不通（例如缺少 origin/main、turbo 异常）时，
    // 不能静默当成「没改动」继续，否则会掩盖真实的配置错误。
    console.error('❌ 无法计算增量构建范围（turbo --dry=json 失败）');
    console.error(result.stderr || result.stdout);
    process.exit(result.status ?? 1);
  }

  let dryRun;
  try {
    dryRun = JSON.parse(result.stdout);
  } catch (err) {
    console.error('❌ 解析 turbo --dry=json 输出失败:', err.message);
    console.error(result.stdout.slice(0, 2000));
    process.exit(1);
  }

  const packages = Array.isArray(dryRun.packages) ? dryRun.packages : [];
  // "//" 是 turbo 插入的根包占位条目，不代表任何真实应用/库
  return packages.filter(pkg => pkg !== '//');
}

function collectDist() {
  const result = run(process.execPath, [path.join(rootDir, 'scripts', 'collect-dist.mjs')]);
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function assertDistNotEmpty() {
  const distDir = path.join(rootDir, 'dist');
  if (!fs.existsSync(distDir)) {
    console.error('❌ 构建结束但 dist/ 不存在，拒绝部署');
    process.exit(1);
  }

  let total = 0;
  let html = 0;
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        total += 1;
        if (entry.name.endsWith('.html')) html += 1;
      }
    }
  };
  walk(distDir);

  if (total === 0 || html === 0) {
    console.error(`❌ 构建结束但 dist/ 产物为空（文件 ${total} 个，HTML ${html} 个），拒绝部署`);
    process.exit(1);
  }

  console.log(`✅ 产物确认：dist/ 共 ${total} 个文件，其中 ${html} 个 HTML`);
}

function main() {
  console.log('🔎 计算自 origin/main 以来的增量构建范围...');
  const changedPackages = detectChangedPackages();

  if (changedPackages.length > 0) {
    // 正常路径：本次发布有真实改动，保持增量构建的 CI 效率
    console.log(
      `🚀 增量构建：${changedPackages.length} 个包受影响（${changedPackages.join(', ')}）`
    );
    const result = run(turboCmd, ['run', 'build:prod', `--filter=${CHANGED_FILTER}`]);
    if (result.status !== 0) {
      console.error('❌ 增量构建失败');
      process.exit(result.status ?? 1);
    }
    collectDist();
  } else {
    // 兜底路径：HEAD 就是 origin/main，增量为 0 个包。
    // 若不兜底，dist/ 会是空目录，部署后线上全站 404，所以这里必须全量构建。
    // turbo 缓存会让未改动包命中缓存，代价可接受（实测冷 13s / 热 2s）。
    console.log(
      '⚠️  增量过滤结果为空（HEAD 与 origin/main 一致），兜底执行全量构建，避免发布空产物'
    );
    const result = run(turboCmd, ['run', 'build:prod']);
    if (result.status !== 0) {
      console.error('❌ 兜底全量构建失败');
      process.exit(result.status ?? 1);
    }
    collectDist();
  }

  assertDistNotEmpty();
}

main();