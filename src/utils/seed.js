// Örnek verileri yükler: npm run seed
const { writeTasks } = require('../services/taskService');

const now = new Date().toISOString();
const sample = [
  { id: 1, title: 'Backend proje yapısını kur', description: 'Node.js ve Express ile klasör yapısını oluştur.', status: 'completed', priority: 'high', assignee: 'musa', project: 'TaskFlow API', dueDate: '2026-12-08', createdAt: now, updatedAt: now },
  { id: 2, title: 'Görev CRUD endpointlerini yaz', description: 'Ekleme, listeleme, detay, güncelleme ve silme işlemleri.', status: 'in-progress', priority: 'high', assignee: 'ayse', project: 'TaskFlow API', dueDate: '2026-12-12', createdAt: now, updatedAt: now },
  { id: 3, title: 'Logger middleware ekle', description: 'Tüm istekleri konsola ve log dosyasına kaydet.', status: 'completed', priority: 'medium', assignee: 'musa', project: 'TaskFlow API', dueDate: '2026-12-10', createdAt: now, updatedAt: now },
  { id: 4, title: 'Postman testlerini hazırla', description: 'Tüm CRUD uçları için Postman koleksiyonu oluştur.', status: 'pending', priority: 'medium', assignee: 'zeynep', project: 'TaskFlow API', dueDate: '2026-12-14', createdAt: now, updatedAt: now },
  { id: 5, title: 'Mobil giriş ekranı tasarımı', description: 'Mobil uygulama için giriş ekranı arayüzünü tasarla.', status: 'pending', priority: 'low', assignee: 'ali', project: 'Mobil Uygulama', dueDate: '2026-12-20', createdAt: now, updatedAt: now }
];

writeTasks(sample);
console.log(`${sample.length} örnek görev yüklendi.`);
