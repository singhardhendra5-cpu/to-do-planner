
document.addEventListener('DOMContentLoaded', () => {
    const taskForm = document.getElementById('taskForm');
    const saveTaskBtn = document.getElementById('saveTaskBtn');
    const taskModal = new bootstrap.Modal(document.getElementById('taskModal'));
    const columns = document.querySelectorAll('.kanban-column');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let draggedTask = null;

    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    const renderTasks = () => {
        // Clear existing tasks from columns
        document.querySelectorAll('.tasks-container').forEach(container => container.innerHTML = '');

        tasks.forEach(task => {
            const taskCard = document.createElement('div');
            taskCard.className = 'task-card';
            taskCard.setAttribute('draggable', 'true');
            taskCard.dataset.id = task.id;

            taskCard.innerHTML = `
                <h5>${task.title}</h5>
                <p>${task.description}</p>
                <div class="task-actions">
                    <button class="btn-edit"><i class="bi bi-pencil"></i></button>
                    <button class="btn-delete"><i class="bi bi-trash"></i></button>
                </div>
            `;

            document.querySelector(`#${task.status}-column .tasks-container`).appendChild(taskCard);
        });

        addEventListenersToCards();
    };

    const addEventListenersToCards = () => {
        document.querySelectorAll('.task-card').forEach(card => {
            card.addEventListener('dragstart', handleDragStart);
            card.addEventListener('dragend', handleDragEnd);

            card.querySelector('.btn-edit').addEventListener('click', () => openModalForEdit(card.dataset.id));
            card.querySelector('.btn-delete').addEventListener('click', () => deleteTask(card.dataset.id));
        });
    };

    // Modal Handling
    document.getElementById('taskModal').addEventListener('show.bs.modal', () => {
        taskForm.reset();
        document.getElementById('taskId').value = '';
    });

    saveTaskBtn.addEventListener('click', () => {
        const id = document.getElementById('taskId').value;
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();

        if (!title) {
            alert('Title is required.');
            return;
        }

        if (id) {
            // Editing existing task
            const task = tasks.find(t => t.id == id);
            task.title = title;
            task.description = description;
        } else {
            // Creating new task
            const newTask = {
                id: Date.now(),
                title,
                description,
                status: 'todo' // Default status
            };
            tasks.push(newTask);
        }

        saveTasks();
        renderTasks();
        taskModal.hide();
    });

    const openModalForEdit = (id) => {
        const task = tasks.find(t => t.id == id);
        document.getElementById('taskId').value = task.id;
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description;
        taskModal.show();
    };

    const deleteTask = (id) => {
        if (confirm('Are you sure you want to delete this task?')) {
            tasks = tasks.filter(t => t.id != id);
            saveTasks();
            renderTasks();
        }
    };

    // Drag and Drop Handling
    function handleDragStart(e) {
        draggedTask = this;
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', this.dataset.id);
    }

    function handleDragEnd() {
        this.classList.remove('dragging');
        draggedTask = null;
    }

    columns.forEach(column => {
        const container = column.querySelector('.tasks-container');
        container.addEventListener('dragover', (e) => {
            e.preventDefault(); // Necessary to allow drop
            e.dataTransfer.dropEffect = 'move';
        });

        container.addEventListener('drop', (e) => {
            e.preventDefault();
            const id = e.dataTransfer.getData('text/plain');
            const task = tasks.find(t => t.id == id);
            const newStatus = column.dataset.status;

            if (task && task.status !== newStatus) {
                task.status = newStatus;
                saveTasks();
                renderTasks();
            }
        });
    });

    // Initial Render
    renderTasks();
});
