/**
 * Lets Node run the site's TypeScript as it is: "@/…" points at src/, and an
 * import may leave out its extension, as the bundler allows. Loaded with
 * --import by `npm test`.
 */
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const src = join(dirname(fileURLToPath(import.meta.url)), "../../src");
const endings = ["", ".ts", ".tsx", "/index.ts"];

registerHooks({
  resolve(specifier, context, next) {
    let base = null;
    if (specifier.startsWith("@/")) base = join(src, specifier.slice(2));
    else if (specifier.startsWith(".") && context.parentURL?.startsWith("file:")) {
      base = join(dirname(fileURLToPath(context.parentURL)), specifier);
    }
    if (base && !base.includes("node_modules")) {
      const found = endings.find((ending) => ending !== "" ? existsSync(base + ending) : /\.\w+$/.test(base) && existsSync(base));
      if (found !== undefined) return next(pathToFileURL(base + found).href, context);
    }
    return next(specifier, context);
  },
});
