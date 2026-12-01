import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import type { Logger, Plugin, ResolvedServerUrls } from "vite";
import react from "@vitejs/plugin-react";
import QRCode from "qrcode";

// Backend mặc định chạy ở cổng 3000 (xem backend/.env PORT).
const DEFAULT_API_PROXY_TARGET = "http://localhost:3000";

// In QR của địa chỉ Network ngay sau khi Vite in Local/Network, để quét mở web
// trên điện thoại trong cùng Wi-Fi. Tắt bằng VITE_DEV_QR=false.
async function printQr(urls: ResolvedServerUrls | null, logger: Logger): Promise<void> {
  const target = urls?.network?.[0] ?? urls?.local?.[0];
  if (!target) return;
  try {
    const qr = await QRCode.toString(target, {
      type: "terminal", small: true, margin: 1,
    });
    logger.info(`\n  Quét mã QR để mở web từ điện thoại (cùng Wi-Fi):\n${qr}`);
  } catch {
    logger.warn("Không tạo được mã QR cho địa chỉ dev.");
  }
}

function devQrPlugin(enabled: boolean): Plugin {
  return {
    name: "studyhub-dev-qr",
    apply: "serve",
    configureServer(server) {
      const printUrls = server.printUrls.bind(server);
      server.printUrls = () => {
        printUrls();
        if (enabled) void printQr(server.resolvedUrls, server.config.logger);
      };
    },
    configurePreviewServer(server) {
      const printUrls = server.printUrls.bind(server);
      server.printUrls = () => {
        printUrls();
        if (enabled) void printQr(server.resolvedUrls, server.config.logger);
      };
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const apiProxy = {
    "/api": {
      target: env.VITE_DEV_PROXY_TARGET || DEFAULT_API_PROXY_TARGET,
      changeOrigin: true,
    },
  };

  return {
    plugins: [react(), devQrPlugin(env.VITE_DEV_QR !== "false")],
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
