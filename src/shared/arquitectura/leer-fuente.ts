/**
 * Reading source for a guard, without reading its own comments.
 *
 * Seven guards in this repo have now matched a word inside the
 * comment that explained why that word must not appear. Each one
 * passed a planted regression and reported nothing: the check was
 * reading documentation, not behaviour.
 *
 * The list, because the pattern is worth recognising rather than
 * rediscovering: `lg:pb-7`, `sticky`, `to-cyan`,
 * `generacion-especializada`, `focus-visible:ring`, the exact
 * spelling of a `??` expression — and `bg-avatar-${n}`, which is
 * written out in `Avatar.tsx` precisely to say «never do this».
 *
 * Shared rather than copied a third time. The two existing copies
 * lived in `navegacion.test.ts` and `explicacion-sobrevive.test.ts`
 * and had already begun to differ.
 *
 * **This is still the weak kind of guard.** It sees a shape, not a
 * behaviour, and a test that reads source cannot see a branch that
 * runs — a ported guard in this repo passed while the bug it was
 * written for was live, because the screen it did not read was the
 * one deciding. Prefer running the code. Use this only where the
 * drift itself IS a shape: a class that must exist, a hex outside the
 * token module, a second copy of a list.
 */

/**
 * Drops comments, keeping the lines that carry code.
 *
 * Block comments are dropped whole rather than line by line: a
 * continuation line inside `/* … *&#47;` carries no marker of its
 * own, so filtering on a leading `*` leaves the middle of every long
 * comment in place — which is how most of the seven got through.
 */
export function soloCodigo(fuente: string): string {
  return fuente
    /* Block comments first, across lines, so continuation lines go
       with them. */
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((l) => l.replace(/\/\/.*$/, ''))
    .filter((l) => l.trim() !== '')
    .join('\n');
}

/**
 * Narrows further to the lines that actually carry Tailwind classes.
 *
 * For layout guards, where a bare `soloCodigo` still matches an
 * import path or a prop name. Returns '' when nothing matched, so a
 * caller asserting `not.toMatch` on a typo'd path cannot pass by
 * reading nothing — every caller should assert the result is not
 * empty first.
 */
export function soloClases(fuente: string): string {
  return soloCodigo(fuente)
    .split('\n')
    .filter((l) =>
      /className=|'[\w:[\]-]*(?:flex|grid|px-|py-|pt-|pb-|pl-|w-|h-|fixed|sticky|bg-|text-|stroke-|rounded)/.test(
        l,
      ),
    )
    .join('\n');
}
