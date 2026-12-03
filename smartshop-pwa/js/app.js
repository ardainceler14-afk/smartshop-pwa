const API_URL = "https://dummyjson.com/products?limit=20";

const productList = document.getElementById("productList");
const searchInput = document.getElementById("searchInput");
const message = document.getElementById("message");
const refreshBtn = document.getElementById("refreshBtn");
const detailView = document.getElementById("detailView");
const productDetail = document.getElementById("productDetail");
const backBtn = document.getElementById("backBtn");
const connectionStatus = document.getElementById("connectionStatus");
const installBtn = document.getElementById("installBtn");

let products = [];
let deferredInstallPrompt = null;

function updateConnectionStatus() {
  const online = navigator.onLine;
  connectionStatus.textContent = online
    ? "● Çevrim içi — güncel ürünler yüklenebilir."
    : "● Çevrim dışı — önceden kaydedilmiş ürünler gösteriliyor.";
  connectionStatus.className = `status ${online ? "online" : "offline"}`;
}
window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);
updateConnectionStatus();

async function fetchProducts() {
  message.hidden = false;
  message.textContent = "Ürünler yükleniyor...";
  refreshBtn.disabled = true;
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("API bağlantı hatası");
    const data = await response.json();
    products = data.products || [];
    // Son başarılı API yanıtını Service Worker'ın yönettiği Cache Storage'a kaydet.
    renderProducts(products);
    message.textContent = `${products.length} ürün yüklendi.`;
  } catch (error) {
    console.error(error);
    // Service Worker API yanıtını daha önce önbelleğe aldıysa fetch yine bu veriyi döndürür.
    message.textContent = "Ürünler yüklenemedi. İnternet bağlantınızı kontrol ediniz.";
    if (products.length) renderProducts(products);
    else productList.innerHTML = '<p class="empty">Henüz önbelleğe alınmış ürün yok. İlk kullanımda internet bağlantısı gerekir.</p>';
  } finally {
    refreshBtn.disabled = false;
  }
}

function renderProducts(productArray) {
  productList.replaceChildren();
  if (productArray.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Ürün bulunamadı.";
    productList.appendChild(empty);
    return;
  }

  productArray.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const image = document.createElement("img");
    image.src = product.thumbnail;
    image.alt = product.title;
    image.loading = "lazy";
    image.onerror = () => { image.alt = "Ürün görseli yüklenemedi"; };

    const title = document.createElement("h3");
    title.textContent = product.title;

    const category = document.createElement("span");
    category.className = "category";
    category.textContent = product.category;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = `$${Number(product.price).toFixed(2)}`;

    const button = document.createElement("button");
    button.textContent = "İncele";
    button.addEventListener("click", () => showProductDetail(product.id));

    card.append(image, title, category, price, button);
    productList.appendChild(card);
  });
}

searchInput.addEventListener("input", () => {
  const searchText = searchInput.value.trim().toLocaleLowerCase("tr-TR");
  const filteredProducts = products.filter((product) =>
    product.title.toLocaleLowerCase("tr-TR").includes(searchText)
  );
  message.textContent = `${filteredProducts.length} ürün bulundu.`;
  renderProducts(filteredProducts);
});

function showProductDetail(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  productList.hidden = true;
  detailView.hidden = false;
  document.querySelector(".search-area").hidden = true;
  message.hidden = true;
  productDetail.replaceChildren();

  const image = document.createElement("img");
  image.src = product.thumbnail;
  image.alt = product.title;

  const title = document.createElement("h2");
  title.textContent = product.title;

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = `$${Number(product.price).toFixed(2)}`;

  const description = document.createElement("p");
  description.textContent = product.description;

  const meta = document.createElement("div");
  meta.className = "detail-meta";
  [`Kategori: ${product.category}`, `Puan: ${product.rating} / 5`, `Stok: ${product.stock}`]
    .forEach((value) => {
      const item = document.createElement("span");
      item.textContent = value;
      meta.appendChild(item);
    });

  productDetail.append(image, title, price, description, meta);
  window.scrollTo(0, 0);
}

backBtn.addEventListener("click", () => {
  detailView.hidden = true;
  productList.hidden = false;
  document.querySelector(".search-area").hidden = false;
  message.hidden = false;
});

refreshBtn.addEventListener("click", () => {
  searchInput.value = "";
  fetchProducts();
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installBtn.hidden = false;
});

installBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installBtn.hidden = true;
});

window.addEventListener("appinstalled", () => {
  installBtn.hidden = true;
  message.textContent = "SmartShop cihazınıza yüklendi.";
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./sw.js");
      console.log("Service Worker başarıyla kaydedildi.");
    } catch (error) {
      console.error("Service Worker kaydedilemedi:", error);
    }
  });
}

fetchProducts();
