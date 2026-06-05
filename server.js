const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
const {
  createRegistration,
  listRegistrations,
  registrationsToCsv,
} = require("./src/registrations");

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, "public");

function loadEnvFile() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, "");
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "strict-origin-when-cross-origin",
    ...headers,
  });
  res.end(body);
}

function sendJson(res, status, payload) {
  send(res, status, JSON.stringify(payload), {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body is too large."));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Please send valid JSON."));
      }
    });
    req.on("error", reject);
  });
}

function isAdmin(req) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    const host = String(req.headers.host || "");
    return host.startsWith("localhost:") || host.startsWith("127.0.0.1:");
  }
  return req.headers["x-admin-password"] === expected;
}

function safeStaticPath(urlPath) {
  const requested = urlPath === "/" ? "/index.html" : urlPath;
  const cleanPath = path.normalize(decodeURIComponent(requested)).replace(/^(\.\.[/\\])+/, "");
  const absolutePath = path.join(PUBLIC_DIR, cleanPath);
  return absolutePath.startsWith(PUBLIC_DIR) ? absolutePath : null;
}

async function handleApi(req, res, pathname) {
  try {
    if (req.method === "GET" && pathname === "/api/health") {
      return sendJson(res, 200, { ok: true, service: "a-day-with-him-registration" });
    }

    if (req.method === "POST" && pathname === "/api/registrations") {
      const data = await readJson(req);
      const registration = await createRegistration(data);
      return sendJson(res, 201, { ok: true, registration });
    }

    if (req.method === "GET" && pathname === "/api/admin/registrations") {
      if (!isAdmin(req)) return sendJson(res, 401, { ok: false, error: "Admin password is required." });
      const registrations = await listRegistrations();
      return sendJson(res, 200, { ok: true, registrations });
    }

    if (req.method === "GET" && pathname === "/api/admin/export.csv") {
      if (!isAdmin(req)) return sendJson(res, 401, { ok: false, error: "Admin password is required." });
      const registrations = await listRegistrations();
      return send(res, 200, registrationsToCsv(registrations), {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": "attachment; filename=\"a-day-with-him-registrations.csv\"",
        "cache-control": "no-store",
      });
    }

    return sendJson(res, 404, { ok: false, error: "API route not found." });
  } catch (error) {
    const message = error.publicMessage || error.message || "Something went wrong.";
    const status = error.statusCode || 500;
    return sendJson(res, status, { ok: false, error: message });
  }
}

const server = http.createServer(async (req, res) => {
  const currentUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = currentUrl.pathname;

  if (pathname.startsWith("/api/")) {
    return handleApi(req, res, pathname);
  }

  const filePath = safeStaticPath(pathname);
  if (!filePath) return send(res, 403, "Forbidden");

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (pathname !== "/") {
        fs.readFile(path.join(PUBLIC_DIR, "index.html"), (fallbackError, fallback) => {
          if (fallbackError) return send(res, 404, "Not found");
          return send(res, 200, fallback, { "content-type": mimeTypes[".html"] });
        });
        return;
      }
      return send(res, 404, "Not found");
    }

    const extension = path.extname(filePath).toLowerCase();
    send(res, 200, content, {
      "content-type": mimeTypes[extension] || "application/octet-stream",
    });
  });
});

server.listen(PORT, () => {
  console.log(`A Day with Him is running at http://localhost:${PORT}`);
});
