const test = require("node:test");
const assert = require("node:assert/strict");
const { validateProduct, validateSale, validateOrder, validId } = require("../validation");

const validProduct = {
  name: "  Linen Shirt ",
  category: "Men",
  price: "3790",
  color: "Chalk",
  material: "100% linen",
  description: "Relaxed fit",
  imageUrl: "https://images.example.com/shirt.jpg",
  badge: "New",
  status: "Active"
};

test("valid product input is normalized for storage", () => {
  const product = validateProduct(validProduct);
  assert.equal(product.name, "Linen Shirt");
  assert.equal(product.slug, "linen-shirt");
  assert.equal(product.price, 3790);
});

test("product validation rejects non-HTTPS images and invalid prices", () => {
  assert.match(validateProduct({ ...validProduct, imageUrl: "http://images.example.com/shirt.jpg" }), /HTTPS/);
  assert.match(validateProduct({ ...validProduct, price: "0" }), /price/i);
  assert.match(validateProduct(null), /required/i);
});

test("sale validation enforces a valid discount and end date", () => {
  const sale = validateSale({ title: "Sale", description: "", discount: "40", endsAt: "2030-01-01T10:00:00Z", active: true });
  assert.equal(sale.discount, 40);
  assert.equal(sale.active, true);
  assert.match(validateSale({ title: "Sale", description: "", discount: 101 }), /between 1 and 100/i);
  assert.match(validateSale({ title: "Sale", description: "", discount: 10, endsAt: "not-a-date" }), /date/i);
});

test("order validation rejects invalid status and amount", () => {
  const order = validateOrder({ customer: "A Customer", items: "A product", total: "2000", status: "Processing" });
  assert.equal(order.total, 2000);
  assert.match(validateOrder({ customer: "A Customer", items: "A product", total: -1 }), /total/i);
  assert.match(validateOrder({ customer: "A Customer", items: "A product", total: 1, status: "Unknown" }), /status/i);
});

test("record IDs must be UUIDs before database lookup", () => {
  assert.equal(validId("123e4567-e89b-42d3-a456-426614174000"), true);
  assert.equal(validId("not-a-uuid"), false);
});
