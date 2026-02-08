(() => {
  'use strict';

  // ── DOM Elements ──────────────────────────────────
  const form = document.getElementById('addForm');
  const input = document.getElementById('taskInput');
  const taskList = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');
  const taskCount = document.getElementById('taskCount');
  const filtersContainer = document.getElementById('filters');

  // ── State ─────────────────────────────────────────
  const STORAGE_KEY = 'todo-app-tasks';
  let tasks = loadTasks();
  let currentFilter = 'all';

  // ── Storage ───────────────────────────────────────
  function loadTasks() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  // ── Rendering ─────────────────────────────────────
  function render() {
    const filtered = getFilteredTasks();

    taskList.innerHTML = '';

    filtered.forEach((task, index) => {
      const li = createTaskElement(task, index);
      taskList.appendChild(li);
    });

    updateEmptyState(filtered.length === 0);
    updateTaskCount();
  }

  function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' completed' : ''}`;
    li.dataset.id = task.id;

    li.innerHTML = `
      <label class="task-checkbox">
        <input type="checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark as ${task.completed ? 'incomplete' : 'complete'}">
        <span class="checkmark">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 6L5 9L10 3" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
      </label>
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button class="task-delete" aria-label="Delete task">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
    `;

    // Toggle complete
    const checkbox = li.querySelector('input[type="checkbox"]');
    checkbox.addEventListener('change', () => toggleTask(task.id, li));

    // Delete
    const deleteBtn = li.querySelector('.task-delete');
    deleteBtn.addEventListener('click', () => deleteTask(task.id, li));

    return li;
  }

  function updateEmptyState(isEmpty) {
    emptyState.classList.toggle('visible', isEmpty);
  }

  function updateTaskCount() {
    const total = tasks.length;
    const active = tasks.filter(t => !t.completed).length;

    if (total === 0) {
      taskCount.textContent = 'No tasks yet';
    } else if (active === 0) {
      taskCount.textContent = `All ${total} task${total !== 1 ? 's' : ''} completed!`;
    } else {
      taskCount.textContent = `${active} of ${total} task${total !== 1 ? 's' : ''} remaining`;
    }
  }

  function getFilteredTasks() {
    switch (currentFilter) {
      case 'active':
        return tasks.filter(t => !t.completed);
      case 'completed':
        return tasks.filter(t => t.completed);
      default:
        return [...tasks];
    }
  }

  // ── Actions ───────────────────────────────────────
  function addTask(text) {
    const task = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      text: text.trim(),
      completed: false,
      createdAt: Date.now()
    };

    tasks.unshift(task);
    saveTasks();
    render();
  }

  function toggleTask(id, element) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    task.completed = !task.completed;
    saveTasks();

    if (task.completed) {
      element.classList.add('completing');
      element.addEventListener('animationend', () => {
        element.classList.remove('completing');
      }, { once: true });
    }

    // Short delay so the animation is visible before re-render
    setTimeout(() => render(), task.completed ? 300 : 0);
  }

  function deleteTask(id, element) {
    element.classList.add('removing');
    element.addEventListener('animationend', () => {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      render();
    }, { once: true });
  }

  // ── Utilities ─────────────────────────────────────
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ── Event Listeners ───────────────────────────────
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    addTask(text);
    input.value = '';
    input.focus();
  });

  filtersContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;

    filtersContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });

  // ── Init ──────────────────────────────────────────
  render();
})();
