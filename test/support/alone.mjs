/**
 * Gives the page's records in welcome/saving.ts a page of their own: ./page.ts
 * stands in for React, the passkeys and the server actions. Whatever else is
 * imported stays what it is.
 */
import { registerHooks } from "node:module";

const STOOD_IN_FOR = ["react", "@/lib/account/passkey", "@/server/actions/member"];

registerHooks({
  resolve(specifier, context, next) {
    const forRecords = context.parentURL?.endsWith("/welcome/saving.ts") && STOOD_IN_FOR.includes(specifier);
    return next(forRecords ? new URL("./page.ts", import.meta.url).href : specifier, context);
  },
});
