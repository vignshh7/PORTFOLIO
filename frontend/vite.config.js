import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Runs the same serverless handler locally so `/api/coding-stats` behaves
 * exactly like it does on Vercel.
 */
const codingStatsApi = () => {
  let handlerPromise;

  const getHandler = () => {
    if (!handlerPromise) {
      const file = pathToFileURL(
        path.resolve(process.cwd(), "api/coding-stats.js")
      ).href;
      handlerPromise = import(file).then((module) => module.default);
    }
    return handlerPromise;
  };

  const middleware = async (request, response) => {
    try {
      const handler = await getHandler();
      await handler(request, response);
    } catch (error) {
      response.statusCode = 500;
      response.setHeader("Content-Type", "application/json; charset=utf-8");
      response.end(
        JSON.stringify({ ok: false, error: String(error?.message || error) })
      );
    }
  };

  return {
    name: "coding-stats-api",
    configureServer(server) {
      server.middlewares.use("/api/coding-stats", middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use("/api/coding-stats", middleware);
    },
  };
};

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget =
    env.VITE_API_PROXY_TARGET ||
    "https://portfolio-theta-five-0z7po8gtnd.vercel.app";

  return {
    plugins: [react(), codingStatsApi()],
    server: {
      proxy: {
        "/api/v1": {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
          // The target only accepts its own Vercel origin, so replace the
          // browser's localhost Origin header when proxying. Without this,
          // POSTs like /users/login fail CORS with a 500 in local dev.
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              proxyReq.setHeader("origin", apiTarget);
            });
          },
        },
      },
    },
  };
});
