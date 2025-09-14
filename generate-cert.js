const selfsigned = require('selfsigned');
const fs = require('fs');
const path = require('path');

// Create certs directory if it doesn't exist
const certsDir = path.join(__dirname, 'certs');
if (!fs.existsSync(certsDir)) {
    fs.mkdirSync(certsDir);
}

// Generate self-signed certificate
const attrs = [
    { name: 'commonName', value: 'localhost' },
    { name: 'countryName', value: 'US' },
    { name: 'stateOrProvinceName', value: 'State' },
    { name: 'localityName', value: 'City' },
    { name: 'organizationName', value: 'Development' }
];

const options = {
    keySize: 2048,
    days: 365,
    algorithm: 'sha256',
    extensions: [
        {
            name: 'subjectAltName',
            altNames: [
                { type: 2, value: 'localhost' }, // DNS
                { type: 7, ip: '127.0.0.1' }     // IP
            ]
        }
    ]
};

const pems = selfsigned.generate(attrs, options);

// Write files
fs.writeFileSync(path.join(certsDir, 'key.pem'), pems.private);
fs.writeFileSync(path.join(certsDir, 'cert.pem'), pems.cert);

console.log('SSL certificate and key generated successfully!');
console.log('Files created:');
console.log('- certs/key.pem (private key)');
console.log('- certs/cert.pem (certificate)');
console.log('\nNote: This is a self-signed certificate for development use only.');
console.log('For production, use a certificate from a trusted CA.');