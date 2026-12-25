// 使い方: node serve.mjs <app のフォルダ> <ポート> <cacheDir>
import { pathToFileURL } from "node:url";
const [app, port, cacheDir] = process.argv.slice(2);
process.chdir(app);
process.env.VITE_API_BASE_URL = `http://localhost:${port}`;
const { createServer } = await import(pathToFileURL(`${app}/../../node_modules/vite/dist/node/index.js`));
const s = await createServer({ root: app, configFile: `${app}/vite.config.ts`, cacheDir, server: { host: "127.0.0.1", port: +port, strictPort: true } });
await s.listen();
