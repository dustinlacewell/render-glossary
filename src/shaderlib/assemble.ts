/** Shared GLSL chunks by name. */
export type ShaderLib = Readonly<Record<string, string>>;

const INCLUDE = /^[ \t]*#include\s+"([^"]+)"[ \t]*$/gm;

/** Replace each `#include "name"` line with the chunk. A chunk is pasted once. */
export function resolveIncludes(source: string, lib: ShaderLib, seen: Set<string> = new Set()): string {
  return source.replace(INCLUDE, (_line, name: string) => {
    if (seen.has(name)) return '';
    const chunk = lib[name];
    if (chunk === undefined) throw new Error(`Unknown shader chunk "${name}"`);
    seen.add(name);
    return resolveIncludes(chunk, lib, seen);
  });
}
