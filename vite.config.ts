import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type PluginOption } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveLocalApiFile(apiRoot: string, apiPathname: string) {
  const relativeApiPath = `${apiPathname.slice("/api/".length)}.js`;
  const exactFile = path.resolve(apiRoot, relativeApiPath);
  if (exactFile.startsWith(`${apiRoot}${path.sep}`) && fs.existsSync(exactFile)) return exactFile;

  const segments = apiPathname.slice("/api/".length).split("/").filter(Boolean);
  for (let index = segments.length - 1; index >= 0; index -= 1) {
    const candidateSegments = [...segments];
    candidateSegments[index] = "[id]";
    const candidate = path.resolve(apiRoot, `${candidateSegments.join("/")}.js`);
    if (candidate.startsWith(`${apiRoot}${path.sep}`) && fs.existsSync(candidate)) return candidate;
  }

  return "";
}

function localApiRoutesPlugin(): PluginOption {
  return {
    name: "local-api-routes",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || "/", "http://localhost");
        if (!url.pathname.startsWith("/api/")) return next();

        const apiRoot = path.resolve(__dirname, "api");
        const apiFile = resolveLocalApiFile(apiRoot, url.pathname);

        if (!apiFile) {
          return next();
        }

        try {
          const routeModule = await import(`${pathToFileURL(apiFile).href}?t=${Date.now()}`);
          if (typeof routeModule.default !== "function") {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "API route is missing a default handler." }));
            return;
          }
          await routeModule.default(req, res);
        } catch (error) {
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({
              error: "Local API route failed.",
              detail: error instanceof Error ? error.message : "Unknown error",
            }));
          } else {
            res.end();
          }
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, "");
  Object.entries(env).forEach(([key, value]) => {
    if (process.env[key] === undefined) process.env[key] = value;
  });

  return {
    plugins: [react(), localApiRoutesPlugin(), tailwindcss()],
    build: {
      cssCodeSplit: true,
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ["react", "react-dom"],
            pdf: ["pdf-lib", "pdfjs-dist"],
            charts: ["recharts"],
            icons: ["lucide-react"],
          },
        },
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
  };
});
