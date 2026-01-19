const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const defaultPort = Number(process.env.PORT || 8085);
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

function createServer() {
  return http.createServer((req, res) => {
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
  });
}

function startServer(startPort) {
  let port = startPort;
  const server = createServer();

  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      const nextPort = port + 1;
      if (nextPort > startPort + 50) {
        console.error(`Port ${port} is already in use, and no free port was found in the range ${startPort}-${startPort + 50}.`);
        console.error('Tip: pick a different port via PORT, e.g. PowerShell: $env:PORT=8090; npm run dev');
        process.exit(1);
      }

      console.warn(`Port ${port} is already in use. Retrying on ${nextPort}...`);
      server.close(() => startServer(nextPort));
      return;
    }

    console.error(err);
    process.exit(1);
  });

  server.listen(port, () => {
    const url = `http://localhost:${port}`;
    console.log(`Serving ${root} on ${url}`);
    openBrowser(url);
  });
}

startServer(defaultPort);
