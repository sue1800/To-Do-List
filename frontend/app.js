const API_URL = 'http://localhost:3000/api/tasks';

let tasks = [];
let currentFilter = 'all';

// DOM Elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const filterBtns = document.querySelectorAll('.filter-btn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  addBtn.addEventListener('click', addTask);
  taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
  });
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderTasks();
    });
  });
});

// Load tasks from API
async function loadTasks() {
  try {
    const response = await fetch(API_URL);
    const result = await response.json();
    if (result.success) {
      tasks = result.data;
      renderTasks();
    }
  } catch (error) {
    console.error('Error loading tasks:', error);
    showError('Failed to load tasks. Make sure the server is running.');
  }
}

// Add new task
async function addTask() {
  const title = taskInput.value.trim();
  if (!title) return;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    const result = await response.json();
    if (result.success) {
      tasks.push(result.data);
      taskInput.value = '';
      renderTasks();
    }
  } catch (error) {
    console.error('Error adding task:', error);
    showError('Failed to add task.');
  }
}

// Toggle task completion
async function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !task.completed })
    });
    const result = await response.json();
    if (result.success) {
      task.completed = result.data.completed;
      renderTasks();
    }
  } catch (error) {
    console.error('Error toggling task:', error);
  }
}

// Edit task
function editTask(id) {
  const taskItem = document.querySelector(`[data-id="${id}"]`);
  const taskText = taskItem.querySelector('.task-text');
  const currentTitle = taskText.textContent;
  
  const taskContent = taskItem.querySelector('.task-content');
  taskContent.innerHTML = '';
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task-input';
  input.value = currentTitle;
  taskContent.appendChild(input);
  
  const actions = taskItem.querySelector('.task-actions');
  actions.innerHTML = '';
  const saveBtn = document.createElement('button');
  saveBtn.className = 'save-btn';
  saveBtn.textContent = 'Save';
  saveBtn.onclick = () => saveTask(id);
  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'cancel-btn';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.onclick = () => renderTasks();
  actions.appendChild(saveBtn);
  actions.appendChild(cancelBtn);
  
  input.focus();
}

// Save edited task
async function saveTask(id) {
  const taskItem = document.querySelector(`[data-id="${id}"]`);
  const newTitle = taskItem.querySelector('.task-input').value.trim();
  
  if (!newTitle) {
    showError('Task title cannot be empty');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle })
    });
    const result = await response.json();
    if (result.success) {
      const task = tasks.find(t => t.id === id);
      task.title = result.data.title;
      renderTasks();
    }
  } catch (error) {
    console.error('Error saving task:', error);
  }
}

// Delete task
async function deleteTask(id) {
  const confirmed = await confirmDelete();
  if (!confirmed) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    const result = await response.json();
    if (result.success) {
      tasks = tasks.filter(t => t.id !== id);
      renderTasks();
    }
  } catch (error) {
    console.error('Error deleting task:', error);
  }
}

// Sanitize HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Render tasks
function renderTasks() {
  const filteredTasks = tasks.filter(task => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  taskList.innerHTML = '';
  
  if (filteredTasks.length === 0) {
    const emptyState = document.createElement('li');
    emptyState.className = 'empty-state';
    emptyState.textContent = 'No tasks yet. Add one above!';
    taskList.appendChild(emptyState);
  } else {
    filteredTasks.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'completed' : ''}`;
      li.dataset.id = task.id;
      
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.completed;
      checkbox.onchange = () => toggleTask(task.id);
      
      const content = document.createElement('div');
      content.className = 'task-content';
      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.title;
      content.appendChild(span);
      
      const actions = document.createElement('div');
      actions.className = 'task-actions';
      const editBtn = document.createElement('button');
      editBtn.className = 'edit-btn';
      editBtn.textContent = 'Edit';
      editBtn.onclick = () => editTask(task.id);
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = 'Delete';
      deleteBtn.onclick = () => deleteTask(task.id);
      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
      
      li.appendChild(checkbox);
      li.appendChild(content);
      li.appendChild(actions);
      taskList.appendChild(li);
    });
  }

  updateStats();
}

// Update task count
function updateStats() {
  const activeCount = tasks.filter(t => !t.completed).length;
  taskCount.textContent = `${activeCount} active task${activeCount !== 1 ? 's' : ''}`;
}

// Show error message
function showError(message) {
  const errorDiv = document.createElement('div');
  errorDiv.style.cssText = 'position:fixed;top:20px;right:20px;background:#f44336;color:white;padding:15px 20px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.3);z-index:1000;';
  errorDiv.textContent = message;
  document.body.appendChild(errorDiv);
  setTimeout(() => errorDiv.remove(), 3000);
}

// Confirm delete
function confirmDelete() {
  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000;';
  const dialog = document.createElement('div');
  dialog.style.cssText = 'background:white;padding:30px;border-radius:10px;text-align:center;max-width:400px;';
  dialog.innerHTML = '<p style="margin-bottom:20px;font-size:16px;">Are you sure you want to delete this task?</p>';
  const btnContainer = document.createElement('div');
  btnContainer.style.cssText = 'display:flex;gap:10px;justify-content:center;';
  const yesBtn = document.createElement('button');
  yesBtn.textContent = 'Yes';
  yesBtn.style.cssText = 'padding:10px 20px;background:#f44336;color:white;border:none;border-radius:6px;cursor:pointer;';
  const noBtn = document.createElement('button');
  noBtn.textContent = 'No';
  noBtn.style.cssText = 'padding:10px 20px;background:#9e9e9e;color:white;border:none;border-radius:6px;cursor:pointer;';
  btnContainer.appendChild(yesBtn);
  btnContainer.appendChild(noBtn);
  dialog.appendChild(btnContainer);
  modal.appendChild(dialog);
  document.body.appendChild(modal);
  
  return new Promise(resolve => {
    yesBtn.onclick = () => { modal.remove(); resolve(true); };
    noBtn.onclick = () => { modal.remove(); resolve(false); };
  });
}
