import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      !/\.(ts|tsx|js|mjs|cjs|json)$/.test(specifier) &&
      context.parentURL
    ) {
      const candidateTs = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(candidateTs))) {
        return nextResolve(candidateTs.href, context);
      }
      const candidateTsx = new URL(`${specifier}.tsx`, context.parentURL);
      if (existsSync(fileURLToPath(candidateTsx))) {
        return nextResolve(candidateTsx.href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});
