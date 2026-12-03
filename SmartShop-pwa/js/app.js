const API = "https://dummyjson.com/products?limit=20";

let products = [];

let favorites = JSON.parse(
    localStorage.getItem("smartshop-favorites") || "[]"
);

let promptEvent = null;

const $ = id => document.getElementById(id);


// Ürünleri API'den çekme
async function loadProducts() {
    $("message").textContent = "Ürünler yükleniyor...";

    try {
        let response = await fetch(API);

        if (!response.ok) {
            throw new Error("API hatası");
        }

        let data = await response.json();

        products = data.products;

        localStorage.setItem(
            "smartshop-products",
            JSON.stringify(products)
        );

        fillCategories();
        render();

        $("message").textContent =
            products.length + " ürün listelendi.";

    } catch (error) {

        let saved = localStorage.getItem("smartshop-products");

        if (saved) {
            products = JSON.parse(saved);

            fillCategories();
            render();

            $("message").textContent =
                "Çevrim dışı: kayıtlı ürünler gösteriliyor.";
        } else {
            $("message").textContent =
                "Ürünler yüklenemedi.";
        }
    }
}


// Kategorileri oluşturma
function fillCategories() {
    let select = $("categoryFilter");

    let oldValue = select.value;

    let categories = [
        ...new Set(products.map(product => product.category))
    ].sort();

    select.innerHTML =
        '<option value="all">Tüm kategoriler</option>';

    categories.forEach(category => {
        select.add(new Option(category, category));
    });

    select.value = categories.includes(oldValue)
        ? oldValue
        : "all";
}


// Ürünleri ekrana yazdırma
function render() {
    let query = $("searchInput").value.toLowerCase();

    let filtered = products.filter(product =>
        product.title.toLowerCase().includes(query)
    );

    // Kategori filtreleme
    if ($("categoryFilter").value !== "all") {
        filtered = filtered.filter(product =>
            product.category === $("categoryFilter").value
        );
    }

    // Favori filtreleme
    if ($("favoritesOnly").checked) {
        filtered = filtered.filter(product =>
            favorites.includes(product.id)
        );
    }

    // Fiyata göre sıralama
    if ($("sortSelect").value === "asc") {
        filtered.sort((a, b) => a.price - b.price);
    }

    if ($("sortSelect").value === "desc") {
        filtered.sort((a, b) => b.price - a.price);
    }

    $("productList").innerHTML = "";

    filtered.forEach(product => {

        let card = document.createElement("article");
        card.className = "card";

        let image = document.createElement("img");
        image.src = product.thumbnail;
        image.alt = product.title;

        let title = document.createElement("h3");
        title.textContent = product.title;

        let price = document.createElement("p");
        price.className = "price";
        price.textContent = "$" + product.price.toFixed(2);

        let actions = document.createElement("div");
        actions.className = "actions";

        let detailButton = document.createElement("button");
        detailButton.textContent = "İncele";

        detailButton.onclick = () =>
            showDetail(product.id);

        let favoriteButton = document.createElement("button");

        favoriteButton.className =
            favorites.includes(product.id) ? "fav" : "";

        favoriteButton.textContent =
            favorites.includes(product.id)
                ? "♥ Favori"
                : "♡ Favori";

        favoriteButton.onclick = () => {
            if (favorites.includes(product.id)) {
                favorites = favorites.filter(
                    id => id !== product.id
                );
            } else {
                favorites.push(product.id);
            }

            localStorage.setItem(
                "smartshop-favorites",
                JSON.stringify(favorites)
            );

            render();
        };

        actions.append(detailButton, favoriteButton);

        card.append(image, title, price, actions);

        $("productList").append(card);
    });

    if (filtered.length === 0) {
        $("productList").textContent =
            "Uygun ürün bulunamadı.";
    }
}


// Ürün detayını gösterme
function showDetail(id) {
    let product = products.find(p => p.id === id);

    let box = $("productDetail");

    box.innerHTML = "";
    box.className = "detail";

    let image = document.createElement("img");
    image.src = product.thumbnail;
    image.alt = product.title;

    let title = document.createElement("h2");
    title.textContent = product.title;

    let price = document.createElement("p");
    price.textContent = "$" + product.price.toFixed(2);

    let description = document.createElement("p");
    description.textContent = product.description;

    let category = document.createElement("p");
    category.textContent = "Kategori: " + product.category;

    let rating = document.createElement("p");
    rating.textContent = "Puan: " + product.rating + "/5";

    let stock = document.createElement("p");
    stock.textContent = "Stok: " + product.stock;

    box.append(
        image,
        title,
        price,
        description,
        category,
        rating,
        stock
    );

    $("productList").hidden = true;
    $("detailView").hidden = false;

    document.querySelector(".toolbar").hidden = true;
    document.querySelector(".filters").hidden = true;
}


// Ürün listesine dönme
$("backBtn").onclick = () => {
    $("detailView").hidden = true;
    $("productList").hidden = false;

    document.querySelector(".toolbar").hidden = false;
    document.querySelector(".filters").hidden = false;
};


// Arama, kategori, sıralama ve favori olayları
["searchInput", "categoryFilter", "sortSelect", "favoritesOnly"]
.forEach(id => {
    $(id).addEventListener(
        id === "searchInput" ? "input" : "change",
        render
    );
});


// Yenileme butonu
$("refreshBtn").onclick = () => {
    $("searchInput").value = "";
    $("categoryFilter").value = "all";
    $("sortSelect").value = "default";
    $("favoritesOnly").checked = false;

    loadProducts();
};


// Koyu tema
if (localStorage.getItem("smartshop-theme") === "dark") {
    document.body.classList.add("dark");
}

function themeLabel() {
    $("themeBtn").textContent =
        document.body.classList.contains("dark")
            ? "☀️ Açık Tema"
            : "🌙 Koyu Tema";
}

themeLabel();

$("themeBtn").onclick = () => {
    document.body.classList.toggle("dark");

    localStorage.setItem(
        "smartshop-theme",
        document.body.classList.contains("dark")
            ? "dark"
            : "light"
    );

    themeLabel();
};


// İnternet bağlantısı kontrolü
function connection() {
    $("connectionStatus").textContent =
        navigator.onLine
            ? "● İnternet bağlantısı var"
            : "● Çevrim dışı";
}

window.addEventListener("online", connection);
window.addEventListener("offline", connection);

connection();


// Service Worker kaydı
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register("./sw.js")
            .catch(console.error);
    });
}


// PWA yükleme butonu
window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();

    promptEvent = event;

    $("installBtn").hidden = false;
});

$("installBtn").onclick = async () => {
    if (!promptEvent) return;

    await promptEvent.prompt();
    await promptEvent.userChoice;

    promptEvent = null;

    $("installBtn").hidden = true;
};


// Uygulamayı başlat
loadProducts();