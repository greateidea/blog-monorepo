// packages/utils/src/ssr-helper.ts

/**
 * 把值序列化成可执行的 JS 字面量。
 *
 * 与 JSON.stringify 的关键差别：函数按源码输出，而不是被静默丢掉。
 * 内联脚本里的回调（比如 retryTagRequest 的 options.filter）必须真的存在，
 * 否则调用方传了 filter，序列化后却变成 undefined，运行时执行到
 * filter(e) 就抛 "filter is not a function"。
 */
const serializeValue = (value: unknown): string => {
  if (typeof value === 'function') return (value as (...args: unknown[]) => unknown).toString();
  if (Array.isArray(value)) return `[${value.map(serializeValue).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .map(([key, val]) => `${JSON.stringify(key)}:${serializeValue(val)}`)
      .join(',');
    return `{${entries}}`;
  }
  return JSON.stringify(value) ?? 'undefined';
};

/**
 * 将函数序列化为可执行的 IIFE 字符串
 * @param fn 要执行的函数
 * @param args 函数需要的参数（会被序列化；函数参数保留源码）
 */
export const serializeScript = (fn: (...args: any[]) => void, ...args: any[]): string => {
  // 1. 获取函数源码
  const fnString = fn.toString();

  // 2. 序列化参数
  const argsString = args.map(serializeValue).join(',');

  // 3. 拼装成 IIFE (立即执行函数)
  // 格式: (function logic(a,b){...})(arg1, arg2);
  return `(${fnString})(${argsString})`;
};