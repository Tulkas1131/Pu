import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { viteSourceLocator } from "@metagptx/vite-plugin-source-locator";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    viteSourceLocator({
      prefix: "mgx",
    }),
    react(),
  ],
  server: {
    host: '0.0.0.0', // Permite conexiones desde cualquier dirección IP
    port: 5173,      // Puerto fijo
    strictPort: true, // No intentar otros puertos si este está ocupado
    open: true       // Abre el navegador automáticamente
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
