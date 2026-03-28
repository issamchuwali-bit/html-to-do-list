// script.js - Main To-Do functionality

document.addEventListener('DOMContentLoaded', function() {
    // Check login
    if (!localStorage.getItem('isLoggedIn')) {
        window.location.href = 'login.html';
    }

    const taskForm = document.getElementById('taskForm');
    const taskDate = document.getElementById('taskDate');
    const startTime = document.getElementById('startTime');
    const endTime = document.getElementById('endTime');
    const taskName = document.getElementById('taskName');
    const submitBtn = document.getElementById('submitBtn');
    const todayTasks = document.getElementById('todayTasks');
    const allTasks = document.getElementById('allTasks');
    const logoutBtn = document.getElementById('logoutBtn');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let editIndex = -1;

    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    taskDate.value = today;

    // Logout
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('isLoggedIn');
        window.location.href = 'login.html';
    });

    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.style.display = 'none');
            this.classList.add('active');
            document.getElementById(this.dataset.tab + 'Tab').style.display = 'block';
        });
    });

    // Form submit
    taskForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const task = {
            date: taskDate.value,
            startTime: startTime.value,
            endTime: endTime.value,
            name: taskName.value,
            completed: false
        };

        if (editIndex >= 0) {
            tasks[editIndex] = task;
            editIndex = -1;
            submitBtn.textContent = 'Add Task';
        } else {
            tasks.push(task);
        }

        saveTasks();
        renderTasks();
        taskForm.reset();
        taskDate.value = today;
    });

    // Render tasks
    function renderTasks() {
        todayTasks.innerHTML = '';
        allTasks.innerHTML = '';

        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="time">${task.startTime} - ${task.endTime}</span>
                <span class="name ${task.completed ? 'completed' : ''}">${task.name}</span>
                <input type="checkbox" ${task.completed ? 'checked' : ''} data-index="${index}">
                <button class="edit-btn" data-index="${index}">Edit</button>
                <button class="delete-btn" data-index="${index}">Delete</button>
            `;

            if (task.date === today) {
                todayTasks.appendChild(li);
            } else {
                allTasks.appendChild(li);
            }
        });
    }

    // Event delegation for checkboxes, edit, delete
    document.addEventListener('change', function(e) {
        if (e.target.type === 'checkbox') {
            const index = e.target.dataset.index;
            tasks[index].completed = e.target.checked;
            saveTasks();
            renderTasks();
        }
    });

    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('edit-btn')) {
            const index = e.target.dataset.index;
            const task = tasks[index];
            taskDate.value = task.date;
            startTime.value = task.startTime;
            endTime.value = task.endTime;
            taskName.value = task.name;
            editIndex = index;
            submitBtn.textContent = 'Update Task';
        } else if (e.target.classList.contains('delete-btn')) {
            const index = e.target.dataset.index;
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
        }
    });

    // Save to localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // Initial render
    renderTasks();
});