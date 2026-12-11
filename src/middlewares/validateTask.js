// İsteğe Bağlı - Validation Middleware
// title, description, priority, assignee (ve status, dueDate) alanlarını doğrular.
// Hatalı veya eksik veri gelirse 400 Bad Request ve açıklayıcı mesaj döner.
const { STATUSES, PRIORITIES } = require('../utils/constants');

const ALLOWED_FIELDS = ['title', 'description', 'status', 'priority', 'assignee', 'project', 'dueDate'];

function checkFields(body, { requireAll }) {
  const errors = [];

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return ['İstek gövdesi (body) JSON nesnesi olmalıdır.'];
  }

  const unknown = Object.keys(body).filter((k) => !ALLOWED_FIELDS.includes(k));
  if (unknown.length) {
    errors.push(`Bilinmeyen alan(lar): ${unknown.join(', ')}`);
  }

  // title
  if (requireAll || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length < 3) {
      errors.push('title zorunludur ve en az 3 karakterlik bir metin olmalıdır.');
    } else if (body.title.trim().length > 100) {
      errors.push('title en fazla 100 karakter olabilir.');
    }
  }

  // description
  if (requireAll || body.description !== undefined) {
    if (typeof body.description !== 'string' || body.description.trim().length === 0) {
      errors.push('description zorunludur ve boş olmayan bir metin olmalıdır.');
    } else if (body.description.length > 1000) {
      errors.push('description en fazla 1000 karakter olabilir.');
    }
  }

  // priority
  if (requireAll || body.priority !== undefined) {
    if (!PRIORITIES.includes(body.priority)) {
      errors.push(`priority şu değerlerden biri olmalıdır: ${PRIORITIES.join(', ')}.`);
    }
  }

  // assignee
  if (requireAll || body.assignee !== undefined) {
    if (typeof body.assignee !== 'string' || body.assignee.trim().length < 2) {
      errors.push('assignee zorunludur ve en az 2 karakterlik bir metin olmalıdır.');
    }
  }

  // status (opsiyonel)
  if (body.status !== undefined && !STATUSES.includes(body.status)) {
    errors.push(`status şu değerlerden biri olmalıdır: ${STATUSES.join(', ')}.`);
  }

  // project (opsiyonel)
  if (body.project !== undefined && typeof body.project !== 'string') {
    errors.push('project bir metin olmalıdır.');
  }

  // dueDate (opsiyonel)
  if (body.dueDate !== undefined && body.dueDate !== null) {
    if (typeof body.dueDate !== 'string' || Number.isNaN(Date.parse(body.dueDate))) {
      errors.push('dueDate geçerli bir tarih olmalıdır (ör. 2026-12-31).');
    }
  }

  return errors;
}

function respond(errors, res, next) {
  if (errors.length) {
    return res.status(400).json({
      success: false,
      message: 'Doğrulama hatası: gönderilen veri geçersiz veya eksik.',
      errors
    });
  }
  next();
}

const validateCreateTask = (req, res, next) => {
  respond(checkFields(req.body, { requireAll: true }), res, next);
};

const validateUpdateTask = (req, res, next) => {
  // PUT: tam güncelleme -> tüm zorunlu alanlar gerekli
  // PATCH: kısmi güncelleme -> sadece gönderilen alanlar kontrol edilir
  const requireAll = req.method === 'PUT';
  const errors = checkFields(req.body, { requireAll });
  if (!errors.length && req.method === 'PATCH' && Object.keys(req.body).length === 0) {
    errors.push('Güncellenecek en az bir alan gönderilmelidir.');
  }
  respond(errors, res, next);
};

module.exports = { validateCreateTask, validateUpdateTask };
