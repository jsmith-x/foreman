import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import electron from "vite-plugin-electron/simple";

export default defineConfig({
  root: "src/renderer",
  plugins: [
    react(),
    electron({
      main: {
        entry: resolve(__dirname, "src/main/index.ts"),
        vite: {
          build: {
            outDir: resolve(__dirname, "dist-electron"),
            emptyOutDir: true,
            rollupOptions: {
              external: ["better-sqlite3"],
              output: {
                entryFileNames: "main.js"
              }
            }
          }
        }
      },
      preload: {
        input: resolve(__dirname, "src/preload/index.ts"),
        vite: {
          build: {
            outDir: resolve(__dirname, "dist-electron"),
            emptyOutDir: false,
            rollupOptions: {
              external: ["better-sqlite3"],
              output: {
                entryFileNames: "preload.js"
              }
            }
          }
        }
      }
    })
  ],
  resolve: {
    alias: {
      "@main": resolve(__dirname, "src/main"),
      "@renderer": resolve(__dirname, "src/renderer"),
      "@shared": resolve(__dirname, "src/shared"),
      "@preload": resolve(__dirname, "src/preload")
    }
  },
  server: {
    host: "127.0.0.1",
    port: 5173
  },
  preview: {
    host: "127.0.0.1",
    port: 4173
  },
  build: {
    outDir: resolve(__dirname, "dist"),
    emptyOutDir: true
  },
  test: {
    environment: "node",
    include: ["../../tests/**/*.test.ts"]
  }
});
