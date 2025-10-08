// API Configuration
const API_BASE_URL = `${window.location.origin}/api`;

// State
let todos = [];
let currentFilter = 'all';
let editingTodoId = null;
let searchQuery = '';

// DOM Elements
const todoForm = document.getElementById('todoForm');
const todoTitle = document.getElementById('todoTitle');
const todoDescription = document.getElementById('todoDescription');
const todoList = document.getElementById('todoList');
const todoCount = document.getElementById('todoCount');
const emptyState = document.getElementById('emptyState');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const successMessage = document.getElementById('successMessage');
const errorText = document.getElementById('errorText');
const successText = document.getElementById('successText');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editTitle = document.getElementById('editTitle');
const editDescription = document.getElementById('editDescription');
const cancelEdit = document.getElementById('cancelEdit');

// Filter buttons
const filterButtons = {
    all: document.getElementById('filterAll'),
    active: document.getElementById('filterActive'),
    completed: document.getElementById('filterCompleted')
};

const searchInput = document.getElementById('searchInput');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadTodos();
});

// Event Listeners
function setupEventListeners() {
    // Form submission
    todoForm.addEventListener('submit', handleAddTodo);
    editForm.addEventListener('submit', handleEditTodo);

    // Filter buttons
    Object.keys(filterButtons).forEach(filter => {
        filterButtons[filter].addEventListener('click', () => setFilter(filter));
    });

    // Modal controls
    cancelEdit.addEventListener('click', closeEditModal);
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });

    // Search input with debounce
    if (searchInput) {
        let debounceTimer = null;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                searchQuery = e.target.value.trim();
                loadTodos();
            }, 400); // 400ms debounce
        });
    }
}

// API Functions
async function apiRequest(endpoint, options = {}) {
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Something went wrong');
        }

        return data;
    } catch (error) {
        showError(error.message);
        throw error;
    } finally {
        showLoading(false);
    }
}

async function loadTodos() {
    try {
        const searchParam = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : '';
        todos = await apiRequest(`/todos${searchParam}`);
        renderTodos();
        updateTodoCount();
    } catch (error) {
        console.error('Failed to load todos:', error);
    }
}

async function createTodo(todoData) {
    try {
        const newTodo = await apiRequest('/todos', {
            method: 'POST',
            body: JSON.stringify(todoData)
        });
        todos.unshift(newTodo);
        renderTodos();
        updateTodoCount();
        showSuccess('Todo created successfully!');
        return newTodo;
    } catch (error) {
        console.error('Failed to create todo:', error);
    }
}

async function updateTodo(id, updates) {
    try {
        const updatedTodo = await apiRequest(`/todos/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        });

        const index = todos.findIndex(todo => todo._id === id);
        if (index !== -1) {
            todos[index] = updatedTodo;
            renderTodos();
            updateTodoCount();
        }

        showSuccess('Todo updated successfully!');
        return updatedTodo;
    } catch (error) {
        console.error('Failed to update todo:', error);
    }
}

async function deleteTodo(id) {
    try {
        await apiRequest(`/todos/${id}`, {
            method: 'DELETE'
        });

        todos = todos.filter(todo => todo._id !== id);
        renderTodos();
        updateTodoCount();
        showSuccess('Todo deleted successfully!');
    } catch (error) {
        console.error('Failed to delete todo:', error);
    }
}

async function toggleTodo(id) {
    try {
        const updatedTodo = await apiRequest(`/todos/${id}/toggle`, {
            method: 'PATCH'
        });

        const index = todos.findIndex(todo => todo._id === id);
        if (index !== -1) {
            todos[index] = updatedTodo;
            renderTodos();
            updateTodoCount();
        }

        return updatedTodo;
    } catch (error) {
        console.error('Failed to toggle todo:', error);
    }
}

// Event Handlers
async function handleAddTodo(e) {
    e.preventDefault();

    const title = todoTitle.value.trim();
    const description = todoDescription.value.trim();

    if (!title) {
        showError('Title is required');
        return;
    }

    await createTodo({ title, description });

    // Reset form
    todoTitle.value = '';
    todoDescription.value = '';
}

async function handleEditTodo(e) {
    e.preventDefault();

    const title = editTitle.value.trim();
    const description = editDescription.value.trim();

    if (!title || !editingTodoId) {
        showError('Title is required');
        return;
    }

    await updateTodo(editingTodoId, { title, description });
    closeEditModal();
}

function handleTodoClick(action, todoId) {
    const todo = todos.find(t => t._id === todoId);
    if (!todo) return;

    switch (action) {
        case 'toggle':
            toggleTodo(todoId);
            break;
        case 'edit':
            openEditModal(todo);
            break;
        case 'delete':
            if (confirm('Are you sure you want to delete this todo?')) {
                deleteTodo(todoId);
            }
            break;
    }
}

// UI Functions
function renderTodos() {
    const filteredTodos = getFilteredTodos();

    if (filteredTodos.length === 0) {
        todoList.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    todoList.innerHTML = filteredTodos.map(todo => `
        <div class="p-4 hover:bg-gray-50 transition duration-200">
            <div class="flex items-start gap-3">
                <button 
                    onclick="handleTodoClick('toggle', '${todo._id}')"
                    class="mt-1 flex-shrink-0"
                >
                    <i class="fas ${todo.completed ? 'fa-check-circle text-green-500' : 'fa-circle text-gray-300'} text-lg hover:scale-110 transition-transform"></i>
                </button>
                
                <div class="flex-grow min-w-0">
                    <h3 class="font-medium text-gray-900 ${todo.completed ? 'line-through text-gray-500' : ''}">
                        ${escapeHtml(todo.title)}
                    </h3>
                    ${todo.description ? `
                        <p class="text-sm text-gray-600 mt-1 ${todo.completed ? 'line-through' : ''}">
                            ${escapeHtml(todo.description)}
                        </p>
                    ` : ''}
                    <div class="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>
                            <i class="fas fa-calendar-plus mr-1"></i>
                            ${formatDate(todo.createdAt)}
                        </span>
                        ${todo.updatedAt !== todo.createdAt ? `
                            <span>
                                <i class="fas fa-edit mr-1"></i>
                                Updated: ${formatDate(todo.updatedAt)}
                            </span>
                        ` : ''}
                    </div>
                </div>
                
                <div class="flex gap-2 flex-shrink-0">
                    <button 
                        onclick="handleTodoClick('edit', '${todo._id}')"
                        class="text-pink-500 hover:text-pink-700 p-1 rounded hover:bg-pink-50 transition-colors"
                        title="Edit todo"
                    >
                        <i class="fas fa-edit"></i>
                    </button>
                    <button 
                        onclick="handleTodoClick('delete', '${todo._id}')"
                        class="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors"
                        title="Delete todo"
                    >
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

function setFilter(filter) {
    currentFilter = filter;

    // Update active button
    Object.values(filterButtons).forEach(btn => btn.classList.remove('active', 'bg-pink-500', 'text-white'));
    filterButtons[filter].classList.add('active', 'bg-pink-500', 'text-white');

    renderTodos();
    updateTodoCount();
}

function updateTodoCount() {
    const filteredTodos = getFilteredTodos();
    const activeCount = todos.filter(todo => !todo.completed).length;
    const completedCount = todos.filter(todo => todo.completed).length;

    let countText;
    switch (currentFilter) {
        case 'active':
            countText = `(${activeCount} active)`;
            break;
        case 'completed':
            countText = `(${completedCount} completed)`;
            break;
        default:
            countText = `(${todos.length} total, ${activeCount} active, ${completedCount} completed)`;
    }

    todoCount.textContent = countText;
}

function openEditModal(todo) {
    editingTodoId = todo._id;
    editTitle.value = todo.title;
    editDescription.value = todo.description || '';
    editModal.classList.remove('hidden');
    editModal.classList.add('flex');
    editTitle.focus();
}

function closeEditModal() {
    editingTodoId = null;
    editTitle.value = '';
    editDescription.value = '';
    editModal.classList.add('hidden');
    editModal.classList.remove('flex');
}

function showLoading(show) {
    if (show) {
        loadingSpinner.classList.remove('hidden');
    } else {
        loadingSpinner.classList.add('hidden');
    }
}

function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
    setTimeout(() => {
        errorMessage.classList.add('hidden');
    }, 5000);
}

function showSuccess(message) {
    successText.textContent = message;
    successMessage.classList.remove('hidden');
    setTimeout(() => {
        successMessage.classList.add('hidden');
    }, 3000);
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });
}
