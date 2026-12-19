import react from "eslint-plugin-react";
export default [
  { ignores: ["dist/**", "artifacts/**", ".local/**"] },
  {
    files: ["**/*.{js,jsx}"],
    plugins: { react },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      "no-unused-vars": "error",
      "react/jsx-uses-vars": "error",
      "react/jsx-uses-react": "error",
      "no-dupe-keys": "error",
      "no-unreachable": "error",
    },
  },
];
