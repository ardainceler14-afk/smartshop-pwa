const URL = "https://dummyjson.com/recipes";

let recipes = [];
let installEvent = null;

const $ = id => document.getElementById(id);


// Tarifleri API'den çekme
async function load() {
    $("recipeMessage").textContent = "Tarifler yükleniyor...";

    try {
        let response = await fetch(URL);

        if (!response.ok) {
            throw new Error("API hatası");
        }

        let data = await response.json();

        recipes = data.recipes;

        localStorage.setItem(
            "smartshop-recipes",
            JSON.stringify(recipes)
        );

        draw();

        $("recipeMessage").textContent =
            recipes.length + " tarif listelendi.";

    } catch (error) {

        let saved = localStorage.getItem("smartshop-recipes");

        if (saved) {
            recipes = JSON.parse(saved);

            draw();

            $("recipeMessage").textContent =
                "Çevrim dışı: kayıtlı tarifler gösteriliyor.";

        } else {
            $("recipeMessage").textContent =
                "Tarifler yüklenemedi.";
        }
    }
}


// Tarifleri ekrana yazdırma
function draw() {
    let query = $("recipeSearch").value.toLowerCase();

    let filtered = recipes.filter(recipe =>
        recipe.name.toLowerCase().includes(query)
    );

    $("recipeList").innerHTML = "";

    filtered.forEach(recipe => {

        let card = document.createElement("article");
        card.className = "card";

        let image = document.createElement("img");
        image.src = recipe.image;
        image.alt = recipe.name;

        let title = document.createElement("h3");
        title.textContent = recipe.name;

        let time = document.createElement("p");
        time.textContent =
            "Hazırlama süresi: " + recipe.prepTimeMinutes + " dk";

        let button = document.createElement("button");
        button.textContent = "Tarifi İncele";

        button.onclick = () => detail(recipe.id);

        card.append(image, title, time, button);

        $("recipeList").append(card);
    });

    if (filtered.length === 0) {
        $("recipeList").textContent = "Tarif bulunamadı.";
    }
}


// Tarif detaylarını gösterme
function detail(id) {
    let recipe = recipes.find(item => item.id === id);

    let box = $("recipeDetailContent");

    box.innerHTML = "";
    box.className = "detail";

    let image = document.createElement("img");
    image.src = recipe.image;

    let title = document.createElement("h2");
    title.textContent = recipe.name;

    let time = document.createElement("p");
    time.textContent =
        "Hazırlama süresi: " + recipe.prepTimeMinutes + " dakika";

    let ingredientsTitle = document.createElement("h3");
    ingredientsTitle.textContent = "Malzemeler";

    let ingredients = document.createElement("ul");

    recipe.ingredients.forEach(item => {
        let li = document.createElement("li");
        li.textContent = item;
        ingredients.append(li);
    });

    let instructionsTitle = document.createElement("h3");
    instructionsTitle.textContent = "Hazırlanışı";

    let instructions = document.createElement("ol");

    recipe.instructions.forEach(item => {
        let li = document.createElement("li");
        li.textContent = item;
        instructions.append(li);
    });

    box.append(
        image,
        title,
        time,
        ingredientsTitle,
        ingredients,
        instructionsTitle,
        instructions
    );

    $("recipeList").hidden = true;
    $("recipeDetail").hidden = false;

    document.querySelector(".toolbar").hidden = true;
}


// Tarif listesine dönme
$("recipeBack").onclick = () => {
    $("recipeDetail").hidden = true;
    $("recipeList").hidden = false;

    document.querySelector(".toolbar").hidden = false;
};


// Arama
$("recipeSearch").oninput = draw;


// Yenileme
$("recipeRefresh").onclick = load;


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

    installEvent = event;

    $("installBtn").hidden = false;
});

$("installBtn").onclick = async () => {
    if (!installEvent) return;

    await installEvent.prompt();
    await installEvent.userChoice;

    installEvent = null;

    $("installBtn").hidden = true;
};


// Uygulamayı başlat
load();