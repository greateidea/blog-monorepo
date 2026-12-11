---
"@blog/SpringCatTech-blog": patch
"@blog/blog-ssr": patch
---

首页（`/`）补 canonical 与 og 标签：`apps/blog-index/index.html` 增加 `rel="canonical"`、`og:title`、`og:description`、`og:url`、`og:site_name`、`og:type`、`og:image` 与 `twitter:card`，地址统一为 `https://blog.cybernerve.cn/`（带尾斜杠），与 blog-ssr 子页面（`entry-server-ssg.tsx`）的实现保持一致。根因是 `scripts/collect-dist.mjs` 用 `apps/blog-index/dist/index.html` 覆盖了 blog-ssr 的首页产物，而 blog-index 的静态模板此前没有这些标签。