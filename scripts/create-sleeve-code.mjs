// Issue a sleeve code for a message and print what to embroider.
// Usage: node --env-file=.env.local scripts/create-sleeve-code.mjs "Stay alone." [orderId]
import { cert, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseCredentialOptions } from '../lib/firebaseCredentials.js';
import { createSleeveCode } from '../lib/sleeveCode.js';

const [message, orderId = null] = process.argv.slice(2);
if (!message) { console.error('Usage: node --env-file=.env.local scripts/create-sleeve-code.mjs "<message>" [orderId]'); process.exit(1); }

const db = getFirestore(initializeApp({ credential: cert(firebaseCredentialOptions(process.env)) }));
const { code, key, bits } = await createSleeveCode(db, { message, orderId, createdBy: 'script' });
console.log(`Message:      ${message}`);
console.log(`Code sleeve:  ${bits.slice(0, 3).join(' ')}`);
console.log(`              ${bits.slice(3).join(' ')}`);
console.log(`Key sleeve:   KEY ${key}`);
console.log(`(code id ${code}; the key is not stored in plain text, so save it with the order)`);
