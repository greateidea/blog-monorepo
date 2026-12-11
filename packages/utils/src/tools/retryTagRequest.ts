type RetryTagRequestOptions = {
    onFailed: () => void
    yieldPaint: boolean
    includeTagNames: string[]
    includePaths: string[]
    filter: (e: Event) => boolean
}

export function retryTagRequest(
    retryDomains: string[] = [],
    options: RetryTagRequestOptions = {
        onFailed: () => { },
        yieldPaint: false,
        includeTagNames: [],
        includePaths: [],
        filter: (e) => !!e
    }
) {
    if (!retryDomains?.length) { return }

    const retryPathToIndex: Record<string, number> = {}
    const { onFailed, yieldPaint, includeTagNames, filter, includePaths } = options

    function retryNocorsRequest(e: Event) {
        if (!e || !e.target) return

        const target = e.target as HTMLScriptElement

        try {
            if (!includeTagNames.includes(target.tagName) ||
                !filter(e) ||
                !includePaths.includes(target.src) ||
                e instanceof ErrorEvent
            ) {
                return
            }

            const url = new URL(target.src)
            const path = url.pathname

            if (!retryPathToIndex[path]) {
                retryPathToIndex[path] = 0
            }

            const retryDomain = retryDomains[retryPathToIndex[path]]
            url.host = retryDomain
            if (retryDomain) {
                const scriptElem = document.createElement('script')
                scriptElem.src = url.toString()
                if (yieldPaint) {
                    document.head.appendChild(scriptElem)
                } else {
                    document.body.insertBefore(scriptElem, target)
                }
                retryPathToIndex[path]++
            } else {
                window.removeEventListener('error', retryNocorsRequest)
                onFailed()
            }
        } catch (error) {
            console.error(error)
        }
    }
    window.addEventListener('error', retryNocorsRequest, true) // 重要‼️注意⚠️错误事件在不冒泡 所以必须在捕获阶段监听
}