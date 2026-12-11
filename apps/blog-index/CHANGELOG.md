# @blog/SpringCatTech-blog

## 0.4.15

### Patch Changes

- d33ca40: 首页（`/`）补 canonical 与 og 标签：`apps/blog-index/index.html` 增加 `rel="canonical"`、`og:title`、`og:description`、`og:url`、`og:site_name`、`og:type`、`og:image` 与 `twitter:card`，地址统一为 `https://blog.cybernerve.cn/`（带尾斜杠），与 blog-ssr 子页面（`entry-server-ssg.tsx`）的实现保持一致。根因是 `scripts/collect-dist.mjs` 用 `apps/blog-index/dist/index.html` 覆盖了 blog-ssr 的首页产物，而 blog-index 的静态模板此前没有这些标签。

## 0.4.14

### Patch Changes

- 201ea5e: 统一站内文章链接与 canonical/og:url 的尾斜杠形式，让 canonical 与 Cloudflare Pages 目录路由最终停留的 URL 一致：站内链接不再多一跳 308，各文章页（含 /podman/）的 canonical 与 og:url 指向自身。

## 0.4.13

### Patch Changes

- 9ae7df9: 补记：域名迁到 blog.cybernerve.cn（该改动此前已合并但漏了 changeset，这里补上避免 changelog 遗漏）
- 9ae7df9: 发布构建兜底：增量过滤结果为空时改为全量构建，collect-dist 增加空产物闸，并把 changeset 发布流程写入 AGENTS.md

## 0.4.12

### Patch Changes

- 4a4793f: 根据tag历史对比提取修改信息

## 0.4.11

### Patch Changes

- ef3bd49: 提取当前变更

## 0.4.10

### Patch Changes

- 22b3064: 支持合并子应用changsetmd

## 0.4.9

### Patch Changes

- 9612dd2: 支持 GitHub Release + 自动读取changelog

## 0.4.8

### Patch Changes

- a9851d6: Test 排除changeset action 提交的PR 打包部署前输出带版本号的release、tag分支 进一步支持手动触发+ 支持环境分支选择 +支持分级跳过检查

## 0.4.7

### Patch Changes

- 06df8af: 构建发布至cloudflare

## 0.4.6

### Patch Changes

- 4bd90b3: build & publish

## 0.4.5

### Patch Changes

- 73db1da: readme blog

## 0.4.4

### Patch Changes

- bdd213b: readme

## 0.4.3

### Patch Changes

- acc6607: 增加github action 配置
- Updated dependencies [acc6607]
  - @blog/ui-lib@1.1.2

## 0.4.2

### Patch Changes

- 200b381: 新增packages下的eslint模块 新增全局eslint配置 turbo eslint配置 各应和包用接入eslint配置增加依赖
- Updated dependencies [200b381]
  - @blog/ui-lib@1.1.1

## 0.4.1

### Patch Changes

- 3cd65f6: 主页新增sentry 名称更新 博客噪音优化

## 0.4.0

### Minor Changes

- 1d83b93: 噪声UI增加参数 博客主页噪声效果优化 博客标题增加噪声效果 博客增加sentry 增加依赖 增加配置 增加上传sourcemp

### Patch Changes

- Updated dependencies [1d83b93]
  - @blog/ui-lib@1.1.0

## 0.3.0

### Minor Changes

- a743a1f: y

### Patch Changes

- Updated dependencies [a743a1f]
  - @blog/ui-lib@1.0.0

## 0.2.1

### Patch Changes

- dc91b90: 完成所有打包后按顺序copy应用打包产物到根目录dist

## 0.2.0

### Minor Changes

- 254675a: 全局新增测试包和测试配置以及commit拦截配置，各应用新增测试包和测试配置以及相关ts配置和测试用例

## 0.1.0

### Minor Changes

- dbacfde: 移除indexhtml中遗留的固定名称css资源引入
