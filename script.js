const API_BASE_URL = "https://api.sharpgbs.in";
let activeSale = null;

const translations = {
  en: {
    announcement: "Free delivery across India on orders over ₹1999", new: "New In", women: "Women", men: "Men", accessories: "Accessories", journal: "Journal",
    drop: "The 2026 Collection", heroTitle: "Define your<br />own standard.", heroCopy: "Considered silhouettes for the way you move today.", shopNow: "Shop the collection",
    springSummer: "Spring / Summer<br />2026", ticker1: "New season essentials", ticker2: "Premium craftsmanship", ticker3: "Designed for every day",
    saleLabel: "Limited-time sale", saleTitle: "The seasonal<br />edit, up to 40% off.", saleCopy: "Selected silhouettes from the latest collection. Offer ends soon.", days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds", shopSale: "Shop the sale",
    curated: "Curated for you", bestSellers: "Best sellers", bestseller: "Bestseller", newBadge: "New", limited: "Limited", quickAdd: "Quick add",
    editorialEyebrow: "The Sharp GBS edit", editorialTitle: "Less noise.<br />More intention.", editorialCopy: "Pieces that feel relevant now and remain part of your wardrobe for seasons to come.", exploreEdit: "Explore the edit",
    journalEyebrow: "Notes & stories", journalTitle: "From the journal", viewAll: "View all stories", storyCategory: "Style guide · 5 min", storyOne: "Building a wardrobe that works harder",
    storyCategoryTwo: "People · 4 min", storyTwo: "Meet the makers behind our collection", newsletterTitle: "Stay in the know.", shop: "Shop", help: "Help", follow: "Follow",
    yourBag: "Your bag", emptyBag: "Your bag is currently empty.", subtotal: "Subtotal", checkout: "Checkout", search: "Search Sharp GBS", material: "Material", addToBag: "Add to bag"
  },
  hi: {
    announcement: "₹1999 से अधिक के ऑर्डर पर पूरे भारत में मुफ्त डिलीवरी", new: "नया", women: "महिला", men: "पुरुष", accessories: "एक्सेसरीज़", journal: "पत्रिका",
    drop: "2026 कलेक्शन", heroTitle: "अपना खुद का<br />मानक तय करें।", heroCopy: "आज की जिंदगी के लिए सोच-समझकर बनाए गए सिल्हूट।", shopNow: "कलेक्शन देखें",
    springSummer: "वसंत / ग्रीष्म<br />2026", ticker1: "नए सीज़न की जरूरी चीज़ें", ticker2: "प्रीमियम कारीगरी", ticker3: "हर दिन के लिए डिज़ाइन",
    saleLabel: "सीमित समय की सेल", saleTitle: "सीज़न एडिट पर<br />40% तक की छूट।", saleCopy: "नए कलेक्शन की चुनी हुई चीज़ें। ऑफर जल्द खत्म होगा।", days: "दिन", hours: "घंटे", minutes: "मिनट", seconds: "सेकंड", shopSale: "सेल में खरीदें",
    curated: "आपके लिए चुना हुआ", bestSellers: "सबसे ज़्यादा पसंद", bestseller: "बेस्टसेलर", newBadge: "नया", limited: "सीमित", quickAdd: "तुरंत जोड़ें",
    editorialEyebrow: "शार्पजीबीएस एडिट", editorialTitle: "कम शोर।<br />ज्यादा मकसद।", editorialCopy: "ऐसे कपड़े जो आज भी प्रासंगिक हों और आने वाले सीज़नों तक आपकी अलमारी का हिस्सा रहें।", exploreEdit: "एडिट देखें",
    journalEyebrow: "नोट्स और कहानियां", journalTitle: "पत्रिका से", viewAll: "सभी कहानियां देखें", storyCategory: "स्टाइल गाइड · 5 मिनट", storyOne: "एक ऐसी अलमारी बनाएं जो लंबे समय तक साथ दे",
    storyCategoryTwo: "लोग · 4 मिनट", storyTwo: "हमारे कलेक्शन के पीछे के कारीगरों से मिलें", newsletterTitle: "हमारे साथ जुड़े रहें।", shop: "खरीदारी", help: "सहायता", follow: "फॉलो करें",
    yourBag: "आपकी बैग", emptyBag: "आपकी बैग अभी खाली है।", subtotal: "कुल योग", checkout: "चेकआउट", search: "शार्पजीबीएस खोजें", material: "सामग्री", addToBag: "बैग में जोड़ें"
  },
  fr: {
    announcement: "Livraison gratuite en Inde pour toute commande supérieure à ₹1999", new: "Nouveautés", women: "Femmes", men: "Hommes", accessories: "Accessoires", journal: "Journal",
    drop: "Collection 2026", heroTitle: "Fixez votre<br />propre norme.", heroCopy: "Des silhouettes pensées pour votre quotidien.", shopNow: "Voir la collection",
    springSummer: "Printemps / Été<br />2026", ticker1: "Essentiels de saison", ticker2: "Savoir-faire premium", ticker3: "Pensé pour tous les jours",
    saleLabel: "Vente limitée", saleTitle: "La sélection<br />jusqu'à -40 %.", saleCopy: "Une sélection de la dernière collection. Offre bientôt terminée.", days: "Jours", hours: "Heures", minutes: "Minutes", seconds: "Secondes", shopSale: "Voir la vente",
    curated: "Sélectionné pour vous", bestSellers: "Meilleures ventes", bestseller: "Meilleure vente", newBadge: "Nouveau", limited: "Édition limitée", quickAdd: "Ajouter vite",
    editorialEyebrow: "La sélection Sharp GBS", editorialTitle: "Moins de bruit.<br />Plus d'intention.", editorialCopy: "Des pièces actuelles qui resteront longtemps dans votre garde-robe.", exploreEdit: "Découvrir la sélection",
    journalEyebrow: "Notes & histoires", journalTitle: "Depuis le journal", viewAll: "Toutes les histoires", storyCategory: "Guide style · 5 min", storyOne: "Construire une garde-robe polyvalente",
    storyCategoryTwo: "Portrait · 4 min", storyTwo: "Rencontrez les artisans de notre collection", newsletterTitle: "Restez informé.", shop: "Boutique", help: "Aide", follow: "Suivre",
    yourBag: "Votre panier", emptyBag: "Votre panier est vide.", subtotal: "Sous-total", checkout: "Payer", search: "Rechercher Sharp GBS", material: "Matière", addToBag: "Ajouter au panier"
  },
  de: {
    announcement: "Kostenlose Lieferung in Indien ab ₹1999", new: "Neuheiten", women: "Damen", men: "Herren", accessories: "Accessoires", journal: "Journal",
    drop: "Die Kollektion 2026", heroTitle: "Definiere deinen<br />eigenen Standard.", heroCopy: "Durchdachte Silhouetten für deinen Alltag.", shopNow: "Kollektion ansehen",
    springSummer: "Frühling / Sommer<br />2026", ticker1: "Essentials der neuen Saison", ticker2: "Premium-Handwerk", ticker3: "Für jeden Tag designed",
    saleLabel: "Limitierter Sale", saleTitle: "Der Saison-Edit<br />bis zu 40% günstiger.", saleCopy: "Ausgewählte Styles der neuesten Kollektion. Das Angebot endet bald.", days: "Tage", hours: "Stunden", minutes: "Minuten", seconds: "Sekunden", shopSale: "Sale ansehen",
    curated: "Für dich ausgewählt", bestSellers: "Bestseller", bestseller: "Bestseller", newBadge: "Neu", limited: "Limitiert", quickAdd: "Schnell hinzufügen",
    editorialEyebrow: "Der Sharp GBS Edit", editorialTitle: "Weniger Lärm.<br />Mehr Haltung.", editorialCopy: "Stücke, die jetzt relevant sind und auch kommende Saisons begleiten.", exploreEdit: "Edit entdecken",
    journalEyebrow: "Notizen & Stories", journalTitle: "Aus dem Journal", viewAll: "Alle Stories", storyCategory: "Style Guide · 5 Min", storyOne: "Eine Garderobe, die mehr kann",
    storyCategoryTwo: "Menschen · 4 Min", storyTwo: "Die Macher hinter unserer Kollektion", newsletterTitle: "Bleib informiert.", shop: "Shop", help: "Hilfe", follow: "Folgen",
    yourBag: "Dein Warenkorb", emptyBag: "Dein Warenkorb ist leer.", subtotal: "Zwischensumme", checkout: "Zur Kasse", search: "Sharp GBS suchen", material: "Material", addToBag: "In den Warenkorb"
  },
  es: {
    announcement: "Entrega gratis en India en pedidos superiores a ₹1999", new: "Novedades", women: "Mujer", men: "Hombre", accessories: "Accesorios", journal: "Revista",
    drop: "Colección 2026", heroTitle: "Define tu<br />propio estándar.", heroCopy: "Siluetas pensadas para tu forma de vivir.", shopNow: "Ver la colección",
    springSummer: "Primavera / Verano<br />2026", ticker1: "Essentials de temporada", ticker2: "Artesanía premium", ticker3: "Diseñado para cada día",
    saleLabel: "Oferta por tiempo limitado", saleTitle: "La selección<br />de temporada, hasta 40% menos.", saleCopy: "Prendas seleccionadas de la última colección. La oferta termina pronto.", days: "Días", hours: "Horas", minutes: "Minutos", seconds: "Segundos", shopSale: "Ver ofertas",
    curated: "Seleccionado para ti", bestSellers: "Más vendidos", bestseller: "Más vendido", newBadge: "Nuevo", limited: "Limitado", quickAdd: "Añadir rápido",
    editorialEyebrow: "La edición Sharp GBS", editorialTitle: "Menos ruido.<br />Más intención.", editorialCopy: "Prendas relevantes ahora y durante muchas temporadas.", exploreEdit: "Explorar la edición",
    journalEyebrow: "Notas e historias", journalTitle: "Desde la revista", viewAll: "Ver todas", storyCategory: "Guía de estilo · 5 min", storyOne: "Cómo crear un armario que haga más",
    storyCategoryTwo: "Personas · 4 min", storyTwo: "Conoce a los creadores de nuestra colección", newsletterTitle: "Mantente al día.", shop: "Tienda", help: "Ayuda", follow: "Síguenos",
    yourBag: "Tu bolsa", emptyBag: "Tu bolsa está vacía.", subtotal: "Subtotal", checkout: "Finalizar compra", search: "Buscar en Sharp GBS", material: "Material", addToBag: "Añadir a la bolsa"
  }
};

const languageSelect = document.querySelector("#language");
const languageCode = document.querySelector("[data-language-code]");
languageSelect.addEventListener("change", (event) => {
  const language = event.target.value;
  const strings = translations[language];
  document.documentElement.lang = language;
  languageCode.textContent = language.toUpperCase();
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (strings[key]) element.innerHTML = strings[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const key = element.dataset.i18nPlaceholder;
    if (strings[key]) element.placeholder = strings[key];
  });
  if (activeSale) applySale(activeSale);
  localStorage.setItem("Sharp GBS-language", language);
});

const savedLanguage = localStorage.getItem("Sharp GBS-language");
if (savedLanguage && translations[savedLanguage]) {
  languageSelect.value = savedLanguage;
  languageSelect.dispatchEvent(new Event("change"));
}

const salePoster = document.querySelector("[data-sale-poster]");
document.querySelector("[data-sale-close]").addEventListener("click", () => salePoster.classList.add("hidden"));

let countdownEnd = Date.now() + (2 * 24 * 60 * 60 * 1000) + (14 * 60 * 60 * 1000) + (36 * 60 * 1000);
const countdownElement = document.querySelector(".sale-countdown");
function updateCountdown() {
  if (!countdownEnd) return;
  const remaining = Math.max(0, countdownEnd - Date.now());
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  document.querySelector("[data-countdown-days]").textContent = String(days).padStart(2, "0");
  document.querySelector("[data-countdown-hours]").textContent = String(hours).padStart(2, "0");
  document.querySelector("[data-countdown-minutes]").textContent = String(minutes).padStart(2, "0");
  document.querySelector("[data-countdown-seconds]").textContent = String(seconds).padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

const overlay = document.querySelector("[data-overlay]");
const cartDrawer = document.querySelector("[data-cart-drawer]");
const openCart = () => { cartDrawer.classList.add("open"); overlay.classList.add("open"); cartDrawer.setAttribute("aria-hidden", "false"); };
const closeCart = () => { cartDrawer.classList.remove("open"); overlay.classList.remove("open"); cartDrawer.setAttribute("aria-hidden", "true"); };
document.querySelector("[data-cart-open]").addEventListener("click", openCart);
document.querySelector("[data-cart-close]").addEventListener("click", closeCart);
overlay.addEventListener("click", () => { closeCart(); closeMenu(); closeSearch(); });

const nav = document.querySelector("[data-nav]");
const openMenu = () => { nav.classList.add("open"); overlay.classList.add("open"); };
const closeMenu = () => { nav.classList.remove("open"); if (!cartDrawer.classList.contains("open") && !searchModal.classList.contains("open")) overlay.classList.remove("open"); };
document.querySelector("[data-menu-open]").addEventListener("click", openMenu);
document.querySelector("[data-menu-close]").addEventListener("click", closeMenu);
nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

const searchModal = document.querySelector("[data-search-modal]");
const openSearch = () => { searchModal.classList.add("open"); overlay.classList.add("open"); searchModal.setAttribute("aria-hidden", "false"); searchModal.querySelector("input").focus(); };
const closeSearch = () => { searchModal.classList.remove("open"); searchModal.setAttribute("aria-hidden", "true"); };
document.querySelector("[data-search-open]").addEventListener("click", openSearch);
document.querySelector("[data-search-close]").addEventListener("click", () => { closeSearch(); overlay.classList.remove("open"); });
searchModal.querySelector("form").addEventListener("submit", (event) => { event.preventDefault(); });

const cartItems = [];
const cartContainer = document.querySelector("[data-cart-items]");
const cartCount = document.querySelector("[data-cart-count]");
const cartTotal = document.querySelector("[data-cart-total]");
const productDialog = document.querySelector("[data-product-dialog]");
const detailAddButton = document.querySelector("[data-detail-add]");
const productGrid = document.querySelector("[data-product-grid]");

function renderCart() {
  cartCount.textContent = cartItems.length;
  if (!cartItems.length) {
    const empty = translations[languageSelect.value].emptyBag;
    cartContainer.innerHTML = `<p class="empty-cart">${empty}</p>`;
  } else {
    cartContainer.innerHTML = cartItems.map((item, index) => `
      <div class="cart-item">
        <img class="cart-item-thumb" src="${item.image}" alt="" />
        <div><h3>${item.name}</h3><p>Qty 1</p><strong>₹${item.price.toLocaleString("en-IN")}</strong></div>
        <button type="button" data-remove="${index}" aria-label="Remove item">×</button>
      </div>
    `).join("");
  }
  const total = cartItems.reduce((sum, item) => sum + item.price, 0);
  cartTotal.textContent = `₹${total.toLocaleString("en-IN")}`;
  cartContainer.querySelectorAll("[data-remove]").forEach((button) => button.addEventListener("click", () => {
    cartItems.splice(Number(button.dataset.remove), 1);
    renderCart();
  }));
}

function addItemToCart(item) {
  cartItems.push(item);
  renderCart();
  openCart();
}

function openProductDetails(card) {
  const addButton = card.querySelector("[data-add-cart]");
  const image = card.querySelector(".product-image img");
  document.querySelector("[data-detail-image]").src = image.src;
  document.querySelector("[data-detail-image]").alt = image.alt;
  document.querySelector("[data-detail-name]").textContent = addButton.dataset.name;
  document.querySelector("[data-detail-category]").textContent = card.dataset.category;
  document.querySelector("[data-detail-color]").textContent = card.querySelector(".product-info p").textContent;
  document.querySelector("[data-detail-price]").textContent = `₹${Number(addButton.dataset.price).toLocaleString("en-IN")}`;
  document.querySelector("[data-detail-description]").textContent = card.dataset.productDescription;
  document.querySelector("[data-detail-material]").textContent = card.dataset.productMaterial;
  detailAddButton.dataset.name = addButton.dataset.name;
  detailAddButton.dataset.price = addButton.dataset.price;
  detailAddButton.dataset.image = image.src;
  productDialog.showModal();
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function renderProductCards(products) {
  productGrid.innerHTML = products.map((product) => {
    const badge = product.badge
      ? `<span class="badge${product.badge === "New" ? " new" : ""}">${escapeHtml(product.badge)}</span>`
      : "";
    return `<article class="product-card" data-category="${escapeHtml(product.category)}"
        data-product-description="${escapeHtml(product.description)}" data-product-material="${escapeHtml(product.material)}">
      <div class="product-image">
        <button class="product-image-trigger" type="button" data-product-open aria-label="View ${escapeHtml(product.name)} details"></button>
        ${badge}
        <button class="wishlist" type="button" aria-label="Add to wishlist">♡</button>
        <img src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(product.name)}" />
        <button class="quick-add" type="button" data-add-cart data-i18n="quickAdd" data-name="${escapeHtml(product.name)}" data-price="${Number(product.price)}">${escapeHtml(translations[languageSelect.value].quickAdd)}</button>
      </div>
      <div class="product-info"><div><button class="product-title-link" type="button" data-product-open>${escapeHtml(product.name)}</button>
        <p>${escapeHtml(product.color)}</p></div><strong>₹${Number(product.price).toLocaleString("en-IN")}</strong></div>
    </article>`;
  }).join("");
}

async function loadProducts() {
  const status = document.querySelector("[data-catalog-status]");
  try {
    const response = await fetch(`${API_BASE_URL}/api/products`);
    if (!response.ok) throw new Error(`Catalog request failed (${response.status}).`);
    const products = await response.json();
    if (!Array.isArray(products)) throw new Error("Catalog response is invalid.");
    renderProductCards(products);
    status.textContent = products.length ? "" : "No products are available right now.";
  } catch (error) {
    status.textContent = "Live catalog is unavailable. Showing featured items.";
    console.error("Could not load live products:", error.message);
  }
}

function applySale(sale) {
  document.querySelector("[data-i18n='saleTitle']").textContent = sale.title;
  document.querySelector("[data-i18n='saleCopy']").textContent = sale.description;
  countdownEnd = sale.endsAt ? new Date(sale.endsAt).getTime() : null;
  countdownElement.hidden = !countdownEnd;
  if (countdownEnd) updateCountdown();
}

async function loadSale() {
  const status = document.querySelector("[data-sale-status]");
  try {
    const response = await fetch(`${API_BASE_URL}/api/sale`);
    if (!response.ok) throw new Error(`Sale request failed (${response.status}).`);
    activeSale = await response.json();
    if (!activeSale) {
      salePoster.classList.add("hidden");
      return;
    }
    salePoster.classList.remove("hidden");
    applySale(activeSale);
  } catch (error) {
    status.textContent = "Live sale details are unavailable.";
    console.error("Could not load live sale:", error.message);
  }
}

productGrid.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-product-open]");
  if (trigger) openProductDetails(trigger.closest(".product-card"));
  const wishlist = event.target.closest(".wishlist");
  if (wishlist) {
    wishlist.classList.toggle("active");
    wishlist.textContent = wishlist.classList.contains("active") ? "♥" : "♡";
  }
  const addButton = event.target.closest("[data-add-cart]");
  if (addButton) {
    const image = addButton.closest(".product-card").querySelector(".product-image img").src;
    addItemToCart({ name: addButton.dataset.name, price: Number(addButton.dataset.price), image });
  }
});

document.querySelector("[data-product-close]").addEventListener("click", () => productDialog.close());
productDialog.addEventListener("click", (event) => {
  if (event.target === productDialog) productDialog.close();
});
detailAddButton.addEventListener("click", () => {
  const { name, price, image } = detailAddButton.dataset;
  productDialog.close();
  addItemToCart({ name, price: Number(price), image });
});

document.querySelector("[data-next]").addEventListener("click", () => productGrid.scrollBy({ left: 320, behavior: "smooth" }));
document.querySelector("[data-prev]").addEventListener("click", () => productGrid.scrollBy({ left: -320, behavior: "smooth" }));

loadProducts();
loadSale();

document.querySelector("[data-newsletter]").addEventListener("submit", (event) => {
  event.preventDefault();
  const message = document.querySelector("[data-newsletter-message]");
  message.textContent = languageSelect.value === "hi" ? "धन्यवाद! आपका स्वागत है।" : "Thank you. You're on the list.";
  event.target.reset();
});
