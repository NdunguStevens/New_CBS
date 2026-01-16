const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const port = Number(process.env.PORT || 8086);
const root = path.join(process.cwd(), 'public');

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function safeJoin(rootDir, urlPath) {
  const normalized = path.normalize(urlPath).replace(/^([/\\])+/, '');
  const joined = path.join(rootDir, normalized);
  if (!joined.startsWith(rootDir)) return null;
  return joined;
}

function openBrowser(url) {
  if (process.env.NO_BROWSER === '1' || process.env.NO_BROWSER === 'true') return;

  const platform = process.platform;
  const command =
    platform === 'win32' ? `start "" "${url}"` :
      platform === 'darwin' ? `open "${url}"` :
        `xdg-open "${url}"`;

  try {
    spawn(command, {
      shell: true,
      detached: true,
      stdio: 'ignore',
    }).unref();
  } catch {
    // Ignore failures (headless environments, locked-down systems, etc.)
  }
}

http
  .createServer((req, res) => {
    const url = (req.url || '/').split('?')[0];
    const rawPath = url === '/' ? '/index.html' : url;

    let filePath = safeJoin(root, rawPath);
    if (!filePath) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stat) => {
      if (err) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }

      if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');

      fs.readFile(filePath, (readErr, data) => {
        if (readErr) {
          res.writeHead(500);
          res.end('Error');
          return;
        }

        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });
  })
  .listen(port, () => {
    const url = `http://localhost:${port}`;
    console.log(`Serving ${root} on ${url}`);
    openBrowser(url);
  });
