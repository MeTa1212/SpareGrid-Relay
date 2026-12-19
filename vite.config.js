import tailwind from "@tailwindcss/vite";
export default {
  root: "client",
  envDir: "..",
  build: { outDir: "../dist", emptyOutDir: true },
  plugins: [tailwind()],
  server: { proxy: { "/api": "http://127.0.0.1:4173" } },
};
