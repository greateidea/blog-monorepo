type RetryTagRequestOptions = {
    onFailed?: () => void
    yieldPaint?: boolean
    includeTagNames?: string[]
    includePaths?: string[]
    filter?: (e: Event) => boolean
}

type RetriableElement = HTMLElement & { src?: string; href?: string }

export function retryTagRequest(
    retryDomains: string[] = [],
    options: RetryTagRequestOptions = {}
) {
    if (!retryDomains?.length) { return }

    const retryPathToIndex: Record<string, number> = {}
    const {
        onFailed = () => { },
        yieldPaint = false,
        includeTagNames = [],
        includePaths = [],
        // 安全默认值：放行，真正的筛选交给 includeTagNames / includePaths。
        // 这个函数会被序列化进内联脚本，调用方漏传 filter 时若这里没有默认值，
        // 执行到 !filter(e) 就会抛 "filter is not a function"，整个监听器失效。
        filter = () => true,
    } = options

    // 把重试域名归一化成裸主机名（host[:port]）。
    // URL.host 只接受裸主机名：传 "https://cdn.example.com" 会得到 "https://https/..." 这种坏地址。
    // ⚠️ 本函数会被 serializeScript 序列化进内联脚本，必须自包含：
    // 只引用自身局部变量和字面量，不要引用模块级常量或外部 helper，否则压缩改名后会 ReferenceError。
    function toHost(domain: string) {
        const raw = String(domain ?? '').trim()
        if (!raw) return ''
        const hasScheme = raw.indexOf('://') !== -1
        try {
            const parsed = new URL(hasScheme ? raw : 'https://' + raw)
            // 裸主机名输入不接受夹带路径/查询（如 "cdn.example.com/foo"），避免误当成 host
            if (!hasScheme && parsed.pathname !== '/') {
                throw new Error('not a bare host')
            }
            return parsed.host // host 自带端口，不含 scheme / path
        } catch {
            console.warn('[retryTagRequest] 非法重试域名，已跳过:', domain)
            return ''
        }
    }

    function retryNocorsRequest(e: Event) {
        if (!e || !e.target) return

        const target = e.target as RetriableElement

        try {
            // LINK 的地址在 href，SCRIPT 的地址在 src（两者都是解析后的绝对 URL）
            const resourceUrl = target.src || target.href
            if (!includeTagNames.includes(target.tagName) ||
                !filter(e) ||
                !resourceUrl ||
                !includePaths.includes(resourceUrl) ||
                e instanceof ErrorEvent
            ) {
                return
            }

            const url = new URL(resourceUrl)
            const path = url.pathname

            if (!retryPathToIndex[path]) {
                retryPathToIndex[path] = 0
            }

            const retryDomain = retryDomains[retryPathToIndex[path]]
            const retryHost = toHost(retryDomain)
            if (retryHost) {
                url.host = retryHost
                const isLink = target.tagName === 'LINK'
                const elem = document.createElement(isLink ? 'link' : 'script')
                if (isLink) {
                    const linkElem = elem as HTMLLinkElement
                    linkElem.rel = 'stylesheet'
                    linkElem.href = url.toString()
                } else {
                    (elem as HTMLScriptElement).src = url.toString()
                }
                if (yieldPaint) {
                    document.head.appendChild(elem)
                } else {
                    // 插在失败元素的后面：LINK 在 <head>，SCRIPT 在 <body> 或 <head>，
                    // 不能写死 document.body（参照节点不是 body 的子节点会抛 NotFoundError）
                    const parent = target.parentNode || document.head
                    parent.insertBefore(elem, target.nextSibling)
                }
                retryPathToIndex[path]++
            } else {
                // 域名用尽或非法（空值/无法归一化）时停止重试，绝不构造坏 URL
                window.removeEventListener('error', retryNocorsRequest)
                onFailed()
            }
        } catch (error) {
            console.error(error)
        }
    }
    window.addEventListener('error', retryNocorsRequest, true) // 重要‼️注意⚠️错误事件在不冒泡 所以必须在捕获阶段监听
}