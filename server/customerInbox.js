import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const apiPath = '/api/customer-inbox';
const maxBodyBytes = 16_384;

const sendJson = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
};

const digest = (value) => createHash('sha256').update(value).digest();

async function readJson(req) {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes <= maxBodyBytes) chunks.push(chunk);
  }
  if (bytes > maxBodyBytes) throw new Error('Request body is too large.');
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

const clean = (value) => typeof value === 'string' ? value.trim() : '';

function normalize(type, form) {
  const name = clean(form?.name);
  const phone = clean(form?.phone);
  const email = clean(form?.email);
  const message = clean(form?.message);
  const rating = type === 'feedback' ? form?.rating : null;
  if (!name || name.length > 120) throw new Error('Enter a name of up to 120 characters.');
  if (email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    throw new Error('Enter a valid email address.');
  }
  if (type === 'messages' && (!phone || phone.length > 40 || !message)) {
    throw new Error('Enter a phone number and a message.');
  }
  if (type === 'feedback' && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    throw new Error('Choose a rating between 1 and 5.');
  }
  if (message.length > 2000) throw new Error('Use 2,000 characters or fewer.');
  return { id: randomUUID(), type, name, phone: type === 'messages' ? phone : '', email, message, rating, createdAt: new Date().toISOString() };
}

export function createCustomerInbox(env = process.env) {
  const file = resolve(env.BANQUET_INBOX_DB || '.banquet-data/customer-inbox.sqlite');
  const password = env.BANQUET_INBOX_PASSWORD;
  const authorization = password ? digest(`Bearer ${password}`) : null;
  let opening;

  const getDb = () => {
    opening ??= import('node:sqlite').then(({ DatabaseSync }) => {
      mkdirSync(dirname(file), { recursive: true });
      const db = new DatabaseSync(file);
      try {
        db.exec(`
          PRAGMA busy_timeout = 5000;
          CREATE TABLE IF NOT EXISTS customer_inbox (
            id TEXT PRIMARY KEY, type TEXT NOT NULL, name TEXT NOT NULL,
            phone TEXT NOT NULL, email TEXT NOT NULL, message TEXT NOT NULL,
            rating INTEGER, createdAt TEXT NOT NULL
          );
        `);
        return db;
      } catch (error) {
        db.close();
        throw error;
      }
    }).catch((error) => {
      opening = undefined;
      throw error;
    });
    return opening;
  };

  return async (req, res, next) => {
    const pathname = req.url?.split('?')[0];
    if (pathname !== apiPath && pathname !== `${apiPath}/messages` && pathname !== `${apiPath}/feedback`) {
      return next();
    }

    try {
      if (pathname === apiPath && req.method === 'GET') {
        if (!authorization) return sendJson(res, 503, { error: 'Set the server inbox password to read shared submissions.' });
        if (!timingSafeEqual(authorization, digest(req.headers.authorization || ''))) {
          return sendJson(res, 401, { error: 'Incorrect inbox password.' });
        }
        const db = await getDb();
        const entries = db.prepare('SELECT * FROM customer_inbox ORDER BY createdAt DESC, id DESC').all();
        return sendJson(res, 200, { entries });
      }

      if (pathname === apiPath || req.method !== 'POST') {
        return sendJson(res, 405, { error: 'Method not allowed.' });
      }
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
        return sendJson(res, 415, { error: 'Send a JSON request.' });
      }

      let entry;
      try {
        entry = normalize(pathname === `${apiPath}/messages` ? 'messages' : 'feedback', await readJson(req));
      } catch (error) {
        return sendJson(res, 400, { error: error instanceof SyntaxError ? 'Invalid submission.' : error.message });
      }
      const db = await getDb();
      db.prepare(`
        INSERT INTO customer_inbox (id, type, name, phone, email, message, rating, createdAt)
        VALUES (:id, :type, :name, :phone, :email, :message, :rating, :createdAt)
      `).run(entry);
      return sendJson(res, 201, { id: entry.id });
    } catch (error) {
      console.error('Customer inbox error:', error);
      return sendJson(res, 500, { error: 'The inbox is unavailable. Please try again.' });
    }
  };
}
