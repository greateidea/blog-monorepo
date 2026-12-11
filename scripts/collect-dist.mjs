import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

// 获取当前文件路径上下文
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 定义根目录路径
const rootDir = path.resolve(__dirname, '..');
const targetDir = path.resolve(rootDir, 'dist');

// 【核心配置】定义要拷贝的应用映射关系
const appsToCopy = [
  {
    // 源地址：子应用的构建产物
    source: path.resolve(rootDir, 'apps/blog-ssr/dist/client'),
    // 目标地址：根目录 dist 下的子文件夹名
    // 最终访问路径可能是 https://yoursite.com/blog
    target: path.resolve(targetDir),
  },
  {
    source: path.resolve(rootDir, 'apps/blog-index/dist'),
    target: path.resolve(targetDir),
  }
];

async function run() {
  console.log('📦 开始归拢构建产物...');

  // 1. 确保目标根 dist 存在，且是空的（清理旧文件）
  // 资深提示：emptydir 会自动创建目录，如果存在则清空，非常安全
  await fs.emptyDir(targetDir);
  console.log(`✅ 已清空根目录 dist: ${targetDir}`);

  // 2. 遍历拷贝
  for (const app of appsToCopy) {
    if (await fs.pathExists(app.source)) {
      await fs.copy(app.source, app.target);
      console.log(`✨ [${path.basename(app.target)}] 拷贝成功`);
    } else {
      console.warn(`⚠️  警告: 未找到源目录 ${app.source}，跳过拷贝。可能是该应用未构建或构建失败。`);
    }
  }

  // 3. 【部署前闸门】统计 dist/ 里的文件数并确认有 HTML 产物。
  // 只 console.warn 跳过不存在的源目录，会让「一个都没拷贝」也顺利走到
  // `wrangler pages deploy dist/`，把线上站点发成空目录（全站 404）。
  // 所以这里必须硬失败：产物为空或没有任何 .html 时直接退出 1。
  const files = await listFiles(targetDir);
  const htmlFiles = files.filter(file => file.endsWith('.html'));

  if (files.length === 0 || htmlFiles.length === 0) {
    console.error(
      `❌ 产物为空，拒绝部署，否则会把线上站点发成 404（dist: ${targetDir}，文件数 ${files.length}，HTML 数 ${htmlFiles.length}）`
    );
    process.exit(1);
  }

  console.log(`✅ 产物校验通过：dist 共 ${files.length} 个文件，其中 ${htmlFiles.length} 个 HTML`);
  console.log('🎉 所有产物归拢完毕！');
}

// 递归列出目录下所有文件的绝对路径（不依赖较新 Node 的 recursive readdir）
async function listFiles(dir) {
  const result = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      result.push(...(await listFiles(fullPath)));
    } else {
      result.push(fullPath);
    }
  }

  return result;
}

run().catch(err => {
  console.error('❌ 归拢失败:', err);
  process.exit(1);
});
