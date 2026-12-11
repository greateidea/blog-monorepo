---
"@blog/blog-ssr": patch
"@blog/utils": patch
---

修复两处既有问题：

- ChatWidget 面板高度改为 `min(480px, calc(100dvh - 144px))`，矮视口下不再顶边出屏，正常视口仍保持 480px。
- 文章页内联的 `retryTagRequest` 脚本：调用方把选项写成了 `include`（应为 `includePaths`）且 `filter` 被 `JSON.stringify` 静默丢弃，导致运行时 `TypeError`、过滤逻辑从未生效。现在 `serializeScript` 会保留函数参数，`retryTagRequest` 的选项全部可选并带安全默认值，同时支持 LINK(href)/SCRIPT(src) 两类资源。