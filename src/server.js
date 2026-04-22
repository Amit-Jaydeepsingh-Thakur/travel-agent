import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { travelPlannerAgent } from "./travel-agent.js";

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";
const rootDir = process.cwd();
const publicDir = join(rootDir, "public");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload, null, 2));
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf-8");
}

async function serveStatic(res, pathname) {
  const safePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const filePath = join(publicDir, safePath);
  const fileBuffer = await readFile(filePath);
  const contentType = contentTypes[extname(filePath)] || "text/plain; charset=utf-8";
  res.writeHead(200, { "Content-Type": contentType });
  res.end(fileBuffer);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "POST" && url.pathname === "/api/plan") {
      const rawBody = await readBody(req);
      const body = rawBody ? JSON.parse(rawBody) : {};
      const result = await travelPlannerAgent(body.prompt || "");
      return sendJson(res, 200, result);
    }

    if (req.method === "GET") {
      return await serveStatic(res, url.pathname);
    }

    return sendJson(res, 404, { error: "Not found" });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return sendJson(res, statusCode, {
      error: error.message || "Unexpected server error",
    });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Travel agent running at http://${HOST}:${PORT}`);
});
