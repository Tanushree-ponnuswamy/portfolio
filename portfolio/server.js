const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

// Load .env file if present (zero external dependencies)
['.env', path.join(__dirname, '.env'), path.join(__dirname, 'portfolio', '.env')].forEach(p => {
    if (fs.existsSync(p)) {
        fs.readFileSync(p, 'utf8').split('\n').forEach(line => {
            const match = line.trim().match(/^([^#=]+)=(.*)$/);
            if (match && !process.env[match[1].trim()]) {
                process.env[match[1].trim()] = match[2].trim();
            }
        });
    }
});

const PORT = process.env.PORT || 10000;
// Support running either from root or from inside the portfolio folder
const ROOT = fs.existsSync(path.join(__dirname, 'portfolio', 'index.html'))
    ? path.join(__dirname, 'portfolio')
    : __dirname;

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.pdf': 'application/pdf',
    '.mp4': 'video/mp4',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf'
};

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    let safeUrl = decodeURIComponent(req.url.split('?')[0]);
    if (safeUrl === '/' || safeUrl === '') safeUrl = '/index.html';

    const filePath = path.join(ROOT, safeUrl);

    if (!filePath.startsWith(ROOT)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        return res.end('403 Forbidden');
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            const fallbackPath = path.join(ROOT, 'index.html');
            fs.readFile(fallbackPath, (fbErr, fbContent) => {
                if (fbErr) {
                    res.writeHead(404, { 'Content-Type': 'text/plain' });
                    return res.end('404 Not Found');
                }
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(fbContent);
            });
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        if (ext === '.webp' || ext === '.png' || ext === '.jpg' || ext === '.pdf') {
            res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
        } else {
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        }

        res.writeHead(200, {
            'Content-Type': contentType,
            'Content-Length': stats.size
        });

        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    const url = `http://localhost:${PORT}`;
    console.log('\n============================================================');
    console.log('  🌟 TANUSHREE PORTFOLIO — SERVER IS RUNNING!');
    console.log(`  👉 Local URL:   ${url}`);
    console.log(`  👉 Network URL: http://127.0.0.1:${PORT}`);
    console.log(`  📂 Serving from: ${ROOT}`);
    console.log('  ℹ️  Keep this terminal window open while viewing.');
    console.log('  Press Ctrl + C to stop the server.');
    console.log('============================================================\n');

    // Automatically open browser for local development (not on Render / CI)
    if (!process.env.RENDER && !process.env.CI) {
        const startCmd = process.platform === 'win32'
            ? `start "" "${url}"`
            : process.platform === 'darwin'
            ? `open "${url}"`
            : `xdg-open "${url}"`;
        exec(startCmd, () => {});
    }
});
