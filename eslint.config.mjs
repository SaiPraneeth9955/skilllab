import tseslint from "typescript-eslint";
export default [
  {
    ignores: [
      "node_modules/",
      ".local/",
      ".probe/",
      "dist/",
      "build/",
      "coverage/",
      "test-results/",
    ],
  },
  ...tseslint.configs.recommended,
];
