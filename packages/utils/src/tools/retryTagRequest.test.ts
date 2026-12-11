import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { retryTagRequest } from './retryTagRequest';

/**
 * retryTagRequest 监听 window 的捕获阶段 error 事件，用 DOM 变化观察行为。
 *
 * 注意：retryDomains 里的值会被赋给 `url.host`，所以这里用「裸主机名」
 * （fastly.jsdelivr.net），不要带 https:// 前缀。
 */
const FALLBACK_HOST = 'fastly.jsdelivr.net';
const CSS_URL = 'https://cdn.jsdelivr.net/npm/some-pkg@1.0.0/result.css';

let errorHandlers: EventListener[] = [];
let addEventListenerSpy: ReturnType<typeof vi.spyOn>;

function mountLink(href: string): HTMLLinkElement {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
    return link;
}

/** 调用被测量函数，并记录它注册到 window 上的 error 监听器，便于测试间清理。 */
function startRetry(
    retryDomains: string[],
    options: Parameters<typeof retryTagRequest>[1]
): void {
    retryTagRequest(retryDomains, options);
    const call = addEventListenerSpy.mock.calls.find(([type]) => type === 'error');
    if (call) {
        errorHandlers.push(call[1] as EventListener);
    }
}

function headLinks(): HTMLLinkElement[] {
    return Array.from(document.head.children) as HTMLLinkElement[];
}

beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    errorHandlers = [];
    addEventListenerSpy = vi.spyOn(window, 'addEventListener');
});

afterEach(() => {
    for (const handler of errorHandlers) {
        window.removeEventListener('error', handler, true);
    }
    vi.restoreAllMocks();
});

describe('retryTagRequest', () => {
    it('LINK 失败时创建 <link rel="stylesheet"> 并插在失败元素之后（不再抛 NotFoundError）', () => {
        // 钉住历史 bug #1：LINK 失败时曾按 <script> 建替代元素
        // 钉住历史 bug #2：曾用 document.body.insertBefore(elem, target)，
        //   而 target 是 <head> 的子节点，参照节点不是 body 的子节点 → NotFoundError
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });
        const failed = mountLink(CSS_URL);
        startRetry([FALLBACK_HOST], {
            includeTagNames: ['LINK'],
            includePaths: [CSS_URL],
        });

        failed.dispatchEvent(new Event('error'));

        const links = headLinks();
        expect(links).toHaveLength(2);

        const created = links[1];
        expect(created).not.toBe(failed);
        // 插在失败元素紧后面，而不是追加到 body / 替换位置
        expect(failed.nextSibling).toBe(created);
        expect(created.tagName).toBe('LINK');
        expect(created.rel).toBe('stylesheet');
        // retryPathToIndex 从 0 开始，取 retryDomains[0] 替换 host，path 保持不变
        expect(created.href).toBe(`https://${FALLBACK_HOST}/npm/some-pkg@1.0.0/result.css`);
        // NotFoundError 曾被 catch 后 console.error，这里确保没有走进 catch
        expect(consoleError).not.toHaveBeenCalled();
    });

    it('filter 返回 false 时不重试', () => {
        // 钉住历史 bug #3 的反面：过滤逻辑必须真正生效，被过滤掉的失败不能产生新节点
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });
        const failed = mountLink(CSS_URL);
        startRetry([FALLBACK_HOST], {
            includeTagNames: ['LINK'],
            includePaths: [CSS_URL],
            filter: () => false,
        });

        failed.dispatchEvent(new Event('error'));

        expect(headLinks()).toHaveLength(1);
        expect(headLinks()[0]).toBe(failed);
        expect(consoleError).not.toHaveBeenCalled();
    });

    it('未传 filter 时使用安全默认值，仍会重试', () => {
        // 钉住历史 bug #3：filter 缺失时曾抛 "filter is not a function"，
        // 被 catch 吞掉后整个监听器静默失效（线上表现为一次都不重试）
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });
        const failed = mountLink(CSS_URL);
        startRetry([FALLBACK_HOST], {
            includeTagNames: ['LINK'],
            includePaths: [CSS_URL],
            // 故意不传 filter
        });

        failed.dispatchEvent(new Event('error'));

        expect(headLinks()).toHaveLength(2);
        expect(headLinks()[1].tagName).toBe('LINK');
        expect(headLinks()[1].href).toBe(
            `https://${FALLBACK_HOST}/npm/some-pkg@1.0.0/result.css`
        );
        expect(consoleError).not.toHaveBeenCalled();
    });

    it('includePaths 只对匹配路径重试（字体 LINK 重试，icon LINK 不动）', () => {
        // 线上现象：霞鹜文楷字体 link 1→2 次尝试，icon link 1→1（44→44 字节）不动
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });
        const fontLink = mountLink(CSS_URL);
        const iconLink = mountLink('https://cdn.jsdelivr.net/favicon.ico');
        startRetry([FALLBACK_HOST], {
            includeTagNames: ['LINK'],
            includePaths: [CSS_URL], // 只包含字体 CSS
        });

        fontLink.dispatchEvent(new Event('error'));
        iconLink.dispatchEvent(new Event('error'));

        const links = headLinks();
        expect(links).toHaveLength(3); // 两个原始 + 一个字体重试
        // 字体 link 之后多了重试节点
        const retried = fontLink.nextSibling as HTMLLinkElement;
        expect(retried.tagName).toBe('LINK');
        expect(retried.href).toBe(`https://${FALLBACK_HOST}/npm/some-pkg@1.0.0/result.css`);
        // icon link 完全没有被动过：没有新增节点、位置也没变
        expect(iconLink.nextSibling).toBeNull();
        expect(iconLink.href).toBe('https://cdn.jsdelivr.net/favicon.ico');
        expect(consoleError).not.toHaveBeenCalled();
    });

    it('retryDomains 带 scheme 时归一化为裸主机名，不会生成 https://https/... 坏地址', () => {
        // 钉住本次 bug：调用方传了 'https://cdn.example.com'，而 url.host 只接受裸主机名，
        // 直接赋值得到 https://https/...，CDN 兜底从未真正生效。
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });
        const failed = mountLink(CSS_URL);
        startRetry(['https://cdn.example.com'], {
            includeTagNames: ['LINK'],
            includePaths: [CSS_URL],
        });

        failed.dispatchEvent(new Event('error'));

        const links = headLinks();
        expect(links).toHaveLength(2);
        expect(links[1].href).toBe('https://cdn.example.com/npm/some-pkg@1.0.0/result.css');
        expect(links[1].href).not.toContain('https://https/');
        expect(consoleError).not.toHaveBeenCalled();
    });

    it('传裸主机名时行为不变（归一化不改变已有正确用法）', () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });
        const failed = mountLink(CSS_URL);
        startRetry(['cdn.example.com'], {
            includeTagNames: ['LINK'],
            includePaths: [CSS_URL],
        });

        failed.dispatchEvent(new Event('error'));

        const links = headLinks();
        expect(links).toHaveLength(2);
        expect(links[1].href).toBe('https://cdn.example.com/npm/some-pkg@1.0.0/result.css');
        expect(consoleError).not.toHaveBeenCalled();
    });

    it('重试域名为空串时安全跳过：不产生坏 link，并回调 onFailed 停止监听', () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });
        const failed = mountLink(CSS_URL);
        const onFailed = vi.fn();
        startRetry([''], {
            includeTagNames: ['LINK'],
            includePaths: [CSS_URL],
            onFailed,
        });

        failed.dispatchEvent(new Event('error'));

        expect(headLinks()).toHaveLength(1);
        expect(headLinks()[0]).toBe(failed);
        expect(onFailed).toHaveBeenCalledTimes(1);
        expect(consoleError).not.toHaveBeenCalled();
    });
});