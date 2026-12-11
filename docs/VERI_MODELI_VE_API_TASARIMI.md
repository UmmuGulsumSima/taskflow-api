# Veri Modeli ve API Tasarımı (Aşama 1 Çıktıları)

## 1. İhtiyaç Analizi

| İhtiyaç | Karşılayan özellik |
|---|---|
| Görev oluşturma | `POST /tasks` |
| Görevi çalışana atama | `assignee` alanı (oluştururken veya güncellerken) |
| Durum takibi | `status` alanı: `pending` → `in-progress` → `completed` |
| Öncelik yönetimi | `priority` alanı: `low`, `medium`, `high` |
| Projeye göre gruplama | `project` alanı |
| Filtreleme (isteğe bağlı) | Query parametreleri, arama ve kullanıcı bazlı listeleme |
| Raporlama (isteğe bağlı) | `/reports/*` endpoint'leri |

## 2. Veri Modeli — Task

| Alan | Tip | Zorunlu | Açıklama |
|---|---|---|---|
| `id` | number | otomatik | Benzersiz, artan tam sayı |
| `title` | string | evet | Görev başlığı (3-100 karakter) |
| `description` | string | evet | Görev açıklaması (en fazla 1000 karakter) |
| `status` | string | hayır | `pending` (varsayılan), `in-progress`, `completed` |
| `priority` | string | evet | `low`, `medium`, `high` |
| `assignee` | string | evet | Görevin atandığı çalışan (en az 2 karakter) |
| `project` | string \| null | hayır | Görevin ait olduğu proje |
| `dueDate` | string \| null | hayır | Son tarih (ISO formatı, ör. `2026-12-31`) |
| `createdAt` | string | otomatik | Oluşturulma zamanı (ISO 8601) |
| `updatedAt` | string | otomatik | Son güncelleme zamanı (ISO 8601) |

Örnek kayıt:

```json
{
  "id": 1,
  "title": "Backend proje yapısını kur",
  "description": "Node.js ve Express ile klasör yapısını oluştur.",
  "status": "completed",
  "priority": "high",
  "assignee": "musa",
  "project": "TaskFlow API",
  "dueDate": "2026-12-08",
  "createdAt": "2026-12-11T03:53:19.258Z",
  "updatedAt": "2026-12-11T03:53:19.258Z"
}
```

Veriler `src/data/tasks.json` dosyasında bir dizi (array) olarak saklanır.

**Tasarım kararı:** Çalışan ve proje bilgisi ayrı tablolar yerine görev üzerinde metin alanı olarak tutulmuştur. 5 günlük eğitim kapsamı görev modülüne odaklandığı için bu yapı yeterlidir; ileride `users` ve `projects` kaynakları eklenip `assigneeId` / `projectId` ile ilişkilendirilebilir.

## 3. API Mimarisi

```
İstek ──► express.json() ──► Logger ──► Router ──► [Validation] ──► Controller ──► Service ──► tasks.json
                                                                        │
Yanıt ◄───────────────────────────────── JSON ◄─────────────────────────┘
                     (hata olursa) ──► notFound (404) / errorHandler (400/404/500)
```

| Katman | Dosya | Sorumluluk |
|---|---|---|
| Giriş | `server.js` | Portu dinler |
| Uygulama | `src/app.js` | Middleware sırası ve router bağlantısı |
| Routing | `src/routes/*` | URL ve HTTP method'u ilgili controller'a yönlendirir |
| Middleware | `src/middlewares/*` | Loglama, doğrulama, 404 ve hata yönetimi |
| Controller | `src/controllers/*` | İsteği işler, durum kodunu ve yanıtı belirler |
| Service | `src/services/taskService.js` | JSON dosyasında okuma/yazma (CRUD) |

## 4. Endpoint Listesi

| # | Method | Endpoint | Açıklama | Başarılı | Hata |
|---|---|---|---|---|---|
| 1 | GET | `/` | API bilgisi | 200 | — |
| 2 | POST | `/tasks` | Görev ekle | 201 | 400 |
| 3 | GET | `/tasks` | Görevleri listele (filtre/sayfalama destekli) | 200 | 400 |
| 4 | GET | `/tasks/:id` | Görev detayı | 200 | 400, 404 |
| 5 | PUT | `/tasks/:id` | Görevi tamamen güncelle | 200 | 400, 404 |
| 6 | PATCH | `/tasks/:id` | Görevi kısmen güncelle | 200 | 400, 404 |
| 7 | DELETE | `/tasks/:id` | Görev sil | 200 | 400, 404 |
| 8 | GET | `/tasks/search?keyword=` | Görev ara | 200 | 400 |
| 9 | GET | `/tasks/assignee/:name` | Çalışanın görevleri | 200 | — |
| 10 | GET | `/reports/completed` | Tamamlanan görev sayısı | 200 | — |
| 11 | GET | `/reports/pending` | Bekleyen görev sayısı | 200 | — |
| 12 | GET | `/reports/summary` | Genel sistem özeti | 200 | — |

## 5. Yanıt Formatı

Başarılı:

```json
{ "success": true, "message": "...", "data": { } }
```

Hatalı:

```json
{ "success": false, "message": "Hata açıklaması", "errors": ["..."] }
```

| Kod | Anlamı |
|---|---|
| 200 OK | İstek başarılı |
| 201 Created | Görev oluşturuldu |
| 400 Bad Request | Geçersiz/eksik veri, geçersiz id veya bozuk JSON |
| 404 Not Found | Görev veya endpoint bulunamadı |
| 500 Internal Server Error | Beklenmeyen sunucu hatası |
