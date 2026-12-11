# TaskFlow API

**Görev ve Proje Yönetim Sistemi REST API** — Node.js ile Backend Programlama Bitirme Projesi

TaskFlow; bir yazılım şirketinin ekip içindeki görevleri oluşturmasını, çalışanlara atamasını, durumlarını takip etmesini ve önceliklendirmesini sağlayan bir REST API'dir. Node.js ve Express.js ile geliştirilmiştir, veriler JSON dosyasında saklanır.

| Doküman | Açıklama |
|---|---|
| [Proje Tanıtım Dokümanı](docs/PROJE_TANITIM_DOKUMANI.md) ([PDF](docs/PROJE_TANITIM_DOKUMANI.pdf)) | Amaç, senaryo, sistem özeti |
| [Veri Modeli ve API Tasarımı](docs/VERI_MODELI_VE_API_TASARIMI.md) | Aşama 1 çıktıları: veri yapıları, mimari, endpoint listesi |
| [API Dokümantasyonu](docs/API_DOKUMANTASYONU.md) | Her endpoint için request/response örnekleri |
| [Test Senaryoları](docs/TEST_SENARYOLARI.md) | Postman test senaryoları ve sonuçları |
| [Test Ekran Görüntüleri](screenshots/) | Postman CRUD test ekran görüntüleri |
| [Test Çıktısı](docs/TEST_CIKTISI.txt) | Koleksiyonun komut satırından çalıştırılma çıktısı |
| [Postman Koleksiyonu](postman/) | Postman'e içe aktarılabilir koleksiyon |

---

## Kurulum Notu

### 1. Gereksinimler

- [Node.js](https://nodejs.org/) **18 veya üzeri** (npm ile birlikte gelir)
- [Postman](https://www.postman.com/downloads/) (API'yi test etmek için)
- Git (projeyi indirmek için)

Kurulu olup olmadığını kontrol etmek için:

```bash
node -v
npm -v
```

### 2. Projeyi indirme

```bash
git clone https://github.com/UmmuGulsumSima/taskflow-api.git
cd taskflow-api
```

> Git kullanmıyorsanız GitHub sayfasındaki **Code → Download ZIP** ile indirip klasörü açabilirsiniz.

### 3. Bağımlılıkları kurma

```bash
npm install
```

Bu komut `package.json` içindeki bağımlılıkları (`express`, geliştirme için `nodemon` ve `newman`) `node_modules` klasörüne kurar.

### 4. (İsteğe bağlı) Örnek verileri yükleme

```bash
npm run seed
```

`src/data/tasks.json` dosyasına 5 örnek görev yazar. Proje zaten örnek verilerle gelir; bu komut verileri başlangıç haline döndürmek için kullanılır.

### 5. Sunucuyu çalıştırma

```bash
npm start
```

Geliştirme sırasında, dosya değiştikçe sunucunun otomatik yeniden başlaması için:

```bash
npm run dev
```

Konsolda şu mesajı görmelisiniz:

```
TaskFlow API çalışıyor: http://localhost:3000
```

Farklı bir port kullanmak için: `PORT=4000 npm start` (Windows PowerShell: `$env:PORT=4000; npm start`).

### 6. Çalıştığını kontrol etme

Tarayıcıda veya Postman'de `GET http://localhost:3000/` adresine gidin. Şu yanıt dönmelidir:

```json
{ "success": true, "message": "TaskFlow - Görev ve Proje Yönetim Sistemi API", "version": "1.0.0", ... }
```

### 7. Postman ile test etme

1. Postman'i açın, **Import** butonuna tıklayın.
2. `postman/TaskFlow.postman_collection.json` dosyasını seçin (isteğe bağlı olarak `postman/TaskFlow.postman_environment.json` dosyasını da içe aktarın).
3. Sunucu çalışırken koleksiyondaki istekleri sırayla gönderin veya koleksiyona sağ tıklayıp **Run collection** ile hepsini çalıştırın.
4. Her isteğin altındaki **Test Results** sekmesinde testlerin geçtiğini görebilirsiniz.

Aynı koleksiyonu komut satırından da çalıştırabilirsiniz (sunucu açıkken, ikinci bir terminalde):

```bash
npm run test:postman
```

---

## Endpoint Özeti

Temel adres: `http://localhost:3000`

### Zorunlu — Görev CRUD

| Method | Endpoint | Açıklama |
|---|---|---|
| POST | `/tasks` | Yeni görev ekleme |
| GET | `/tasks` | Tüm görevleri listeleme |
| GET | `/tasks/:id` | Görev detayı |
| PUT | `/tasks/:id` | Görevi tamamen güncelleme |
| PATCH | `/tasks/:id` | Görevi kısmen güncelleme (ör. sadece durum) |
| DELETE | `/tasks/:id` | Görev silme |

### İsteğe Bağlı — Gelişmiş Özellikler ve Raporlar

| Method | Endpoint | Açıklama |
|---|---|---|
| GET | `/tasks?status=completed` | Duruma göre filtreleme |
| GET | `/tasks?priority=high` | Önceliğe göre filtreleme |
| GET | `/tasks/search?keyword=backend` | Görev arama |
| GET | `/tasks/assignee/musa` | Kullanıcı bazlı listeleme |
| GET | `/tasks?page=1&limit=10` | Sayfalama |
| GET | `/tasks?sort=createdAt` | Sıralama (azalan için `sort=-createdAt`) |
| GET | `/reports/completed` | Tamamlanan görev sayısı |
| GET | `/reports/pending` | Bekleyen görev sayısı |
| GET | `/reports/summary` | Genel sistem özeti |

Detaylar için: [API Dokümantasyonu](docs/API_DOKUMANTASYONU.md)

### Örnek istek

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Login endpointini yaz","description":"JWT ile giriş","priority":"high","assignee":"musa"}'
```

---

## Logger Middleware

`src/middlewares/logger.js`, gelen **her isteği** method, endpoint ve zaman damgası (ayrıca durum kodu ve süre) ile hem **konsola** hem de **`logs/requests.log`** dosyasına yazar:

```
[2026-12-11T03:53:48.874Z] POST /tasks 201 - 1ms
[2026-12-11T03:53:48.891Z] GET /tasks 200 - 1ms
```

---

## Klasör Yapısı

```
taskflow-api/
├── server.js                  # Sunucuyu başlatır (port dinleme)
├── package.json
├── src/
│   ├── app.js                 # Express uygulaması ve middleware sırası
│   ├── routes/
│   │   ├── index.js           # Ana router
│   │   ├── taskRoutes.js      # /tasks endpoint'leri
│   │   └── reportRoutes.js    # /reports endpoint'leri
│   ├── controllers/
│   │   ├── taskController.js  # Görev işlemleri (CRUD, filtre, arama)
│   │   └── reportController.js
│   ├── services/
│   │   └── taskService.js     # JSON dosyası üzerinde veri işlemleri
│   ├── middlewares/
│   │   ├── logger.js          # Temel middleware (zorunlu)
│   │   ├── validateTask.js    # Validation middleware (isteğe bağlı)
│   │   ├── notFound.js        # 404 yanıtı
│   │   └── errorHandler.js    # Merkezi hata yönetimi
│   ├── utils/                 # Sabitler, hata sınıfı, seed scripti
│   └── data/tasks.json        # Veri dosyası
├── logs/                      # requests.log burada oluşur
├── postman/                   # Postman koleksiyonu ve environment
├── docs/                      # Proje dokümanları
└── screenshots/               # Test ekran görüntüleri
```

## Kullanılan Teknolojiler

- **Node.js** — çalışma ortamı
- **Express.js 5** — sunucu, routing ve middleware
- **JSON dosyası (fs modülü)** — veri saklama
- **Postman / Newman** — API testleri
- **Nodemon** — geliştirme sırasında otomatik yeniden başlatma
