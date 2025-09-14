const http = require('http');
const https = require('https');
const fs = require('fs');

// Helper function to set CORS headers
function setCORSHeaders(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', '*');
}

// SSL options
const options = {
    key: fs.readFileSync('./certs/key.pem'),
    cert: fs.readFileSync('./certs/cert.pem')
};

const server = https.createServer(options, (req, res) => {
    const url = req.url;
    const method = req.method;

    // Handle preflight OPTIONS
    if (method === 'OPTIONS') {
        setCORSHeaders(res);
        res.writeHead(200);
        res.end();
        return;
    }

    if (method !== 'POST') {
        setCORSHeaders(res);
        res.writeHead(405);
        res.end();
        return;
    }

    if (url === '/Integration/tem_mau_giong_web_service/Execute' || url === '/Integration/tem_moi_truong_web_service/Execute') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            console.log(`Incoming request to ${url}:`, body);  // Like debug 1

            // Function does nothing, pass body as is
            console.log(`Before forwarding to ${url}:`, body);  // Like debug 3

            // Forward to localhost:80 (default port)
            const options = {
                hostname: 'localhost',
                path: url,
                method: 'POST',
                headers: {
                    'Content-Type': req.headers['content-type'] || 'text/plain',
                    'Content-Length': Buffer.byteLength(body)
                }
            };

            const forwardReq = http.request(options, forwardRes => {
                let forwardBody = '';
                forwardRes.on('data', chunk => { forwardBody += chunk; });
                forwardRes.on('end', () => {
                    console.log(`Response from forwarded ${url}:`, forwardBody);  // Like debug 2

                    setCORSHeaders(res);
                    res.writeHead(forwardRes.statusCode, { 'Content-Type': 'text/plain' });
                    res.end(forwardBody);
                });
            });

            forwardReq.on('error', err => {
                console.error(`Error forwarding to ${url}:`, err);
                setCORSHeaders(res);
                res.writeHead(500);
                res.end('Forward error');
            });

            forwardReq.write(body);
            forwardReq.end();
        });
    } else {
        setCORSHeaders(res);
        res.writeHead(404);
        res.end();
    }
});

server.listen(8443, () => {
    console.log('HTTPS Server running on port 8443');
    console.log('Access via: https://localhost:8443');
});