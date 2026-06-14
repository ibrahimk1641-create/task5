// script.js

// Toastr Notification Configuration
toastr.options = {
    "closeButton": true,
    "debug": false,
    "newestOnTop": true,
    "progressBar": true,
    "positionClass": "toast-top-right",
    "preventDuplicates": false,
    "onclick": null,
    "showDuration": "300",
    "hideDuration": "1000",
    "timeOut": "3000",
    "extendedTimeOut": "1000",
    "showEasing": "swing",
    "hideEasing": "linear",
    "showMethod": "fadeIn",
    "hideMethod": "fadeOut"
};

// Task Manager Class
class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.isEditing = false;
        this.editTaskId = null;
        
        // DOM Elements
        this.taskForm = document.getElementById('task-form');
        this.taskListContainer = document.getElementById('task-list-container');
        this.filterButtons = document.querySelectorAll('.filter-btn');
        this.cancelBtn = document.getElementById('cancel-btn');
        this.submitBtn = document.getElementById('submit-btn');
        
        // Form inputs
        this.taskIdInput = document.getElementById('task-id');
        this.taskTitleInput = document.getElementById('task-title');
        this.taskDescriptionInput = document.getElementById('task-description');
        this.taskCategoryInput = document.getElementById('task-category');
        this.taskPriorityInput = document.getElementById('task-priority');
        this.taskDueDateInput = document.getElementById('task-due-date');
        
        // Statistics elements
        this.totalTasksEl = document.getElementById('total-tasks');
        this.completedTasksEl = document.getElementById('completed-tasks');
        this.pendingTasksEl = document.getElementById('pending-tasks');
        this.highPriorityTasksEl = document.getElementById('high-priority-tasks');
        this.taskCountEl = document.getElementById('task-count');
        
        // Initialize
        this.init();
    }
    
    init() {
        this.setCurrentYear();
        this.loadTasks();
        this.updateStatistics();
        this.setupEventListeners();
        this.addSampleTasks();
        
        // Set min date to today
        const today = new Date().toISOString().split('T')[0];
        this.taskDueDateInput.min = today;
    }
    
    setCurrentYear() {
        const yearElement = document.getElementById('current-year');
        if (yearElement) {
            yearElement.textContent = new Date().getFullYear();
        }
    }
    
    setupEventListeners() {
        // Form submission
        this.taskForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        
        // Cancel edit button
        this.cancelBtn.addEventListener('click', () => this.cancelEdit());
        
        // Filter buttons
        this.filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Remove active class from all buttons
                this.filterButtons.forEach(btn => btn.classList.remove('active'));
                // Add active class to clicked button
                button.classList.add('active');
                // Set current filter
                this.currentFilter = button.getAttribute('data-filter');
                // Load tasks with new filter
                this.loadTasks();
            });
        });
    }
    
    handleFormSubmit(e) {
        e.preventDefault();
        
        // Get form values
        const title = this.taskTitleInput.value.trim();
        const description = this.taskDescriptionInput.value.trim();
        const category = this.taskCategoryInput.value;
        const priority = this.taskPriorityInput.value;
        const dueDate = this.taskDueDateInput.value;
        
        if (!title) {
            toastr.error('Please enter a task title');
            return;
        }
        
        if (this.isEditing) {
            // Update existing task
            this.updateTask(this.editTaskId, title, description, category, priority, dueDate);
            this.isEditing = false;
            this.editTaskId = null;
            this.submitBtn.innerHTML = '<i class="fas fa-plus"></i> Add Task';
            this.cancelBtn.style.display = 'none';
        } else {
            // Add new task
            this.addTask(title, description, category, priority, dueDate);
        }
        
        // Reset form
        this.taskForm.reset();
        this.taskDueDateInput.min = new Date().toISOString().split('T')[0];
        
        // Reload tasks and update statistics
        this.loadTasks();
        this.updateStatistics();
    }
    
    addTask(title, description, category, priority, dueDate) {
        const newTask = {
            id: Date.now().toString(),
            title,
            description,
            category,
            priority,
            dueDate,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.push(newTask);
        this.saveTasks();
        toastr.success('Task added successfully!');
    }
    
    updateTask(id, title, description, category, priority, dueDate) {
        const taskIndex = this.tasks.findIndex(task => task.id === id);
        
        if (taskIndex !== -1) {
            this.tasks[taskIndex] = {
                ...this.tasks[taskIndex],
                title,
                description,
                category,
                priority,
                dueDate
            };
            
            this.saveTasks();
            toastr.success('Task updated successfully!');
        }
    }
    
    deleteTask(id) {
        const task = this.tasks.find(task => task.id === id);
        const taskTitle = task ? task.title : 'this task';
        
        if (confirm(`Are you sure you want to delete "${taskTitle}"?`)) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveTasks();
            this.loadTasks();
            this.updateStatistics();
            toastr.warning('Task deleted successfully!');
        }
    }
    
    toggleTaskCompletion(id) {
        const taskIndex = this.tasks.findIndex(task => task.id === id);
        
        if (taskIndex !== -1) {
            this.tasks[taskIndex].completed = !this.tasks[taskIndex].completed;
            this.saveTasks();
            this.loadTasks();
            this.updateStatistics();
            
            const taskTitle = this.tasks[taskIndex].title;
            const status = this.tasks[taskIndex].completed ? 'completed' : 'marked as pending';
            toastr.info(`"${taskTitle}" ${status}!`);
        }
    }
    
    startEditTask(id) {
        const task = this.tasks.find(task => task.id === id);
        
        if (task) {
            // Populate form with task data
            this.taskIdInput.value = task.id;
            this.taskTitleInput.value = task.title;
            this.taskDescriptionInput.value = task.description;
            this.taskCategoryInput.value = task.category;
            this.taskPriorityInput.value = task.priority;
            this.taskDueDateInput.value = task.dueDate || '';
            
            // Update UI for editing mode
            this.isEditing = true;
            this.editTaskId = id;
            this.submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Task';
            this.cancelBtn.style.display = 'block';
            
            // Scroll to form
            document.querySelector('#task-form').scrollIntoView({ behavior: 'smooth' });
            this.taskTitleInput.focus();
        }
    }
    
    cancelEdit() {
        this.isEditing = false;
        this.editTaskId = null;
        this.taskForm.reset();
        this.submitBtn.innerHTML = '<i class="fas fa-plus"></i> Add Task';
        this.cancelBtn.style.display = 'none';
        this.taskDueDateInput.min = new Date().toISOString().split('T')[0];
    }
    
    loadTasks() {
        // Clear current task list
        this.taskListContainer.innerHTML = '';
        
        // Filter tasks based on current filter
        let filteredTasks = this.tasks;
        
        switch (this.currentFilter) {
            case 'pending':
                filteredTasks = this.tasks.filter(task => !task.completed);
                break;
            case 'completed':
                filteredTasks = this.tasks.filter(task => task.completed);
                break;
            case 'high':
                filteredTasks = this.tasks.filter(task => task.priority === 'high');
                break;
            case 'today':
                const today = new Date().toISOString().split('T')[0];
                filteredTasks = this.tasks.filter(task => task.dueDate === today);
                break;
            // 'all' filter - no additional filtering needed
        }
        
        // Update task count
        this.taskCountEl.textContent = filteredTasks.length;
        
        // If no tasks, show empty state
        if (filteredTasks.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = `
                <i class="fas fa-clipboard-list"></i>
                <h3>No tasks found</h3>
                <p>${this.currentFilter === 'all' ? 'Add your first task using the form on the left' : 'No tasks match the current filter'}</p>
            `;
            this.taskListContainer.appendChild(emptyState);
            return;
        }
        
        // Sort tasks
        filteredTasks.sort((a, b) => {
            // Incomplete tasks first
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            
            // Then by due date (tasks without due date go last)
            if (a.dueDate && b.dueDate) {
                return new Date(a.dueDate) - new Date(b.dueDate);
            } else if (a.dueDate && !b.dueDate) {
                return -1;
            } else if (!a.dueDate && b.dueDate) {
                return 1;
            }
            
            // Finally by creation date (newest first)
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
        
        // Create task elements
        filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.taskListContainer.appendChild(taskElement);
        });
    }
    
    createTaskElement(task) {
        const taskElement = document.createElement('div');
        taskElement.className = `task-item ${task.priority === 'high' ? 'high-priority' : ''} ${task.completed ? 'completed' : ''}`;
        
        // Format date for display
        let dueDateDisplay = 'No due date';
        if (task.dueDate) {
            const dueDate = new Date(task.dueDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            // Check if overdue
            const isOverdue = !task.completed && dueDate < today && dueDate.toDateString() !== today.toDateString();
            
            if (isOverdue) {
                dueDateDisplay = `<span style="color: var(--warning-color);">Overdue ${dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>`;
            } else if (dueDate.toDateString() === today.toDateString()) {
                dueDateDisplay = 'Due today';
            } else {
                dueDateDisplay = `Due ${dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
            }
        }
        
        // Priority badge text
        const priorityText = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
        
        // Category display name
        const categoryDisplay = task.category.charAt(0).toUpperCase() + task.category.slice(1);
        
        taskElement.innerHTML = `
            <div class="task-header">
                <div>
                    <div class="task-title">${task.title}</div>
                    <span class="task-category">${categoryDisplay}</span>
                    <span class="priority-badge priority-${task.priority}">${priorityText} Priority</span>
                </div>
                <div class="task-actions">
                    <button class="action-btn complete-btn" title="${task.completed ? 'Mark as pending' : 'Mark as complete'}">
                        <i class="fas fa-${task.completed ? 'undo' : 'check'}"></i>
                    </button>
                    <button class="action-btn edit-btn" title="Edit task">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" title="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
            <div class="task-footer">
                <div class="task-date">
                    <i class="far fa-calendar${task.dueDate ? '-check' : ''}"></i>
                    ${dueDateDisplay}
                </div>
                <div>
                    ${task.completed ? '<span style="color: var(--success-color); font-weight: 600;"><i class="fas fa-check-circle"></i> Completed</span>' : ''}
                </div>
            </div>
        `;
        
        // Add event listeners to action buttons
        const completeBtn = taskElement.querySelector('.complete-btn');
        const editBtn = taskElement.querySelector('.edit-btn');
        const deleteBtn = taskElement.querySelector('.delete-btn');
        
        completeBtn.addEventListener('click', () => this.toggleTaskCompletion(task.id));
        editBtn.addEventListener('click', () => this.startEditTask(task.id));
        deleteBtn.addEventListener('click', () => this.deleteTask(task.id));
        
        return taskElement;
    }
    
    updateStatistics() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;
        const highPriority = this.tasks.filter(task => task.priority === 'high').length;
        
        this.totalTasksEl.textContent = total;
        this.completedTasksEl.textContent = completed;
        this.pendingTasksEl.textContent = pending;
        this.highPriorityTasksEl.textContent = highPriority;
    }
    
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }
    
    addSampleTasks() {
        if (this.tasks.length === 0) {
            const sampleTasks = [
                {
                    id: '1',
                    title: 'Complete project proposal',
                    description: 'Finish the project proposal document and send it to the team for review',
                    category: 'work',
                    priority: 'high',
                    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
                    completed: false,
                    createdAt: new Date(Date.now() - 86400000).toISOString() // Yesterday
                },
                {
                    id: '2',
                    title: 'Buy groceries',
                    description: 'Milk, eggs, bread, fruits, and vegetables',
                    category: 'personal',
                    priority: 'medium',
                    dueDate: new Date().toISOString().split('T')[0], // Today
                    completed: true,
                    createdAt: new Date(Date.now() - 172800000).toISOString() // 2 days ago
                },
                {
                    id: '3',
                    title: 'Plan weekend trip',
                    description: 'Research destinations and book accommodations',
                    category: 'personal',
                    priority: 'low',
                    dueDate: '',
                    completed: false,
                    createdAt: new Date(Date.now() - 259200000).toISOString() // 3 days ago
                },
                {
                    id: '4',
                    title: 'Learn JavaScript ES6 features',
                    description: 'Study arrow functions, destructuring, and promises',
                    category: 'study',
                    priority: 'medium',
                    dueDate: new Date(Date.now() + 259200000).toISOString().split('T')[0], // 3 days from now
                    completed: false,
                    createdAt: new Date(Date.now() - 432000000).toISOString() // 5 days ago
                }
            ];
            
            this.tasks = sampleTasks;
            this.saveTasks();
            this.loadTasks();
            this.updateStatistics();
            
            toastr.info('Sample tasks added! Feel free to edit or delete them.');
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const taskManager = new TaskManager();
    
    // Make taskManager available globally for debugging (optional)
    window.taskManager = taskManager;
});