import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [
    react(),
    {
      name: "serve-static-directories",
      configureServer(server) {
        server.middlewares.use(rewriteStaticDirectories);
      },
      configurePreviewServer(server) {
        server.middlewares.use(rewriteStaticDirectories);
      },
    },
  ],
});

function rewriteStaticDirectories(req, _res, next) {
  const url = req.url || "";
  const path = url.split("?")[0];
  if (/^\/sports\/?$/.test(path)) {
    req.url = "/index.html" + (url.includes("?") ? url.slice(url.indexOf("?")) : "");
  } else if (/^\/(shop|parent-playbook|student-planner|privacy|terms|accessibility)\/?$/.test(path)) {
    req.url = path.replace(/\/?$/, "/") + "index.html" + (url.includes("?") ? url.slice(url.indexOf("?")) : "");
  }
  next();
}
