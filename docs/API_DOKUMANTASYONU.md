# TaskFlow API Dokümantasyonu

- **Temel adres:** `http://localhost:3000`
- **İstek/yanıt formatı:** JSON (`Content-Type: application/json`)
- **Kimlik doğrulama:** Yok (eğitim kapsamı dışında)

Tüm yanıtlar `success` alanı içerir. Hatalarda `message` ve (doğrulama hatalarında) `errors` dizisi döner.

---

## Görev Alanları

| Alan | Tip | Zorunlu (POST/PUT) | Kurallar |
|---|---|---|---|
| `title` | string | ✔ | 3-100 karakter |
| `description` | string | ✔ | boş olamaz, en fazla 1000 karakter |
| `priority` | string | ✔ | `low` \| `medium` \| `high` |
| `assignee` | string | ✔ | en az 2 karakter |
| `status` | string | — | `pending` (varsayılan) \| `in-progress` \| `completed` |
| `project` | string | — | serbest metin |
| `dueDate` | string | — | geçerli tarih, ör. `2026-12-31` |

`id`, `createdAt`, `updatedAt` sunucu tarafından otomatik atanır. Bu listede olmayan alanlar gönderilirse 400 döner.

---

## 1. Görev Ekleme

`POST /tasks`

**Request body**

```json
{
  "title": "Kullanıcı girişi API endpointini yaz",
  "description": "JWT tabanlı kimlik doğrulama için login endpointi geliştirilecek.",
  "priority": "high",
  "assignee": "musa",
  "project": "TaskFlow API",
  "dueDate": "2026-12-20"
}
```

**Response — 201 Created**

```json
{
  "success": true,
  "message": "Görev başarıyla oluşturuldu.",
  "data": {
    "id": 6,
    "title": "Kullanıcı girişi API endpointini yaz",
    "description": "JWT tabanlı kimlik doğrulama için login endpointi geliştirilecek.",
    "status": "pending",
    "priority": "high",
    "assignee": "musa",
    "project": "TaskFlow API",
    "dueDate": "2026-12-20",
    "createdAt": "2026-12-11T03:54:14.120Z",
    "updatedAt": "2026-12-11T03:54:14.120Z"
  }
}
```

**Response — 400 Bad Request** (ör. `{ "title": "ab", "priority": "urgent" }`)

```json
{
  "success": false,
  "message": "Doğrulama hatası: gönderilen veri geçersiz veya eksik.",
  "errors": [
    "title zorunludur ve en az 3 karakterlik bir metin olmalıdır.",
    "description zorunludur ve boş olmayan bir metin olmalıdır.",
    "priority şu değerlerden biri olmalıdır: low, medium, high.",
    "assignee zorunludur ve en az 2 karakterlik bir metin olmalıdır."
  ]
}
```

---

## 2. Görev Listeleme

`GET /tasks`

**Response — 200 OK**

```json
{
  "success": true,
  "count": 5,
  "data": [
    { "id": 1, "title": "Backend proje yapısını kur", "status": "completed", "priority": "high", "assignee": "musa", "...": "..." },
    { "id": 2, "title": "Görev CRUD endpointlerini yaz", "status": "in-progress", "priority": "high", "assignee": "ayse", "...": "..." }
  ]
}
```

**İsteğe bağlı query parametreleri** (birlikte kullanılabilir):

| Parametre | Örnek | Açıklama |
|---|---|---|
| `status` | `?status=completed` | Duruma göre filtre |
| `priority` | `?priority=high` | Önceliğe göre filtre |
| `assignee` | `?assignee=musa` | Çalışana göre filtre (büyük/küçük harf duyarsız) |
| `project` | `?project=TaskFlow API` | Projeye göre filtre |
| `sort` | `?sort=createdAt`, `?sort=-priority` | Sıralama; başına `-` konursa azalan. Alanlar: id, title, status, priority, assignee, dueDate, createdAt, updatedAt |
| `order` | `?sort=dueDate&order=desc` | Alternatif azalan sıralama |
| `page`, `limit` | `?page=1&limit=10` | Sayfalama (limit 1-100) |

Sayfalama kullanıldığında yanıta `pagination` eklenir:

```json
{
  "success": true,
  "count": 3,
  "pagination": { "page": 1, "limit": 3, "total": 6, "totalPages": 2 },
  "data": [ ... ]
}
```

Geçersiz `status`, `priority`, `sort`, `page` veya `limit` değerlerinde 400 döner.

---

## 3. Görev Detayı

`GET /tasks/:id`

**Response — 200 OK**

```json
{
  "success": true,
  "data": { "id": 1, "title": "Backend proje yapısını kur", "description": "Node.js ve Express ile klasör yapısını oluştur.", "status": "completed", "priority": "high", "assignee": "musa", "project": "TaskFlow API", "dueDate": "2026-12-08", "createdAt": "...", "updatedAt": "..." }
}
```

**Response — 404 Not Found**

```json
{ "success": false, "message": "99 numaralı görev bulunamadı." }
```

**Response — 400 Bad Request** (`/tasks/abc`)

```json
{ "success": false, "message": "Geçersiz görev id değeri. id pozitif bir tam sayı olmalıdır." }
```

---

## 4. Görev Güncelleme

### `PUT /tasks/:id` — tam güncelleme

`title`, `description`, `priority`, `assignee` zorunludur; diğer alanlar isteğe bağlıdır.

```json
{
  "title": "Kullanıcı girişi ve kayıt API endpointlerini yaz",
  "description": "Login ve register endpointleri geliştirilecek.",
  "status": "in-progress",
  "priority": "medium",
  "assignee": "ayse",
  "project": "TaskFlow API",
  "dueDate": "2026-12-22"
}
```

### `PATCH /tasks/:id` — kısmi güncelleme

Sadece değişecek alanlar gönderilir:

```json
{ "status": "completed" }
```

**Response — 200 OK**

```json
{
  "success": true,
  "message": "Görev başarıyla güncellendi.",
  "data": { "id": 6, "status": "completed", "updatedAt": "2026-12-11T03:54:14.180Z", "...": "..." }
}
```

Hatalar: 400 (geçersiz veri/id), 404 (görev yok).

---

## 5. Görev Silme

`DELETE /tasks/:id`

**Response — 200 OK** (silinen görev döner)

```json
{
  "success": true,
  "message": "Görev başarıyla silindi.",
  "data": { "id": 6, "title": "Kullanıcı girişi ve kayıt API endpointlerini yaz", "...": "..." }
}
```

Hatalar: 400 (geçersiz id), 404 (görev yok).

---

## 6. Görev Arama (isteğe bağlı)

`GET /tasks/search?keyword=postman`

`title`, `description`, `assignee` ve `project` alanlarında büyük/küçük harf duyarsız arama yapar.

```json
{
  "success": true,
  "keyword": "postman",
  "count": 1,
  "data": [ { "id": 4, "title": "Postman testlerini hazırla", "...": "..." } ]
}
```

`keyword` boşsa 400 döner.

## 7. Kullanıcı Bazlı Listeleme (isteğe bağlı)

`GET /tasks/assignee/musa`

```json
{ "success": true, "assignee": "musa", "count": 2, "data": [ ... ] }
```

---

## 8. Raporlar (isteğe bağlı)

### `GET /reports/completed`

```json
{ "success": true, "data": { "completedCount": 2, "totalTasks": 5, "tasks": [ ... ] } }
```

### `GET /reports/pending`

```json
{ "success": true, "data": { "pendingCount": 2, "totalTasks": 5, "tasks": [ ... ] } }
```

### `GET /reports/summary`

```json
{
  "success": true,
  "data": {
    "totalTasks": 5,
    "byStatus": { "pending": 2, "in-progress": 1, "completed": 2 },
    "byPriority": { "low": 1, "medium": 2, "high": 2 },
    "byAssignee": { "musa": 2, "ayse": 1, "zeynep": 1, "ali": 1 },
    "byProject": { "TaskFlow API": 4, "Mobil Uygulama": 1 },
    "completionRate": "%40",
    "overdueTasks": 0,
    "generatedAt": "2026-12-11T03:55:48.257Z"
  }
}
```

`overdueTasks`: son tarihi geçmiş ve tamamlanmamış görev sayısı.

---

## Genel Hatalar

| Durum | Kod | Örnek mesaj |
|---|---|---|
| Bozuk JSON gövdesi | 400 | `Geçersiz JSON formatı. Lütfen istek gövdesini kontrol edin.` |
| Tanımsız endpoint | 404 | `Endpoint bulunamadı: GET /olmayan-endpoint` |
| Beklenmeyen hata | 500 | `Sunucu hatası oluştu.` |
