const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const nodemailer = require('nodemailer');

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
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    let safeUrl = decodeURIComponent(req.url.split('?')[0]);

    if (safeUrl === '/api/contact' && req.method === 'POST') {
        let raw = '';
        req.on('data', chunk => {
            raw += chunk;
            if (raw.length > 16 * 1024) {
                res.writeHead(413, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: false, error: 'Payload too large' }));
                req.destroy();
            }
        });
        req.on('end', async () => {
            try {
                const { name, email, message } = JSON.parse(raw || '{}');
                if (!name || !email || !message) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ ok: false, error: 'Name, email, and message are required.' }));
                }
                const smtpUser = process.env.SMTP_USER || process.env.EMAIL || 'tanushreeponnuswamy2007@gmail.com';
                const smtpPass = process.env.SMTP_PASS || '';
                if (!smtpPass) {
                    res.writeHead(503, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ ok: false, error: 'SMTP_PASS is not configured in .env.' }));
                }
                const smtpPort = Number(process.env.SMTP_PORT || 465);
                const transporter = nodemailer.createTransport({
                    host: process.env.SMTP_HOST || 'smtp.gmail.com',
                    port: smtpPort,
                    secure: smtpPort === 465,
                    auth: { user: smtpUser, pass: smtpPass }
                });
                const recipient = process.env.EMAIL || smtpUser;
                await transporter.sendMail({
                    from: `"Portfolio Contact" <${smtpUser}>`,
                    to: recipient,
                    replyTo: email,
                    subject: `New Portfolio Message from ${name}`,
                    text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
                    html: `<p><strong>Name:</strong> ${String(name).replace(/</g, '&lt;')}</p><p><strong>Email:</strong> ${String(email).replace(/</g, '&lt;')}</p><p><strong>Message:</strong></p><p>${String(message).replace(/</g, '&lt;').replace(/\n/g, '<br/>')}</p>`
                });
                res.writeHead(200, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ ok: true }));
            } catch (err) {
                console.error('SMTP send error:', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ ok: false, error: 'Failed to send email via SMTP.' }));
            }
        });
        return;
    }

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
