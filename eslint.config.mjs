import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Internal links are plain <a> on purpose: every page is static, and a
    // full-document navigation is what runs the cross-document View Transition
    // (title morph) and the navigation line from the motion kit. A client-side
    // <Link> navigation would skip both and leave the line stuck on.
    rules: { "@next/next/no-html-link-for-pages": "off" },
  },
  globalIgnores(["src/vendor/**", ".pHive/**", ".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
