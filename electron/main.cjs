const { app, BrowserWindow, protocol } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");

const APP_SCHEME = "session";
const DIST_DIRECTORY = path.resolve(__dirname, "..", "dist");
const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
    },
  },
]);

function getApplicationFile(url) {
  const requestedPath = decodeURIComponent(new URL(url).pathname).replace(/^\/+/, "");
  const filePath = path.resolve(DIST_DIRECTORY, requestedPath || "index.html");
  if (!filePath.startsWith(`${DIST_DIRECTORY}${path.sep}`)) return null;
  return filePath;
}

async function handleAppRequest(request) {
  const filePath = getApplicationFile(request.url);
  if (!filePath) return new Response("Not found", { status: 404 });

  let contents;
  try {
    contents = await fs.readFile(filePath);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "EISDIR") {
      return new Response("Not found", { status: 404 });
    }
    console.error("Не удалось прочитать файл приложения:", error);
    return new Response("Internal server error", { status: 500 });
  }

  const contentType = CONTENT_TYPES[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
  return new Response(contents, { headers: { "content-type": contentType } });
}

async function createWindow() {
  await protocol.handle(APP_SCHEME, handleAppRequest);

  const window = new BrowserWindow({
    title: "Сессия — учебный трекер",
    width: 1200,
    height: 820,
    minWidth: 360,
    minHeight: 600,
    backgroundColor: "#0D0D0D",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  window.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(`${APP_SCHEME}://app/`)) event.preventDefault();
  });

  await window.loadURL(`${APP_SCHEME}://app/`);
}

app.whenReady()
  .then(createWindow)
  .catch((error) => {
    console.error("Не удалось запустить приложение:", error);
    app.quit();
  });

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
