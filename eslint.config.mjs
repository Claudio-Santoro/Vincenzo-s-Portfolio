import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";

const config = [
  ...next,
  ...ts,
  // Le immagini sono già ridimensionate da scripts/foto.mjs: next/image non serve in un export statico.
  { rules: { "@next/next/no-img-element": "off" } },
  { ignores: [".next/**", "out/**", "next-env.d.ts"] },
];
export default config;
