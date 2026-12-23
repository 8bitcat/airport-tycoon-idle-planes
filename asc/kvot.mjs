// Apples timkvot (3 600 anrop, delas av alla spel): node asc/kvot.mjs → «kvar <antal>» (429 → 0). Ett anrop.
import fs from 'fs'; import crypto from 'crypto';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8'), b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), n = Math.floor(Date.now() / 1000);
const h = b({ alg: 'ES256', kid: '94H7H2CY53', typ: 'JWT' }), p = b({ iss: '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', iat: n - 60, exp: n + 600, aud: 'appstoreconnect-v1' });
const t = `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
const r = await fetch('https://api.appstoreconnect.apple.com/v1/apps/6850307586?fields[apps]=name', { headers: { Authorization: `Bearer ${t}` } });
console.log('kvar', r.status === 429 ? 0 : Number(/user-hour-rem:(\d+)/.exec(r.headers.get('x-rate-limit') || '')?.[1] ?? -1), r.status);
