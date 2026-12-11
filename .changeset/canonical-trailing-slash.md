---
"@blog/SpringCatTech-blog": patch
"@blog/blog-ssr": patch
---

统一站内文章链接与 canonical/og:url 的尾斜杠形式，让 canonical 与 Cloudflare Pages 目录路由最终停留的 URL 一致：站内链接不再多一跳 308，各文章页（含 /podman/）的 canonical 与 og:url 指向自身。