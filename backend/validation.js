const crypto = require("node:crypto");

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateProduct(body) {
  if (!isObject(body)) return "Product details are required.";
  const fields = ["name", "category", "color", "material", "description", "imageUrl", "status"];
  for (const field of fields) {
    if (typeof body[field] !== "string") return `${field} is required.`;
  }
  const name = body.name.trim();
  const category = body.category.trim();
  const price = Number(body.price);
  const imageUrl = body.imageUrl.trim();
  if (!name || name.length > 120) return "Product name must be between 1 and 120 characters.";
  if (!["Women", "Men", "Accessories"].includes(category)) return "Choose a valid product category.";
  if (!Number.isSafeInteger(price) || price < 1 || price > 100000000) return "Enter a valid product price.";
  if (!["Active", "Draft"].includes(body.status)) return "Choose a valid product status.";
  if (body.color.length > 80 || body.material.length > 120 || body.description.length > 2000) return "Product details are too long.";
  try {
    if (new URL(imageUrl).protocol !== "https:") return "Product image must use HTTPS.";
  } catch {
    return "Enter a valid HTTPS image URL.";
  }
  const badge = body.badge == null ? null : String(body.badge).trim();
  if (badge && badge.length > 40) return "Product badge must be 40 characters or fewer.";
  const slug = name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return { slug: slug || crypto.randomUUID(), name, category, price, color: body.color.trim(), material: body.material.trim(), description: body.description.trim(), imageUrl, badge: badge || null, status: body.status };
}

function validateSale(body) {
  if (!isObject(body)) return "Sale details are required.";
  if (typeof body.title !== "string" || typeof body.description !== "string") return "Sale title and description are required.";
  const title = body.title.trim();
  const description = body.description.trim();
  const discount = Number(body.discount);
  if (!title || title.length > 180) return "Sale title must be between 1 and 180 characters.";
  if (description.length > 1000) return "Sale description must be 1000 characters or fewer.";
  if (!Number.isSafeInteger(discount) || discount < 1 || discount > 100) return "Discount must be between 1 and 100.";
  let endsAt = null;
  if (body.endsAt) {
    const date = new Date(body.endsAt);
    if (Number.isNaN(date.getTime())) return "Enter a valid sale end date.";
    endsAt = date.toISOString();
  }
  return { title, description, discount, endsAt, active: body.active !== false };
}

function validateOrder(body) {
  if (!isObject(body)) return "Order details are required.";
  const customer = typeof body.customer === "string" ? body.customer.trim() : "";
  const items = typeof body.items === "string" ? body.items.trim() : "";
  const total = Number(body.total);
  const status = body.status || "Processing";
  if (!customer || customer.length > 160) return "Customer name is required and must be 160 characters or fewer.";
  if (!items || items.length > 2000) return "Order items are required and must be 2000 characters or fewer.";
  if (!Number.isSafeInteger(total) || total < 0 || total > 100000000) return "Enter a valid order total.";
  if (!["Processing", "Shipped", "Delivered", "Cancelled"].includes(status)) return "Choose a valid order status.";
  return { customer, items, total, status };
}

function validId(id) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
}

module.exports = { validateProduct, validateSale, validateOrder, validId };
