// Görev (task) modülünün route tanımları
const express = require('express');
const taskController = require('../controllers/taskController');
const { validateCreateTask, validateUpdateTask } = require('../middlewares/validateTask');

const router = express.Router();

// İsteğe bağlı: arama ve kullanıcı bazlı listeleme
// (":id" route'undan ÖNCE tanımlanmalı, aksi halde "search" bir id gibi algılanır)
router.get('/search', taskController.searchTasks);
router.get('/assignee/:name', taskController.getTasksByAssignee);

// Zorunlu CRUD endpoint'leri
router.post('/', validateCreateTask, taskController.createTask);   // Görev ekleme
router.get('/', taskController.getAllTasks);                        // Görev listeleme
router.get('/:id', taskController.getTaskById);                     // Görev detayı
router.put('/:id', validateUpdateTask, taskController.updateTask);  // Görev güncelleme
router.patch('/:id', validateUpdateTask, taskController.updateTask);// Kısmi güncelleme
router.delete('/:id', taskController.deleteTask);                   // Görev silme

module.exports = router;
