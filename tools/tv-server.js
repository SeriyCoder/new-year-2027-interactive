'use strict';

// Optional LAN helper: lets a TV browser on the same Wi-Fi open the quiz.
// Serves only the quiz files and media/, answers only private-network clients.

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const FIRST_PORT = 8000;
const LAST_PORT = 8010;

const ROOT_FILES = new Set(['/index.html', '/style.css', '/data.js', '/localization.js', '/script.js']);
const MEDIA_DIR = path.join(ROOT, 'media');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

function isPrivateAddress(address) {
  const ip = address.replace(/^::ffff:/, '');
  if (ip === '::1' || ip.startsWith('127.')) return true;
  if (ip.startsWith('10.') || ip.startsWith('192.168.') || ip.startsWith('169.254.')) return true;
  const m = /^172\.(\d+)\./.exec(ip);
  if (m && Number(m[1]) >= 16 && Number(m[1]) <= 31) return true;
  return /^f[cd]/i.test(ip) || /^fe80:/i.test(ip);
}

function resolveRequestPath(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch (e) {
    return null;
  }
  if (decoded === '/') decoded = '/index.html';
  if (ROOT_FILES.has(decoded)) return path.join(ROOT, decoded.slice(1));
  if (!decoded.startsWith('/media/')) return null;
  const full = path.resolve(ROOT, '.' + decoded);
  if (!full.startsWith(MEDIA_DIR + path.sep)) return null;
  return full;
}

function send(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(text);
}

function handle(req, res) {
  if (!isPrivateAddress(req.socket.remoteAddress || '')) return send(res, 403, 'Forbidden');
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method Not Allowed');

  const urlPath = (req.url || '/').split('?')[0].split('#')[0];
  const file = resolveRequestPath(urlPath);
  const type = file && MIME[path.extname(file).toLowerCase()];
  if (!file || !type) return send(res, 404, 'Not Found');

  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) return send(res, 404, 'Not Found');

    const headers = {
      'Content-Type': type,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    };
    const size = stat.size;
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    let start = 0;
    let end = size - 1;
    let status = 200;

    if (req.headers.range) {
      if (!range || (range[1] === '' && range[2] === '')) {
        res.writeHead(416, { 'Content-Range': `bytes */${size}` });
        return res.end();
      }
      if (range[1] === '') {
        start = Math.max(0, size - Number(range[2]));
      } else {
        start = Number(range[1]);
        if (range[2] !== '') end = Math.min(Number(range[2]), size - 1);
      }
      if (start > end || start >= size) {
        res.writeHead(416, { 'Content-Range': `bytes */${size}` });
        return res.end();
      }
      status = 206;
      headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    }

    headers['Content-Length'] = size === 0 ? 0 : end - start + 1;
    res.writeHead(status, headers);
    if (req.method === 'HEAD' || size === 0) return res.end();
    const stream = fs.createReadStream(file, { start, end });
    stream.on('error', () => res.destroy());
    stream.pipe(res);
  });
}

function lanAddresses() {
  const result = [];
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const info of interfaces[name] || []) {
      const family = typeof info.family === 'string' ? info.family : `IPv${info.family}`;
      if (family === 'IPv4' && !info.internal && isPrivateAddress(info.address) && !info.address.startsWith('169.254.')) {
        result.push({ name, address: info.address, wifi: /wi-?fi|wlan|wireless|беспровод/i.test(name) });
      }
    }
  }
  return result.sort((a, b) => Number(b.wifi) - Number(a.wifi));
}

function listen(port) {
  const server = http.createServer(handle);
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < LAST_PORT) return listen(port + 1);
    console.error(`Не удалось запустить сервер: ${err.message}`);
    process.exit(1);
  });
  server.listen(port, '0.0.0.0', () => {
    const addresses = lanAddresses();
    console.log('');
    console.log('  Викторина «Новый год 2027» доступна по Wi-Fi.');
    console.log('');
    if (addresses.length === 0) {
      console.log('  Сеть не найдена. Подключите компьютер к Wi-Fi и запустите заново.');
    } else {
      console.log('  Наберите в браузере телевизора:');
      console.log('');
      for (const a of addresses) {
        console.log(`      http://${a.address}:${port}/      (${a.name})`);
      }
      if (addresses.length > 1) {
        console.log('');
        console.log('  Подходит адрес той сети, к которой подключён телевизор (обычно первый).');
      }
    }
    console.log('');
    console.log(`  На этом компьютере: http://localhost:${port}/`);
    console.log('');
    console.log('  Не закрывайте это окно во время игры. Остановить: Ctrl+C или закрыть окно.');
    console.log('');
  });
}

if (require.main === module) {
  listen(Number(process.env.TV_PORT) || FIRST_PORT);
}

module.exports = { isPrivateAddress, resolveRequestPath };
