const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const bcrypt = require("bcryptjs");
const connectPgSimple = require("connect-pg-simple");
const cors = require("cors");
const express = require("express");
const { rateLimit } = require("express-rate-limit");
const session = require("express-session");
const helmet = require("helmet");
const { Pool } = require("pg");
const { validateProduct, validateSale, validateOrder, validId } = require("./validation");

const requiredEnvironment = ["DATABASE_URL", "ADMIN_EMAIL", "ADMIN_PASSWORD_HASH", "SESSION_SECRET", "FRONTEND_ORIGIN"];
for (const name of requiredEnvironment) {
  if (!process.env[name]) throw new Error(`Missing required environment variable: ${name}`);
}
if (process.env.SESSION_SECRET.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters.");
if (!/^\$2[aby]\$\d\d\$/.test(process.env.ADMIN_PASSWORD_HASH)) {
  throw new Error("ADMIN_PASSWORD_HASH must be a bcrypt hash.");
}

const frontendOrigin = new URL(process.env.FRONTEND_ORIGIN).origin;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});
const app = express();
const PgSessionStore = connectPgSimple(session);
const sessionCookieName = "sharpgbs.admin.sid";

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || origin === frontendOrigin) return callback(null, true);
    return callback(new Error("Origin is not allowed."));
  }
}));
app.use(express.json({ limit: "16kb" }));
app.use(session({
  name: sessionCookieName,
  secret: process.env.SESSION_SECRET,
  store: new PgSessionStore({ pool, tableName: "admin_sessions", createTableIfMissing: true }),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 8 * 60 * 60 * 1000
  }
}));

const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Try again in 15 minutes." }
});

function requireCsrf(req, res, next) {
  const expected = req.session.csrfToken;
  const actual = req.get("x-csrf-token");
  if (!expected || !actual) return res.status(403).json({ error: "Refresh the page and try again." });
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(actual);
  if (expectedBuffer.length !== actualBuffer.length || !crypto.timingSafeEqual(expectedBuffer, actualBuffer)) {
    return res.status(403).json({ error: "Refresh the page and try again." });
  }
  return next();
}

function requireAdmin(req, res, next) {
  if (!req.session.admin) return res.status(401).json({ error: "Please sign in to continue." });
  return next();
}

function requireValidId(req, res, next) {
  if (!validId(req.params.id)) return res.status(404).json({ error: "Record not found." });
  return next();
}

app.get("/api/health", asyncRoute(async (req, res) => {
  await pool.query("SELECT 1");
  res.json({ status: "ok" });
}));

app.get("/api/auth/csrf", (req, res) => {
  if (!req.session.csrfToken) req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  res.json({ csrfToken: req.session.csrfToken });
});

app.get("/api/auth/session", (req, res) => {
  if (!req.session.admin) return res.status(401).json({ authenticated: false });
  res.json({ authenticated: true, email: req.session.admin.email });
});

app.post("/api/auth/login", loginLimiter, requireCsrf, asyncRoute(async (req, res, next) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (email.length > 254 || !password || password.length > 1024) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }
  const [passwordMatches, emailMatches] = await Promise.all([
    bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH),
    Promise.resolve(email === process.env.ADMIN_EMAIL.trim().toLowerCase())
  ]);
  if (!passwordMatches || !emailMatches) return res.status(401).json({ error: "Email or password is incorrect." });

  await new Promise((resolve, reject) => req.session.regenerate((error) => error ? reject(error) : resolve()));
  req.session.admin = { email };
  req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  await new Promise((resolve, reject) => req.session.save((error) => error ? reject(error) : resolve()));
  res.json({ authenticated: true, email, csrfToken: req.session.csrfToken });
}));

app.post("/api/auth/logout", requireAdmin, requireCsrf, (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie(sessionCookieName, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
    res.status(204).end();
  });
});

app.get("/api/products", asyncRoute(async (req, res) => {
  const result = await pool.query(
    "SELECT id, name, category, price, color, material, description, image_url AS \"imageUrl\", badge, status FROM products WHERE status = 'Active' ORDER BY created_at DESC"
  );
  res.json(result.rows);
}));

app.get("/api/sale", asyncRoute(async (req, res) => {
  const result = await pool.query(
    "SELECT title, description, discount, ends_at AS \"endsAt\" FROM sale_campaign WHERE id = 1 AND active = TRUE AND (ends_at IS NULL OR ends_at > NOW())"
  );
  res.json(result.rows[0] || null);
}));

app.get("/api/admin/products", requireAdmin, asyncRoute(async (req, res) => {
  const result = await pool.query(
    "SELECT id, name, category, price, color, material, description, image_url AS \"imageUrl\", badge, status FROM products ORDER BY created_at DESC"
  );
  res.json(result.rows);
}));

app.post("/api/admin/products", requireAdmin, requireCsrf, asyncRoute(async (req, res) => {
  const product = validateProduct(req.body);
  if (typeof product === "string") return res.status(400).json({ error: product });
  const result = await pool.query(
    `INSERT INTO products (slug, name, category, price, color, material, description, image_url, badge, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id, name, category, price, color, material, description, image_url AS "imageUrl", badge, status`,
    [product.slug, product.name, product.category, product.price, product.color, product.material, product.description, product.imageUrl, product.badge, product.status]
  );
  res.status(201).json(result.rows[0]);
}));

app.put("/api/admin/products/:id", requireAdmin, requireCsrf, requireValidId, asyncRoute(async (req, res) => {
  const product = validateProduct(req.body);
  if (typeof product === "string") return res.status(400).json({ error: product });
  const result = await pool.query(
    `UPDATE products SET slug = $1, name = $2, category = $3, price = $4, color = $5, material = $6,
       description = $7, image_url = $8, badge = $9, status = $10, updated_at = NOW()
     WHERE id = $11
     RETURNING id, name, category, price, color, material, description, image_url AS "imageUrl", badge, status`,
    [product.slug, product.name, product.category, product.price, product.color, product.material, product.description, product.imageUrl, product.badge, product.status, req.params.id]
  );
  if (!result.rowCount) return res.status(404).json({ error: "Product not found." });
  res.json(result.rows[0]);
}));

app.delete("/api/admin/products/:id", requireAdmin, requireCsrf, requireValidId, asyncRoute(async (req, res) => {
  const result = await pool.query("DELETE FROM products WHERE id = $1", [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ error: "Product not found." });
  res.status(204).end();
}));

app.get("/api/admin/sale", requireAdmin, asyncRoute(async (req, res) => {
  const result = await pool.query(
    "SELECT title, description, discount, ends_at AS \"endsAt\", active FROM sale_campaign WHERE id = 1"
  );
  res.json(result.rows[0] || null);
}));

app.put("/api/admin/sale", requireAdmin, requireCsrf, asyncRoute(async (req, res) => {
  const sale = validateSale(req.body);
  if (typeof sale === "string") return res.status(400).json({ error: sale });
  const result = await pool.query(
    `INSERT INTO sale_campaign (id, title, description, discount, ends_at, active, updated_at)
     VALUES (1, $1, $2, $3, $4, $5, NOW())
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description,
       discount = EXCLUDED.discount, ends_at = EXCLUDED.ends_at, active = EXCLUDED.active, updated_at = NOW()
     RETURNING title, description, discount, ends_at AS "endsAt", active`,
    [sale.title, sale.description, sale.discount, sale.endsAt, sale.active]
  );
  res.json(result.rows[0]);
}));

app.delete("/api/admin/sale", requireAdmin, requireCsrf, asyncRoute(async (req, res) => {
  await pool.query("UPDATE sale_campaign SET active = FALSE, updated_at = NOW() WHERE id = 1");
  res.status(204).end();
}));

app.get("/api/admin/orders", requireAdmin, asyncRoute(async (req, res) => {
  const result = await pool.query(
    'SELECT id, order_number AS "orderNumber", customer, items, total, status, created_at AS "createdAt" FROM orders ORDER BY created_at DESC'
  );
  res.json(result.rows);
}));

app.post("/api/admin/orders", requireAdmin, requireCsrf, asyncRoute(async (req, res) => {
  const order = validateOrder(req.body);
  if (typeof order === "string") return res.status(400).json({ error: order });
  const orderNumber = `SGB-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const result = await pool.query(
    `INSERT INTO orders (order_number, customer, items, total, status)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, order_number AS "orderNumber", customer, items, total, status, created_at AS "createdAt"`,
    [orderNumber, order.customer, order.items, order.total, order.status]
  );
  res.status(201).json(result.rows[0]);
}));

app.put("/api/admin/orders/:id", requireAdmin, requireCsrf, requireValidId, asyncRoute(async (req, res) => {
  const order = validateOrder(req.body);
  if (typeof order === "string") return res.status(400).json({ error: order });
  const result = await pool.query(
    `UPDATE orders SET customer = $1, items = $2, total = $3, status = $4, updated_at = NOW()
     WHERE id = $5
     RETURNING id, order_number AS "orderNumber", customer, items, total, status, created_at AS "createdAt"`,
    [order.customer, order.items, order.total, order.status, req.params.id]
  );
  if (!result.rowCount) return res.status(404).json({ error: "Order not found." });
  res.json(result.rows[0]);
}));

app.delete("/api/admin/orders/:id", requireAdmin, requireCsrf, requireValidId, asyncRoute(async (req, res) => {
  const result = await pool.query("DELETE FROM orders WHERE id = $1", [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ error: "Order not found." });
  res.status(204).end();
}));

app.use((req, res) => res.status(404).json({ error: "Endpoint not found." }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.message === "Origin is not allowed.") return res.status(403).json({ error: "Origin is not allowed." });
  if (error.code === "23505") return res.status(409).json({ error: "A record with the same name already exists." });
  console.error("API request failed:", error.message);
  return res.status(500).json({ error: "The server could not complete the request." });
});

async function start() {
  const schema = await fs.readFile(path.join(__dirname, "schema.sql"), "utf8");
  await pool.query(schema);
  const port = Number(process.env.PORT || 3000);
  app.listen(port, "0.0.0.0", () => console.log(`Sharpgbs API listening on port ${port}`));
}

start().catch((error) => {
  console.error("API startup failed:", error.message);
  process.exitCode = 1;
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    pool.end().finally(() => process.exit(0));
  });
}
