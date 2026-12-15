'use strict';

const fs = require('fs');

const k = process.env.GEMINI_API_KEY || '';
if (!k) {
  console.log('GEMINI_API_KEY secret is not set; skipping injection.');
  process.exit(0);
}

const targets = [
  [
    'src/aiVision.js',
    "const EMBEDDED_GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';",
    `const EMBEDDED_GEMINI_API_KEY = ${JSON.stringify(k)};`
  ],
  [
    'src/mobile/mobile.js',
    "const EMBEDDED_MOBILE_GEMINI_KEY = '';",
    `const EMBEDDED_MOBILE_GEMINI_KEY = ${JSON.stringify(k)};`
  ]
];

for (const [file, pat, rep] of targets) {
  const raw = fs.readFileSync(file, 'utf8');
  if (!raw.includes(pat)) {
    throw new Error(`Pattern not found in ${file}`);
  }
  fs.writeFileSync(file, raw.replace(pat, rep), 'utf8');
}

console.log('Injected GEMINI_API_KEY into packaged build.');
