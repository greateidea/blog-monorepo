---
"@blog/utils": patch
"@blog/blog-ssr": patch
---

修复 retryTagRequest 重试域名未归一化导致 url.host 生成 `https://https/...` 坏地址的问题，并把调用方改为传裸主机名。
