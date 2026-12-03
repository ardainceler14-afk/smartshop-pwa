# SmartShop – Ürün Kataloğu PWA

Laboratuvar föyündeki HTML, CSS ve vanilla JavaScript tabanlı SmartShop uygulaması.

## Özellikler
- DummyJSON API üzerinden ilk 20 ürünü çekme
- Ürünleri kartlar halinde listeleme
- Ürün adına göre arama
- Ürün detay ekranı
- Çevrim içi / çevrim dışı durum göstergesi
- Web App Manifest ve yükleme düğmesi
- Service Worker, Cache Storage, Network First ve Cache First stratejileri
- Mobil uyumlu responsive tasarım

## Klasör yapısı
```text
smartshop-pwa/
├── index.html
├── manifest.json
├── sw.js
├── css/style.css
├── js/app.js
└── icons/
    ├── icon-192.png
    └── icon-512.png
```

## Çalıştırma
1. Klasörü VS Code ile açın.
2. VS Code Live Server eklentisini kurun.
3. `index.html` dosyasına sağ tıklayıp **Open with Live Server** seçin.
4. İlk açılışta internet bağlantısı açık olsun; ürünlerin API'den alınması ve önbelleğe kaydedilmesi gerekir.

> Service Worker, güvenlik nedeniyle localhost veya HTTPS üzerinde çalışır. `file://` ile açmayın.

## Çevrim dışı test
1. Uygulamayı internet açıkken en az bir kez açın.
2. Ürünlerin yüklendiğini kontrol edin.
3. Chrome DevTools → Application → Service Workers bölümünde Service Worker'ın etkin olduğunu doğrulayın.
4. DevTools → Network bölümünden Offline seçeneğini etkinleştirin ve sayfayı yenileyin.
5. Daha önce önbelleğe alınmış uygulama dosyaları ve API ürün yanıtı kullanılabilir. Ürün görselleri daha önce yüklenmiş/önbelleğe alınmış olmalıdır.

## GitHub Pages
Repository içeriğini `main` dalının kök dizinine yükleyin. GitHub → Settings → Pages → Deploy from a branch → `main` ve `/ (root)` seçin. Yayınlanan HTTPS adresinden PWA'yı test edin.

## Not
PWA kurulumu tarayıcı ve cihaz desteğine bağlıdır. `Uygulamayı Yükle` düğmesi yalnızca tarayıcı `beforeinstallprompt` olayını sağladığında görünür. Diğer tarayıcılarda menüdeki “Uygulamayı yükle / Ana ekrana ekle” seçeneği kullanılabilir.
