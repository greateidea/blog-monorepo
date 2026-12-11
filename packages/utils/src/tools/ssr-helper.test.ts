import { describe, it, expect } from 'vitest';
import { serializeScript } from './ssr-helper';

describe('serializeScript', () => {
    it('should serialize function to IIFE', () => {
        expect(new Function("return " + serializeScript((v: string) => v, 'test'))()).toBe('test');
    });

    it('should keep function-valued options instead of dropping them like JSON.stringify', () => {
        const code = serializeScript(
            (opts: { filter: (e: Event) => boolean; includePaths: string[] }) => opts,
            { filter: (e: Event) => !!e, includePaths: ['a.css'] }
        );
        const result = new Function("return " + code)();
        expect(typeof result.filter).toBe('function');
        expect(result.filter(null)).toBe(false);
        expect(result.includePaths).toEqual(['a.css']);
    });

    it('should keep nested objects and primitive types unchanged', () => {
        const code = serializeScript((v: unknown) => v, { a: 1, b: 'x', c: [true, null], d: { e: 2 } });
        expect(new Function("return " + code)()).toEqual({ a: 1, b: 'x', c: [true, null], d: { e: 2 } });
    });
});