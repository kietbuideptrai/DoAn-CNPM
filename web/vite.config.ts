import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Backend mặc định chạy ở cổng 3000 (xem backend/.env PORT).
const DEFAULT_API_PROXY_TARGET = "http://localhost:3000";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const apiProxy = {
    "/api": {
      target: env.VITE_DEV_PROXY_TARGET || DEFAULT_API_PROXY_TARGET,
      changeOrigin: true,
    },
  };

  return {
    plugins: [react()],
    // `host: true` để máy khác trong LAN mở được web; proxy giữ request /api
    // cùng origin với web nên không phụ thuộc localhost của trình duyệt.
    server: { host: true, proxy: apiProxy },
    preview: { host: true, proxy: apiProxy },
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      environmentOptions: {
        jsdom: {
          url: "http://localhost",
        },
      },
      env: {
        VITE_API_URL: "",
        VITE_PUBLIC_URL: "http://localhost:5173",
        VITE_DEMO_MODE: "true",
      },
    },
  };
});
