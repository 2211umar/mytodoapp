// Client-side behavior for TODO app
const tasksList = document.getElementById('tasks-list');
const addForm = document.getElementById('add-form');
const taskInput = document.getElementById('task-input');
const taskCount = document.getElementById('task-count');
const filterButtons = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('search');
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');
const editInput = document.getElementById('edit-input');
const editCancel = document.getElementById('edit-cancel');

let tasks = [];
let currentFilter = 'all';
let editingId = null;

// Helper: fetch tasks from server and render
async function fetchTasks() {
  try {
    const res = await fetch('/api/tasks');
    tasks = await res.json();
    renderTasks();
  } catch (err) {
    console.error('Failed to fetch tasks', err);
  }
}

function renderTasks() {
  const query = (searchInput.value || '').toLowerCase();
  const visible = tasks.filter(t => {
    if (currentFilter === 'active') return !t.completed;
    if (currentFilter === 'completed') return t.completed;
    return true;
  }).filter(t => t.text.toLowerCase().includes(query));

  tasksList.innerHTML = '';
  for (const t of visible) {
    const li = document.createElement('li');
    li.className = 'task-item flex items-center justify-between p-3 border rounded-lg';
    li.dataset.id = t.id;

    const left = document.createElement('div');
    left.className = 'flex items-center gap-3';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'toggle-complete';
    checkbox.checked = !!t.completed;
    checkbox.addEventListener('change', () => toggleComplete(t.id));

    const text = document.createElement('div');
    text.className = 'task-text';
    if (t.completed) text.classList.add('line-through', 'text-slate-400');
    text.textContent = t.text;

    left.appendChild(checkbox);
    left.appendChild(text);

    const right = document.createElement('div');
    right.className = 'flex items-center gap-2';

    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn text-sky-600 hover:underline text-sm';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => openEditModal(t.id));

    const removeBtn = document.createElement('button');
    removeBtn.className = 'text-red-600 hover:underline text-sm';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => removeTask(t.id));

    right.appendChild(editBtn);
    right.appendChild(removeBtn);

    li.appendChild(left);
    li.appendChild(right);

    tasksList.appendChild(li);
  }

  taskCount.textContent = `${tasks.length} items`;
}

// Add a task via AJAX
addForm.addEventListener('submit', async (e) => {
  // allow normal form submit if JS disabled; but we intercept here
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  try {
    const res = await fetch('/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    if (res.ok) {
      taskInput.value = '';
      await fetchTasks();
    }
  } catch (err) {
    console.error('Add failed', err);
  }
});

// Remove task
async function removeTask(id) {
  try {
    const res = await fetch(`/remove/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' } });
    if (res.ok) await fetchTasks();
  } catch (err) {
    console.error('Remove failed', err);
  }
}

// Toggle complete
async function toggleComplete(id) {
  try {
    const res = await fetch(`/toggle/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' } });
    if (res.ok) await fetchTasks();
  } catch (err) {
    console.error('Toggle failed', err);
  }
}

// Edit
function openEditModal(id) {
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  editingId = id;
  editInput.value = t.text;
  editModal.classList.remove('hidden');
  editModal.classList.add('flex');
  editInput.focus();
}

editCancel.addEventListener('click', () => {
  editingId = null;
  editModal.classList.add('hidden');
  editModal.classList.remove('flex');
});

editForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!editingId) return;
  const newText = editInput.value.trim();
  if (!newText) return;
  try {
    const res = await fetch(`/edit/${editingId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: newText })
    });
    if (res.ok) {
      editingId = null;
      editModal.classList.add('hidden');
      editModal.classList.remove('flex');
      await fetchTasks();
    }
  } catch (err) {
    console.error('Edit failed', err);
  }
});

// Filters
filterButtons.forEach(btn => btn.addEventListener('click', (e) => {
  filterButtons.forEach(b => b.classList.remove('bg-slate-100'));
  e.target.classList.add('bg-slate-100');
  currentFilter = e.target.dataset.filter;
  renderTasks();
}));

// Search
searchInput.addEventListener('input', () => renderTasks());

// Init
fetchTasks();
