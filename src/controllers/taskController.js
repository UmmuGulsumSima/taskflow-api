// Görev modülü controller'ı: HTTP isteğini alır, servisi çağırır, yanıtı döner
const taskService = require('../services/taskService');
const AppError = require('../utils/AppError');
const { STATUSES, PRIORITIES } = require('../utils/constants');

const SORTABLE_FIELDS = ['id', 'title', 'status', 'priority', 'assignee', 'dueDate', 'createdAt', 'updatedAt'];
const PRIORITY_ORDER = { low: 1, medium: 2, high: 3 };

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError('Geçersiz görev id değeri. id pozitif bir tam sayı olmalıdır.', 400);
  }
  return id;
}

const normalize = (s) => String(s ?? '').toLocaleLowerCase('tr-TR');

// İsteğe bağlı: filtreleme, sıralama ve sayfalama
function applyQuery(tasks, query) {
  let result = [...tasks];
  const { status, priority, assignee, project, sort, order } = query;

  if (status) {
    if (!STATUSES.includes(status)) {
      throw new AppError(`status şu değerlerden biri olmalıdır: ${STATUSES.join(', ')}`, 400);
    }
    result = result.filter((t) => t.status === status);
  }
  if (priority) {
    if (!PRIORITIES.includes(priority)) {
      throw new AppError(`priority şu değerlerden biri olmalıdır: ${PRIORITIES.join(', ')}`, 400);
    }
    result = result.filter((t) => t.priority === priority);
  }
  if (assignee) result = result.filter((t) => normalize(t.assignee) === normalize(assignee));
  if (project) result = result.filter((t) => normalize(t.project) === normalize(project));

  // Sıralama: ?sort=createdAt  (azalan için ?sort=-createdAt veya &order=desc)
  if (sort) {
    const desc = sort.startsWith('-') || order === 'desc';
    const field = sort.replace(/^-/, '');
    if (!SORTABLE_FIELDS.includes(field)) {
      throw new AppError(`sort şu alanlardan biri olmalıdır: ${SORTABLE_FIELDS.join(', ')}`, 400);
    }
    result.sort((a, b) => {
      let x = a[field];
      let y = b[field];
      if (field === 'priority') { x = PRIORITY_ORDER[x]; y = PRIORITY_ORDER[y]; }
      if (x === y) return 0;
      if (x === null || x === undefined) return 1;
      if (y === null || y === undefined) return -1;
      const cmp = x > y ? 1 : -1;
      return desc ? -cmp : cmp;
    });
  }

  const total = result.length;

  // Sayfalama: ?page=1&limit=10
  if (query.page !== undefined || query.limit !== undefined) {
    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 10);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new AppError('page pozitif bir tam sayı, limit 1-100 arasında bir tam sayı olmalıdır.', 400);
    }
    const start = (page - 1) * limit;
    return {
      data: result.slice(start, start + limit),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    };
  }

  return { data: result };
}

// POST /tasks - Görev ekleme
const createTask = (req, res) => {
  const task = taskService.create(req.body);
  res.status(201).json({ success: true, message: 'Görev başarıyla oluşturuldu.', data: task });
};

// GET /tasks - Görev listeleme
const getAllTasks = (req, res) => {
  const { data, pagination } = applyQuery(taskService.getAll(), req.query);
  res.json({ success: true, count: data.length, ...(pagination ? { pagination } : {}), data });
};

// GET /tasks/:id - Görev detayı
const getTaskById = (req, res) => {
  const id = parseId(req.params.id);
  const task = taskService.getById(id);
  if (!task) throw new AppError(`${id} numaralı görev bulunamadı.`, 404);
  res.json({ success: true, data: task });
};

// PUT/PATCH /tasks/:id - Görev güncelleme
const updateTask = (req, res) => {
  const id = parseId(req.params.id);
  const task = taskService.update(id, req.body);
  if (!task) throw new AppError(`${id} numaralı görev bulunamadı.`, 404);
  res.json({ success: true, message: 'Görev başarıyla güncellendi.', data: task });
};

// DELETE /tasks/:id - Görev silme
const deleteTask = (req, res) => {
  const id = parseId(req.params.id);
  const task = taskService.remove(id);
  if (!task) throw new AppError(`${id} numaralı görev bulunamadı.`, 404);
  res.json({ success: true, message: 'Görev başarıyla silindi.', data: task });
};

// GET /tasks/search?keyword=backend - Görev arama (isteğe bağlı)
const searchTasks = (req, res) => {
  const keyword = normalize(req.query.keyword).trim();
  if (!keyword) throw new AppError('Arama için keyword parametresi zorunludur.', 400);
  const found = taskService.getAll().filter((t) =>
    [t.title, t.description, t.assignee, t.project].some((f) => normalize(f).includes(keyword))
  );
  res.json({ success: true, keyword: req.query.keyword, count: found.length, data: found });
};

// GET /tasks/assignee/:name - Kullanıcı bazlı listeleme (isteğe bağlı)
const getTasksByAssignee = (req, res) => {
  const name = normalize(req.params.name);
  const found = taskService.getAll().filter((t) => normalize(t.assignee) === name);
  res.json({ success: true, assignee: req.params.name, count: found.length, data: found });
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  searchTasks,
  getTasksByAssignee
};
