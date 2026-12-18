const API_BASE_URL = "https://api.sharpgbs.in";
const loginCard = document.querySelector("[data-login-card]");
const loginForm = document.querySelector("[data-login-form]");
const loginFeedback = document.querySelector("[data-login-feedback]");
const dashboard = document.querySelector("[data-admin-dashboard]");
const dashboardFeedback = document.querySelector("[data-dashboard-feedback]");
const panel = document.querySelector("[data-admin-panel]");
const tabs = document.querySelector("[data-admin-tabs]");
const editor = document.querySelector("[data-admin-editor]");
const editorTitle = document.querySelector("[data-editor-title]");
const editorForm = document.querySelector("[data-editor-form]");

let csrfToken = "";
let activeTab = "products";

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  const method = options.method || "GET";
  const headers = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET" && csrfToken) headers["X-CSRF-Token"] = csrfToken;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: "include",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  if (response.status === 204) return null;
  let data;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(`Unexpected response from the admin service (${response.status}).`, response.status);
  }
  if (!response.ok) throw new ApiError(data.error || "The request could not be completed.", response.status);
  return data;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function formatPrice(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function showLogin(message = "") {
  dashboard.hidden = true;
  loginCard.hidden = false;
  loginFeedback.textContent = message;
}

async function showDashboard() {
  loginCard.hidden = true;
  dashboard.hidden = false;
  activeTab = "products";
  await loadPanel(activeTab);
}

function productRows(products) {
  if (!products.length) return `<tr><td colspan="5" class="admin-empty">No products in the catalog yet.</td></tr>`;
  return products.map((product) => `<tr>
    <td><strong>${escapeHtml(product.name)}</strong></td>
    <td>${escapeHtml(product.category)}</td>
    <td>${formatPrice(product.price)}</td>
    <td><span class="status-pill">${escapeHtml(product.status)}</span></td>
    <td class="table-actions">
      <button type="button" data-action="edit-product" data-id="${escapeHtml(product.id)}">Edit</button>
      <button type="button" class="danger-action" data-action="delete-product" data-id="${escapeHtml(product.id)}">Delete</button>
    </td>
  </tr>`).join("");
}

async function renderProducts() {
  const products = await request("/api/admin/products");
  panel.innerHTML = `<div class="panel-heading"><div><h2>Products</h2><p>Changes appear in the storefront catalog.</p></div>
    <button class="panel-primary" type="button" data-action="add-product">+ Add product</button></div>
    <div class="admin-table-wrap"><table class="admin-table"><thead><tr>
      <th>Product</th><th>Category</th><th>Price</th><th>Visibility</th><th>Actions</th>
    </tr></thead><tbody>${productRows(products)}</tbody></table></div>`;
}

function dateInputValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

async function renderSale() {
  const sale = await request("/api/admin/sale");
  panel.innerHTML = `<div class="panel-heading"><div><h2>Sale poster</h2><p>Update the storefront campaign and countdown.</p></div></div>
    <form class="admin-inline-form" data-sale-form>
      <label for="sale-title">Poster headline</label>
      <input id="sale-title" name="title" maxlength="180" required value="${escapeHtml(sale?.title || "")}" />
      <label for="sale-description">Description</label>
      <textarea id="sale-description" name="description" rows="3" maxlength="1000">${escapeHtml(sale?.description || "")}</textarea>
      <label for="sale-discount">Discount (%)</label>
      <input id="sale-discount" name="discount" type="number" min="1" max="100" step="1" required value="${escapeHtml(sale?.discount ?? 40)}" />
      <label for="sale-ends">Offer ends</label>
      <input id="sale-ends" name="endsAt" type="datetime-local" value="${escapeHtml(dateInputValue(sale?.endsAt))}" />
      <label class="checkbox-label"><input name="active" type="checkbox"${sale?.active === false ? "" : " checked"} /> Show sale poster</label>
      <div class="editor-actions"><button class="panel-primary" type="submit">Save sale</button>
        ${sale ? '<button class="danger-button" type="button" data-action="delete-sale">Remove sale</button>' : ""}
      </div>
    </form>`;
}

function orderRows(orders) {
  if (!orders.length) return `<tr><td colspan="6" class="admin-empty">No orders yet. Orders placed through a checkout are not connected to this storefront.</td></tr>`;
  return orders.map((order) => `<tr>
    <td><strong>${escapeHtml(order.orderNumber)}</strong></td>
    <td>${escapeHtml(order.customer)}</td>
    <td>${escapeHtml(order.items)}</td>
    <td>${formatPrice(order.total)}</td>
    <td><span class="status-pill">${escapeHtml(order.status)}</span></td>
    <td class="table-actions">
      <button type="button" data-action="edit-order" data-id="${escapeHtml(order.id)}">Edit</button>
      <button type="button" class="danger-action" data-action="delete-order" data-id="${escapeHtml(order.id)}">Delete</button>
    </td>
  </tr>`).join("");
}

async function renderOrders() {
  const orders = await request("/api/admin/orders");
  panel.innerHTML = `<div class="panel-heading"><div><h2>Orders</h2><p>Manage records stored in the admin database.</p></div>
    <button class="panel-primary" type="button" data-action="add-order">+ Add order</button></div>
    <div class="admin-table-wrap"><table class="admin-table"><thead><tr>
      <th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Actions</th>
    </tr></thead><tbody>${orderRows(orders)}</tbody></table></div>`;
}

async function loadPanel(tab) {
  dashboardFeedback.textContent = "";
  panel.innerHTML = `<p class="admin-loading">Loading…</p>`;
  tabs.querySelectorAll("[data-tab]").forEach((button) => {
    button.setAttribute("aria-selected", String(button.dataset.tab === tab));
  });
  try {
    if (tab === "products") await renderProducts();
    else if (tab === "sale") await renderSale();
    else await renderOrders();
  } catch (error) {
    if (error.status === 401) {
      try {
        const csrf = await request("/api/auth/csrf");
        csrfToken = csrf.csrfToken;
      } catch (csrfError) {
        loginFeedback.textContent = csrfError.message;
      }
      showLogin("Your session expired. Please sign in again.");
      return;
    }
    panel.innerHTML = `<p class="admin-error">${escapeHtml(error.message)}</p>
      <button type="button" class="panel-primary" data-action="retry">Retry</button>`;
  }
}

function field(label, name, value, options = {}) {
  const id = `edit-${name}`;
  const required = options.required === false ? "" : " required";
  if (options.type === "select") {
    const choices = options.choices.map((choice) =>
      `<option value="${escapeHtml(choice)}"${choice === value ? " selected" : ""}>${escapeHtml(choice)}</option>`
    ).join("");
    return `<label for="${id}">${label}</label><select id="${id}" name="${name}"${required}>${choices}</select>`;
  }
  if (options.type === "textarea") {
    return `<label for="${id}">${label}</label><textarea id="${id}" name="${name}" rows="3"${required}>${escapeHtml(value || "")}</textarea>`;
  }
  return `<label for="${id}">${label}</label><input id="${id}" name="${name}" type="${options.type || "text"}" value="${escapeHtml(value ?? "")}"${options.min !== undefined ? ` min="${options.min}"` : ""}${options.step ? ` step="${options.step}"` : ""}${options.maxLength ? ` maxlength="${options.maxLength}"` : ""}${required}>`;
}

function openEditor(entity, record = null) {
  const editing = Boolean(record);
  const productFields = [
    field("Product name", "name", record?.name || "", { maxLength: 120 }),
    field("Category", "category", record?.category || "Women", { type: "select", choices: ["Women", "Men", "Accessories"] }),
    field("Price (INR)", "price", record?.price ?? "", { type: "number", min: 1, step: "1" }),
    field("Color", "color", record?.color || "", { maxLength: 80 }),
    field("Material", "material", record?.material || "", { maxLength: 120 }),
    field("Description", "description", record?.description || "", { type: "textarea" }),
    field("Image URL (HTTPS)", "imageUrl", record?.imageUrl || "", { type: "url" }),
    field("Badge (optional)", "badge", record?.badge || "", { required: false, maxLength: 40 }),
    field("Visibility", "status", record?.status || "Active", { type: "select", choices: ["Active", "Draft"] })
  ];
  const orderFields = [
    field("Customer name", "customer", record?.customer || ""),
    field("Items summary", "items", record?.items || "", { type: "textarea" }),
    field("Order total (INR)", "total", record?.total ?? "", { type: "number", min: 0, step: "1" }),
    field("Status", "status", record?.status || "Processing", { type: "select", choices: ["Processing", "Shipped", "Delivered", "Cancelled"] })
  ];
  editorTitle.textContent = `${editing ? "Edit" : "Add"} ${entity === "product" ? "product" : "order"}`;
  editorForm.dataset.entity = entity;
  editorForm.dataset.recordId = record?.id || "";
  editorForm.innerHTML = `${(entity === "product" ? productFields : orderFields).join("")}
    <div class="editor-actions"><button class="editor-cancel" type="button" data-editor-close>Cancel</button>
      <button class="panel-primary" type="submit">${editing ? "Save changes" : "Create"}</button></div>`;
  editor.showModal();
  editorForm.querySelector("input, select, textarea").focus();
}

async function deleteRecord(path, label) {
  if (!window.confirm(`Delete this ${label}? This cannot be undone.`)) return;
  try {
    await request(path, { method: "DELETE" });
    dashboardFeedback.textContent = `${label[0].toUpperCase()}${label.slice(1)} deleted.`;
    await loadPanel(activeTab);
  } catch (error) {
    dashboardFeedback.textContent = error.message;
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = loginForm.querySelector('[type="submit"]');
  submitButton.disabled = true;
  loginFeedback.textContent = "";
  try {
    const formData = new FormData(loginForm);
    const result = await request("/api/auth/login", {
      method: "POST",
      body: { email: formData.get("email"), password: formData.get("password") }
    });
    csrfToken = result.csrfToken;
    loginForm.reset();
    await showDashboard();
  } catch (error) {
    loginFeedback.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelector("[data-logout]").addEventListener("click", async () => {
  try {
    await request("/api/auth/logout", { method: "POST" });
    const csrf = await request("/api/auth/csrf");
    csrfToken = csrf.csrfToken;
    showLogin("You have signed out.");
  } catch (error) {
    dashboardFeedback.textContent = error.message;
  }
});

tabs.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-tab]");
  if (!tab) return;
  activeTab = tab.dataset.tab;
  loadPanel(activeTab);
});

panel.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "retry") return loadPanel(activeTab);
  if (action === "add-product") return openEditor("product");
  if (action === "add-order") return openEditor("order");
  if (action === "delete-sale") return deleteRecord("/api/admin/sale", "sale poster");
  if (action === "delete-product") return deleteRecord(`/api/admin/products/${encodeURIComponent(id)}`, "product");
  if (action === "delete-order") return deleteRecord(`/api/admin/orders/${encodeURIComponent(id)}`, "order");

  if (action === "edit-product") {
    try {
      const products = await request("/api/admin/products");
      const product = products.find((item) => item.id === id);
      if (product) openEditor("product", product);
    } catch (error) {
      dashboardFeedback.textContent = error.message;
    }
  }
  if (action === "edit-order") {
    try {
      const orders = await request("/api/admin/orders");
      const order = orders.find((item) => item.id === id);
      if (order) openEditor("order", order);
    } catch (error) {
      dashboardFeedback.textContent = error.message;
    }
  }
});

panel.addEventListener("submit", async (event) => {
  if (!event.target.matches("[data-sale-form]")) return;
  event.preventDefault();
  const formData = new FormData(event.target);
  const endsAtValue = formData.get("endsAt");
  const body = {
    title: formData.get("title"),
    description: formData.get("description"),
    discount: Number(formData.get("discount")),
    endsAt: endsAtValue ? new Date(endsAtValue).toISOString() : null,
    active: formData.has("active")
  };
  try {
    await request("/api/admin/sale", { method: "PUT", body });
    dashboardFeedback.textContent = "Sale poster saved.";
    await loadPanel("sale");
  } catch (error) {
    dashboardFeedback.textContent = error.message;
  }
});

editor.addEventListener("click", (event) => {
  if (event.target === editor || event.target.closest("[data-editor-close]")) editor.close();
});

editorForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const entity = editorForm.dataset.entity;
  const id = editorForm.dataset.recordId;
  const values = Object.fromEntries(new FormData(editorForm).entries());
  const body = entity === "product"
    ? { ...values, price: Number(values.price), badge: values.badge || null }
    : { ...values, total: Number(values.total) };
  const path = entity === "product"
    ? `/api/admin/products${id ? `/${encodeURIComponent(id)}` : ""}`
    : `/api/admin/orders${id ? `/${encodeURIComponent(id)}` : ""}`;
  try {
    await request(path, { method: id ? "PUT" : "POST", body });
    editor.close();
    dashboardFeedback.textContent = `${entity === "product" ? "Product" : "Order"} saved.`;
    await loadPanel(activeTab);
  } catch (error) {
    dashboardFeedback.textContent = error.message;
  }
});

editor.addEventListener("close", () => {
  editorForm.replaceChildren();
});

async function initialize() {
  try {
    const csrf = await request("/api/auth/csrf");
    csrfToken = csrf.csrfToken;
    const sessionState = await request("/api/auth/session");
    if (sessionState.authenticated) await showDashboard();
  } catch (error) {
    if (error.status !== 401) loginFeedback.textContent = `Admin service unavailable: ${error.message}`;
  }
}

initialize();
