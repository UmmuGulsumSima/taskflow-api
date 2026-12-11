---
title: "TaskFlow — Proje Tanıtım Dokümanı"
subtitle: "Görev ve Proje Yönetim Sistemi API · Node.js ile Backend Programlama Bitirme Projesi"
---

# 1. Projenin Amacı

TaskFlow, bir yazılım ekibinin görevlerini tek bir merkezden yönetebilmesi için geliştirilmiş bir **REST API**'dir. Projenin amacı, Node.js eğitimi boyunca öğrenilen konuları (Node.js çalışma ortamı, Express.js ile sunucu geliştirme, routing, middleware, CRUD operasyonları ve JSON veri yönetimi) gerçek hayatta kullanılabilecek bir sistem üzerinde uygulamaktır.

# 2. Senaryo

Bir yazılım şirketi; ekip içindeki görevleri, projeleri ve çalışanların sorumluluklarını takip etmek istemektedir. Şu anda görevler mesajlaşma uygulamaları ve tablolar üzerinden dağınık şekilde takip edilmekte, kimin hangi işten sorumlu olduğu ve işlerin hangi aşamada olduğu net olarak görülememektedir.

TaskFlow bu sorunu çözmek için şunları sağlar:

- Proje yöneticisi yeni bir **görev oluşturur** (başlık, açıklama, öncelik, son tarih, ilgili proje).
- Görev bir **çalışana atanır** (`assignee`).
- Çalışan işe başladığında görevin durumunu `pending` → `in-progress`, bitirdiğinde `completed` olarak **günceller**.
- Görevler **öncelik** seviyesine göre (`low`, `medium`, `high`) önceliklendirilir.
- İptal edilen veya yanlış açılan görevler sistemden **silinir**.
- Yönetici, görevleri duruma, önceliğe veya çalışana göre **filtreleyip** genel durumu **raporlar** üzerinden izler.

Sistemin tüm işlevleri bir arayüz yerine HTTP istekleriyle kullanılır; bu sayede ileride web veya mobil bir uygulama bu API'ye kolayca bağlanabilir.

# 3. Sistem Özeti

| Bileşen | Açıklama |
|---|---|
| Çalışma ortamı | Node.js (18+) |
| Web çatısı | Express.js 5 |
| Mimari | Katmanlı yapı: Route → Middleware → Controller → Service → Veri |
| Veri saklama | `src/data/tasks.json` dosyası (fs modülü ile okuma/yazma) |
| Veri formatı | JSON (istek ve yanıtlar) |
| Test | Postman koleksiyonu (21 istek, 39 otomatik test) |

**Görev (Task) veri modeli:** `id`, `title`, `description`, `status` (pending / in-progress / completed), `priority` (low / medium / high), `assignee`, `project`, `dueDate`, `createdAt`, `updatedAt`.

# 4. Temel Özellikler (Zorunlu Kapsam)

| # | Özellik | Endpoint |
|---|---|---|
| 1 | Görev ekleme | `POST /tasks` |
| 2 | Görev listeleme | `GET /tasks` |
| 3 | Görev detayı | `GET /tasks/:id` |
| 4 | Görev güncelleme | `PUT /tasks/:id`, `PATCH /tasks/:id` |
| 5 | Görev silme | `DELETE /tasks/:id` |

**Logger Middleware:** Her istek; method, endpoint ve zaman damgası (ayrıca durum kodu ve yanıt süresi) ile hem konsola hem `logs/requests.log` dosyasına kaydedilir. Örnek: `[2026-12-11T03:53:48.874Z] POST /tasks 201 - 1ms`

**Routing yapısı:** Ana router (`routes/index.js`) modül router'larını `/tasks` ve `/reports` altında toplar. Tanımsız endpoint'ler 404, hatalı istekler anlaşılır Türkçe mesajlarla 400 döner.

# 5. Ek Özellikler (İsteğe Bağlı Bölüm)

- **Filtreleme, arama, sayfalama, sıralama:** `?status=`, `?priority=`, `/tasks/search?keyword=`, `/tasks/assignee/:name`, `?page=&limit=`, `?sort=`
- **Validation middleware:** `title`, `description`, `priority`, `assignee` alanları doğrulanır; hatalı veride `400 Bad Request` ve hata listesi döner.
- **Raporlama:** `/reports/completed`, `/reports/pending`, `/reports/summary` (durum, öncelik, çalışan ve proje bazında dağılım, tamamlanma oranı, geciken görevler).
- **Kapsamlı dokümantasyon:** API dokümantasyonu ve yazılı test senaryoları.

# 6. Test ve Teslim

Tüm CRUD endpoint'leri Postman koleksiyonu ile test edilmiştir. Koleksiyondaki 21 isteğin tamamı ve 39 otomatik test başarıyla geçmiştir. Test çıktısı `docs/TEST_CIKTISI.txt` dosyasında, Postman ekran görüntüleri `screenshots/` klasöründe, kurulum adımları `README.md` dosyasındadır.
