import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const { HILVANA_API_URL } = loadEnv(mode, process.cwd(), "HILVANA_");
  const proxy = { "/api/": { target: HILVANA_API_URL, changeOrigin: true } };

  return { plugins: [react()], server: { proxy }, preview: { proxy } };
});
