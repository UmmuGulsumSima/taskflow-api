# Postman Test Ekran Görüntüleri

Bu klasöre Postman'de alınan test ekran görüntüleri eklenir.

| Dosya adı | İçerik |
|---|---|
| `01-gorev-ekleme.png` | `POST /tasks` → 201 Created |
| `02-gorev-listeleme.png` | `GET /tasks` → 200 OK |
| `03-gorev-detayi.png` | `GET /tasks/:id` → 200 OK |
| `04-gorev-guncelleme.png` | `PUT /tasks/:id` → 200 OK |
| `05-gorev-silme.png` | `DELETE /tasks/:id` → 200 OK |
| `06-collection-runner.png` | Koleksiyonun tamamının çalıştırılma sonucu |

## Ekran görüntüsü alma adımları

1. `npm start` ile sunucuyu başlatın.
2. Postman'de **Import** ile `postman/TaskFlow.postman_collection.json` dosyasını içe aktarın.
3. "01 - Görev CRUD (Zorunlu)" klasöründeki 1-6 numaralı istekleri sırayla **Send** ile gönderin.
4. Her istekten sonra URL, Body ve alttaki yanıt (durum kodu + JSON) görünecek şekilde ekran görüntüsü alın (Windows: `Win + Shift + S`, macOS: `Cmd + Shift + 4`).
5. Koleksiyona sağ tıklayıp **Run collection** ile tüm testleri çalıştırın ve sonuç ekranının görüntüsünü alın.
6. Görüntüleri yukarıdaki isimlerle bu klasöre kaydedin.
