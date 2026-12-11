# Test Senaryoları (Postman)

Testler `postman/TaskFlow.postman_collection.json` koleksiyonunda tanımlıdır. Her isteğin **Tests** sekmesinde otomatik kontroller (durum kodu ve yanıt içeriği) bulunur. Koleksiyon sırayla çalıştırılmalıdır, çünkü ilk istekte oluşturulan görevin `id` değeri `{{taskId}}` değişkenine kaydedilip sonraki isteklerde kullanılır.

**Son çalıştırma sonucu:** 21 istek, 39 test, **0 hata** (tam çıktı: `docs/TEST_CIKTISI.txt`).

## 01 — Görev CRUD (Zorunlu)

| # | Senaryo | İstek | Beklenen | Sonuç |
|---|---|---|---|---|
| 1 | Geçerli verilerle görev ekleme | `POST /tasks` | 201, `id` döner, `status` = pending | ✅ |
| 2 | Tüm görevleri listeleme | `GET /tasks` | 200, dizi döner, yeni görev listede | ✅ |
| 3 | Görev detayını görüntüleme | `GET /tasks/{{taskId}}` | 200, doğru görev döner | ✅ |
| 4 | Görevi tamamen güncelleme | `PUT /tasks/{{taskId}}` | 200, status = in-progress, assignee = ayse | ✅ |
| 5 | Görevin durumunu güncelleme | `PATCH /tasks/{{taskId}}` | 200, status = completed | ✅ |
| 6 | Görevi silme | `DELETE /tasks/{{taskId}}` | 200, "silindi" mesajı | ✅ |
| 7 | Silinen görevin artık olmadığını doğrulama | `GET /tasks/{{taskId}}` | 404 | ✅ |

## 02 — Hata Senaryoları

| # | Senaryo | İstek | Beklenen | Sonuç |
|---|---|---|---|---|
| 8 | Eksik/geçersiz veri ile görev ekleme | `POST /tasks` `{ "title": "ab", "priority": "urgent" }` | 400, `errors` listesi | ✅ |
| 9 | Sayı olmayan id | `GET /tasks/abc` | 400 | ✅ |
| 10 | Olmayan görev | `GET /tasks/99999` | 404 | ✅ |
| 11 | Tanımsız endpoint | `GET /olmayan-endpoint` | 404 | ✅ |

## 03 — Filtreleme, Arama, Sayfalama (İsteğe Bağlı)

| # | Senaryo | İstek | Beklenen | Sonuç |
|---|---|---|---|---|
| 12 | Duruma göre filtre | `GET /tasks?status=completed` | 200, hepsi completed | ✅ |
| 13 | Önceliğe göre filtre | `GET /tasks?priority=high` | 200, hepsi high | ✅ |
| 14 | Anahtar kelime ile arama | `GET /tasks/search?keyword=backend` | 200, dizi | ✅ |
| 15 | Çalışana göre listeleme | `GET /tasks/assignee/musa` | 200, hepsi musa | ✅ |
| 16 | Sayfalama | `GET /tasks?page=1&limit=2` | 200, en fazla 2 kayıt, `pagination` var | ✅ |
| 17 | Sıralama | `GET /tasks?sort=createdAt` | 200 | ✅ |

## 04 — Raporlama (İsteğe Bağlı)

| # | Senaryo | İstek | Beklenen | Sonuç |
|---|---|---|---|---|
| 18 | Tamamlanan görev sayısı | `GET /reports/completed` | 200, `completedCount` sayı | ✅ |
| 19 | Bekleyen görev sayısı | `GET /reports/pending` | 200, `pendingCount` sayı | ✅ |
| 20 | Genel özet | `GET /reports/summary` | 200, `totalTasks`, `byStatus`, `byPriority` | ✅ |

## Logger Kontrolü

Testler çalışırken sunucu konsolunda ve `logs/requests.log` dosyasında her istek için bir satır oluştuğu doğrulanmıştır:

```
[2026-12-11T03:53:48.831Z] GET / 200 - 5ms
[2026-12-11T03:53:48.874Z] POST /tasks 201 - 1ms
[2026-12-11T03:53:48.891Z] GET /tasks 200 - 1ms
[2026-12-11T03:53:48.913Z] GET /tasks/6 200 - 1ms
[2026-12-11T03:53:48.929Z] PUT /tasks/6 200 - 1ms
```

## Testleri Tekrar Çalıştırma

- **Postman:** Koleksiyonu içe aktarın → koleksiyona sağ tıklayın → **Run collection** → **Run TaskFlow API**.
- **Komut satırı:** Sunucu açıkken `npm run test:postman`.
