# @blog/blog-ssr

## 0.3.5

### Patch Changes

- 9dd7cc4: 修复 retryTagRequest 重试域名未归一化导致 url.host 生成 `https://https/...` 坏地址的问题，并把调用方改为传裸主机名。
- Updated dependencies [9dd7cc4]
  - @blog/utils@0.1.3

## 0.3.4

### Patch Changes

- 6567b41: 修复两处既有问题：
  - ChatWidget 面板高度改为 `min(480px, calc(100dvh - 144px))`，矮视口下不再顶边出屏，正常视口仍保持 480px。
  - 文章页内联的 `retryTagRequest` 脚本：调用方把选项写成了 `include`（应为 `includePaths`）且 `filter` 被 `JSON.stringify` 静默丢弃，导致运行时 `TypeError`、过滤逻辑从未生效。现在 `serializeScript` 会保留函数参数，`retryTagRequest` 的选项全部可选并带安全默认值，同时支持 LINK(href)/SCRIPT(src) 两类资源。

- Updated dependencies [6567b41]
  - @blog/utils@0.1.2

## 0.3.3

### Patch Changes

- d33ca40: 首页（`/`）补 canonical 与 og 标签：`apps/blog-index/index.html` 增加 `rel="canonical"`、`og:title`、`og:description`、`og:url`、`og:site_name`、`og:type`、`og:image` 与 `twitter:card`，地址统一为 `https://blog.cybernerve.cn/`（带尾斜杠），与 blog-ssr 子页面（`entry-server-ssg.tsx`）的实现保持一致。根因是 `scripts/collect-dist.mjs` 用 `apps/blog-index/dist/index.html` 覆盖了 blog-ssr 的首页产物，而 blog-index 的静态模板此前没有这些标签。

## 0.3.2

### Patch Changes

- 201ea5e: 统一站内文章链接与 canonical/og:url 的尾斜杠形式，让 canonical 与 Cloudflare Pages 目录路由最终停留的 URL 一致：站内链接不再多一跳 308，各文章页（含 /podman/）的 canonical 与 og:url 指向自身。

## 0.3.1

### Patch Changes

- 9ae7df9: 补记：域名迁到 blog.cybernerve.cn（该改动此前已合并但漏了 changeset，这里补上避免 changelog 遗漏）
- 9ae7df9: 发布构建兜底：增量过滤结果为空时改为全量构建，collect-dist 增加空产物闸，并把 changeset 发布流程写入 AGENTS.md

## 0.3.0

### Minor Changes

- e66f311: 微前端集成AI RAG对话框项目

## 0.2.6

### Patch Changes

- acc6607: 增加github action 配置
- 22cc662: 增加playwrite应用 增加项目浏览器自动化测试
- Updated dependencies [acc6607]
  - @blog/ui-lib@1.1.2
  - @blog/utils@0.1.1

## 0.2.5

### Patch Changes

- 4447e06: 新增utils包 vite 测试 tslint eslint配置 新增链接重试函数 序列化函数 博客新增序列化重试函数 优化噪音效果
- Updated dependencies [4447e06]
  - @blog/utils@0.1.0

## 0.2.4

### Patch Changes

- 6e0a9b3: 增加谷歌字体加载优化

## 0.2.3

### Patch Changes

- b409f8e: 博客标题层级修复 噪音效果优化

## 0.2.2

### Patch Changes

- 200b381: 新增packages下的eslint模块 新增全局eslint配置 turbo eslint配置 各应和包用接入eslint配置增加依赖
- Updated dependencies [200b381]
  - @blog/ui-lib@1.1.1

## 0.2.1

### Patch Changes

- 3cd65f6: 主页新增sentry 名称更新 博客噪音优化

## 0.2.0

### Minor Changes

- 1d83b93: 噪声UI增加参数 博客主页噪声效果优化 博客标题增加噪声效果 博客增加sentry 增加依赖 增加配置 增加上传sourcemp

### Patch Changes

- Updated dependencies [1d83b93]
  - @blog/ui-lib@1.1.0

## 0.1.1

### Patch Changes

- dc91b90: 完成所有打包后按顺序copy应用打包产物到根目录dist

## 0.1.0

### Minor Changes

- 254675a: 全局新增测试包和测试配置以及commit拦截配置，各应用新增测试包和测试配置以及相关ts配置和测试用例
