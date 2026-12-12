#!/usr/bin/env bash
set -euo pipefail

git checkout -b feat/vercel-serverless

python3 - <<'PY'
import pathlib

server = pathlib.Path("server/index.ts")
src = server.read_text()

start = src.index("  app.listen(PORT")
end = src.index("});\n", start) + len("});\n")
if src[end:end + 2] == "}\n":
    end += 2
src = src[:start] + "  return app;\n}\n" + src[end:]

tail = src.index("createApp().catch(")
src = src[:tail] + """const isServerless = process.env.VERCEL === '1';

if (!isServerless) {
  createApp()
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Al Goroob Tourism server listening on http://0.0.0.0:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}

export { createApp };
"""
server.write_text(src)

pathlib.Path("api").mkdir(exist_ok=True)
pathlib.Path("api/[...path].ts").write_text(
    "import { createApp } from '../server/index';\n\n"
    "const appPromise = createApp();\n\n"
    "export default async function handler(req: any, res: any) {\n"
    "  const app = await appPromise;\n"
    "  return app(req, res);\n"
    "}\n"
)

pathlib.Path("vercel.json").write_text(
    '{\n'
    '  "$schema": "https://openapi.vercel.sh/vercel.json",\n'
    '  "buildCommand": "npm run build",\n'
    '  "outputDirectory": "dist",\n'
    '  "functions": { "api/[...path].ts": { "maxDuration": 60 } },\n'
    '  "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }]\n'
    '}\n'
)
print("vercel wrapper applied")
PY

git diff --stat
