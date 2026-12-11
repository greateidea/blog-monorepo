# @blog/utils

## 0.1.3

### Patch Changes

- 9dd7cc4: 修复 retryTagRequest 重试域名未归一化导致 url.host 生成 `https://https/...` 坏地址的问题，并把调用方改为传裸主机名。

## 0.1.2

### Patch Changes

- 6567b41: 修复两处既有问题：
  - ChatWidget 面板高度改为 `min(480px, calc(100dvh - 144px))`，矮视口下不再顶边出屏，正常视口仍保持 480px。
  - 文章页内联的 `retryTagRequest` 脚本：调用方把选项写成了 `include`（应为 `includePaths`）且 `filter` 被 `JSON.stringify` 静默丢弃，导致运行时 `TypeError`、过滤逻辑从未生效。现在 `serializeScript` 会保留函数参数，`retryTagRequest` 的选项全部可选并带安全默认值，同时支持 LINK(href)/SCRIPT(src) 两类资源。

## 0.1.1

### Patch Changes

- acc6607: 增加github action 配置

## 0.1.0

### Minor Changes

- 4447e06: 新增utils包 vite 测试 tslint eslint配置 新增链接重试函数 序列化函数 博客新增序列化重试函数 优化噪音效果
