// Raporlama servisleri (isteğe bağlı bölüm)
const taskService = require('../services/taskService');
const { STATUSES, PRIORITIES } = require('../utils/constants');

const countBy = (tasks, field, keys) => {
  const result = Object.fromEntries((keys || []).map((k) => [k, 0]));
  tasks.forEach((t) => {
    const key = t[field] ?? 'belirtilmemiş';
    result[key] = (result[key] || 0) + 1;
  });
  return result;
};

// GET /reports/completed - Tamamlanan görev sayısı
const getCompletedReport = (req, res) => {
  const tasks = taskService.getAll();
  const completed = tasks.filter((t) => t.status === 'completed');
  res.json({ success: true, data: { completedCount: completed.length, totalTasks: tasks.length, tasks: completed } });
};

// GET /reports/pending - Bekleyen görev sayısı
const getPendingReport = (req, res) => {
  const tasks = taskService.getAll();
  const pending = tasks.filter((t) => t.status === 'pending');
  res.json({ success: true, data: { pendingCount: pending.length, totalTasks: tasks.length, tasks: pending } });
};

// GET /reports/summary - Genel sistem özeti
const getSummaryReport = (req, res) => {
  const tasks = taskService.getAll();
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const today = new Date().toISOString().slice(0, 10);
  const overdue = tasks.filter((t) => t.dueDate && t.dueDate.slice(0, 10) < today && t.status !== 'completed').length;

  res.json({
    success: true,
    data: {
      totalTasks: total,
      byStatus: countBy(tasks, 'status', STATUSES),
      byPriority: countBy(tasks, 'priority', PRIORITIES),
      byAssignee: countBy(tasks, 'assignee'),
      byProject: countBy(tasks, 'project'),
      completionRate: total ? `%${Math.round((completed / total) * 100)}` : '%0',
      overdueTasks: overdue,
      generatedAt: new Date().toISOString()
    }
  });
};

module.exports = { getCompletedReport, getPendingReport, getSummaryReport };
