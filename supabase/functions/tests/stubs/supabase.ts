// deno-lint-ignore no-explicit-any
export function createClient(_u: string, _k: string): any { return (globalThis as any).__fakeDb ?? null; }
