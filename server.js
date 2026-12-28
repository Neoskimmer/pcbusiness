import 'dotenv/config';
import express from 'express';
import { MongoClient, ObjectId } from 'mongodb';
import { clerkMiddleware, clerkClient, getAuth } from '@clerk/express';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT || 8787);
const host = process.env.HOST || '127.0.0.1';
const databaseName = process.env.MONGODB_DB_NAME || 'pcbusiness';
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error('MONGODB_URI is required.');
}
if (!process.env.CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
  throw new Error('Clerk publishable and secret keys are required.');
}

const mongo = new MongoClient(mongoUri);
let pcs;

const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

const requireAdmin = asyncRoute(async (req, res, next) => {
  const { isAuthenticated, userId } = getAuth(req);
  if (!isAuthenticated || !userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const user = await clerkClient.users.getUser(userId);
  if (user.publicMetadata?.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator access required' });
  }
  req.adminUser = user;
  next();
});

const cleanText = (value, maxLength) => typeof value === 'string' ? value.trim().slice(0, maxLength) : '';

const parsePC = (body = {}) => {
  const data = body && typeof body === 'object' ? body : {};
  const name = cleanText(data.name, 120);
  const description = cleanText(data.description, 1000);
  const condition = cleanText(data.condition, 100);
  const imageUrl = cleanText(data.imageUrl, 500);
  const price = Number(data.price);
  const category = data.category;

  if (!name || !description || !['prebuilt', 'second-hand'].includes(category)) {
    return { error: 'Name, description, and a valid category are required.' };
  }
  if (!Number.isFinite(price) || price < 0 || price > 10000000) {
    return { error: 'Price must be a valid non-negative number.' };
  }
  if (imageUrl) {
    try {
      const url = new URL(imageUrl);
      if (url.protocol !== 'https:') {
        return { error: 'Image URL must use HTTPS.' };
      }
    } catch {
      return { error: 'Image URL is invalid.' };
    }
  }

  return {
    value: {
      name,
      description,
      condition,
      imageUrl,
      price,
      category,
      rating: cleanText(data.rating, 50) || '[Rating]'
    }
  };
};

const serializePC = (pc) => ({ ...pc, _id: pc._id.toString() });

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  const origin = req.get('origin');
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json({ limit: '20kb' }));
app.use(clerkMiddleware(allowedOrigins.length ? { authorizedParties: allowedOrigins } : {}));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/pcs', asyncRoute(async (req, res) => {
  const category = req.query.category;
  if (category && !['prebuilt', 'second-hand'].includes(category)) {
    return res.status(400).json({ error: 'Invalid category' });
  }
  const query = category ? { category } : {};
  const items = await pcs.find(query).sort({ createdAt: -1 }).toArray();
  res.json(items.map(serializePC));
}));

app.post('/api/pcs', requireAdmin, asyncRoute(async (req, res) => {
  const { value, error } = parsePC(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  const document = { ...value, createdAt: new Date(), updatedAt: new Date() };
  const result = await pcs.insertOne(document);
  res.status(201).json(serializePC({ _id: result.insertedId, ...document }));
}));

app.delete('/api/pcs/:id', requireAdmin, asyncRoute(async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid PC id' });
  }
  const result = await pcs.deleteOne({ _id: new ObjectId(req.params.id) });
  if (!result.deletedCount) {
    return res.status(404).json({ error: 'PC not found' });
  }
  res.sendStatus(204);
}));

app.use((error, req, res, next) => {
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
  res.status(status).json({ error: status === 500 ? 'Internal server error' : 'Invalid request.' });
});

const start = async () => {
  await mongo.connect();
  pcs = mongo.db(databaseName).collection('pcs');
  await pcs.createIndex({ category: 1, createdAt: -1 });
  return app.listen(port, host, () => {
    console.log(`API listening on http://${host}:${port}`);
  });
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  start().catch(() => {
    console.error('Unable to start the API.');
    process.exit(1);
  });
}

export { app, start };
