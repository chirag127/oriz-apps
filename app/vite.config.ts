import { defineConfig } from "vite"; import react from "@vitejs/plugin-react"; import tailwindcss from "@tailwindcss/vite"; import path from "node:path";
const d = import.meta.dirname;
export default defineConfig({ base: "/app/", plugins: [react(), tailwindcss()], envPrefix: "FIREBASE_ORIZ_IN_",
  resolve: { dedupe: ["react", "react-dom"], alias: [
    { find: "@chirag127/shell", replacement: path.resolve(d, "../../oriz-kit/packages/shell/src/index.tsx") },
    { find: /^react(\/.*)?$/, replacement: path.resolve(d, "node_modules/react") + "$1" } ] },
  server: { fs: { allow: ["../.."] } } });
