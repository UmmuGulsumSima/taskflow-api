// Ana router: modül router'larını tek noktada toplar
const express = require('express');
const taskRoutes = require('./taskRoutes');
const reportRoutes = require('./reportRoutes');

const router = express.Router();

// Sağlık / bilgi endpoint'i
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'TaskFlow - Görev ve Proje Yönetim Sistemi API',
    version: '1.0.0',
    endpoints: {
      tasks: '/tasks',
      reports: '/reports'
    }
  });
});

router.use('/tasks', taskRoutes);
router.use('/reports', reportRoutes);

module.exports = router;
