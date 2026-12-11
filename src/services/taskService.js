// Görev verilerinin yönetildiği servis katmanı
// Veriler src/data/tasks.json dosyasında JSON olarak saklanır.
const fs = require('fs');
const path = require('path');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'tasks.json');

// ---- Dosya işlemleri ----
function readTasks() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return raw.trim() ? JSON.parse(raw) : [];
}

function writeTasks(tasks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
}

function nextId(tasks) {
  return tasks.length ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
}

// ---- CRUD ----
function getAll() {
  return readTasks();
}

function getById(id) {
  return readTasks().find((t) => t.id === id) || null;
}

function create(data) {
  const tasks = readTasks();
  const now = new Date().toISOString();
  const task = {
    id: nextId(tasks),
    title: data.title.trim(),
    description: data.description.trim(),
    status: data.status || 'pending',
    priority: data.priority || 'medium',
    assignee: data.assignee.trim(),
    project: data.project ? data.project.trim() : null,
    dueDate: data.dueDate || null,
    createdAt: now,
    updatedAt: now
  };
  tasks.push(task);
  writeTasks(tasks);
  return task;
}

function update(id, data) {
  const tasks = readTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const fields = ['title', 'description', 'status', 'priority', 'assignee', 'project', 'dueDate'];
  const updated = { ...tasks[index] };
  fields.forEach((f) => {
    if (data[f] !== undefined) {
      updated[f] = typeof data[f] === 'string' ? data[f].trim() : data[f];
    }
  });
  updated.updatedAt = new Date().toISOString();

  tasks[index] = updated;
  writeTasks(tasks);
  return updated;
}

function remove(id) {
  const tasks = readTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;
  const [deleted] = tasks.splice(index, 1);
  writeTasks(tasks);
  return deleted;
}

module.exports = { getAll, getById, create, update, remove, readTasks, writeTasks };
