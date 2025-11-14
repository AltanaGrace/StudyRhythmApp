document.addEventListener('DOMContentLoaded', function() {
    
    const tabButtons = document.querySelectorAll('.tab-button');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            tabButtons.forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.apps-container > section').forEach(section => {
                section.classList.remove('active');
            });
            
            this.classList.add('active');
            const tabName = this.getAttribute('data-tab');
            document.querySelector('.' + tabName).classList.add('active');
        });
    });

    const taskForm = document.querySelector('.input-area');
    const taskInput = document.querySelector('input[name="task-input"]');
    const taskList = document.getElementById('task-list');
    const progress = document.getElementById('progress');
    const statsNum = document.getElementById('num');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let completedTasks = tasks.filter(task => task.completed).length;

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    taskForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const taskText = taskInput.value.trim();
        
        if (taskText !== '') {
            addTask(taskText);
            taskInput.value = '';
            updateProgress();
        }
    });

    function addTask(text) {
        tasks.push({ 
            text: text, 
            completed: false,
            id: Date.now()
        });
        saveTasks();
        renderTasks();
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        tasks.forEach((task) => {
            const li = document.createElement('li');
            li.className = task.completed ? 'task-item completed' : 'task-item';
            
            li.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                    onchange="toggleTask(${task.id})">
                <span class="task-text" contenteditable="false" 
                      onblur="saveTaskEdit(${task.id}, this.textContent)">${task.text}</span>
                <div class="task-buttons">
                    <button class="edit-btn" onclick="enableTaskEdit(${task.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" onclick="deleteTask(${task.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            taskList.appendChild(li);
        });
    }

    window.toggleTask = function(taskId) {
        const taskIndex = tasks.findIndex(task => task.id === taskId);
        if (taskIndex !== -1) {
            tasks[taskIndex].completed = !tasks[taskIndex].completed;
            completedTasks = tasks.filter(task => task.completed).length;
            saveTasks();
            renderTasks();
            updateProgress();
            

            if (tasks.length > 0 && completedTasks === tasks.length) {
                createHeartsConfetti();
            }
        }
    }

    window.enableTaskEdit = function(taskId) {
        const taskElements = document.querySelectorAll('.task-text');
        taskElements.forEach(element => {
            if (element.textContent === tasks.find(t => t.id === taskId)?.text) {
                element.contentEditable = 'true';
                element.focus();
            }
        });
    }

    window.saveTaskEdit = function(taskId, newText) {
        const taskIndex = tasks.findIndex(task => task.id === taskId);
        if (taskIndex !== -1 && newText.trim() !== '') {
            tasks[taskIndex].text = newText.trim();
            saveTasks();
            renderTasks();
        }
    }

    window.deleteTask = function(taskId) {
        const taskIndex = tasks.findIndex(task => task.id === taskId);
        if (taskIndex !== -1) {
            if (tasks[taskIndex].completed) {
                completedTasks--;
            }
            tasks.splice(taskIndex, 1);
            saveTasks();
            renderTasks();
            updateProgress();
        }
    }

    function updateProgress() {
        const totalTasks = tasks.length;
        const progressPercent = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
        
        progress.style.width = progressPercent + '%';
        statsNum.textContent = `${completedTasks} / ${totalTasks}`;
    }

    const timerDisplay = document.querySelector('.timer-display');
    const startBtn = document.getElementById('startBtn');
    const stopBtn = document.getElementById('stopBtn');
    const resetBtn = document.getElementById('resetBtn');
    const minutesInput = document.getElementById('minutes-input');
    const secondsInput = document.getElementById('seconds-input');

    let timer;
    let timeLeft = 25 * 60;
    let isRunning = false;

    function updateTimerDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    function setTimerTime() {
        const minutes = parseInt(minutesInput.value) || 0;
        const seconds = parseInt(secondsInput.value) || 0;
        timeLeft = minutes * 60 + seconds;
        updateTimerDisplay();
    }

    minutesInput.addEventListener('change', setTimerTime);
    secondsInput.addEventListener('change', setTimerTime);

    startBtn.addEventListener('click', function() {
        if (!isRunning) {
            isRunning = true;
            timer = setInterval(function() {
                timeLeft--;
                updateTimerDisplay();
                
                if (timeLeft === 0) {
                    clearInterval(timer);
                    isRunning = false;
                    createHeartsConfetti();
                    alert('Время вышло! 🎉');
                }
            }, 1000);
        }
    });

    stopBtn.addEventListener('click', function() {
        if (isRunning) {
            clearInterval(timer);
            isRunning = false;
        }
    });

    resetBtn.addEventListener('click', function() {
        clearInterval(timer);
        isRunning = false;
        setTimerTime();
    });

    const habitForm = document.querySelector('.habit-input-area');
    const habitInput = document.querySelector('input[name="habit-input"]');
    const habitsList = document.getElementById('habits-list');
    const currentStreakEl = document.getElementById('currentStreak');
    const totalCompletedEl = document.getElementById('totalCompleted');

    let habits = JSON.parse(localStorage.getItem('habits')) || [];

    function saveHabits() {
        localStorage.setItem('habits', JSON.stringify(habits));
    }

    habitForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const habitName = habitInput.value.trim();
        
        if (habitName !== '') {
            addHabit(habitName);
            habitInput.value = '';
            updateHabitStats();
        }
    });

    function addHabit(name) {
        habits.push({
            id: Date.now(),
            name: name,
            completedDays: [],
            currentStreak: 0,
            longestStreak: 0,
            totalCompleted: 0
        });
        
        saveHabits();
        renderHabits();
    }

    window.toggleHabitDay = function(habitId, dayOffset) {
        const habit = habits.find(h => h.id === habitId);
        if (!habit) return;
        
        const today = new Date();
        const targetDate = new Date();
        targetDate.setDate(today.getDate() - dayOffset);
        const dateString = targetDate.toDateString();
        
        const dayIndexInArray = habit.completedDays.findIndex(d => d === dateString);
        
        if (dayIndexInArray === -1) {
            habit.completedDays.push(dateString);
            habit.totalCompleted++;
        } else {
            habit.completedDays.splice(dayIndexInArray, 1);
            habit.totalCompleted--;
        }
        
        updateHabitStreak(habit);
        saveHabits();
        renderHabits();
        updateHabitStats();
        

        if (dayOffset === 0) {
            createHeartsConfetti();
        }
    }

    function updateHabitStreak(habit) {
        const today = new Date();
        let currentStreak = 0;
        let longestStreak = 0;
        let tempStreak = 0;
        

        for (let i = 0; i < 30; i++) {
            const checkDate = new Date();
            checkDate.setDate(today.getDate() - i);
            const dateString = checkDate.toDateString();
            
            if (habit.completedDays.includes(dateString)) {
                tempStreak++;
                if (i === 0) currentStreak = tempStreak;
            } else {
                longestStreak = Math.max(longestStreak, tempStreak);
                tempStreak = 0;
            }
        }
        
        longestStreak = Math.max(longestStreak, tempStreak);
        habit.currentStreak = currentStreak;
        habit.longestStreak = longestStreak;
    }

    window.deleteHabit = function(habitId) {
        const habitIndex = habits.findIndex(h => h.id === habitId);
        if (habitIndex !== -1) {
            habits.splice(habitIndex, 1);
            saveHabits();
            renderHabits();
            updateHabitStats();
        }
    }

   function renderHabits() {
    habitsList.innerHTML = '';
    
    const daysOfWeek = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    
    habits.forEach(habit => {
        const li = document.createElement('li');
        li.className = 'habit-item';
        

        const calendarDays = [];
        const today = new Date();
        

        const calendarHeader = daysOfWeek.map(day => 
            `<div class="calendar-header-day">${day}</div>`
        ).join('');
        
        for (let i = 29; i >= 0; i--) {
            const dayDate = new Date();
            dayDate.setDate(today.getDate() - i);
            const dateString = dayDate.toDateString();
            const isCompleted = habit.completedDays.includes(dateString);
            const isToday = i === 0;
            
            calendarDays.push(`
                <div class="calendar-day ${isCompleted ? 'completed' : ''} ${isToday ? 'today' : ''}" 
                     onclick="toggleHabitDay(${habit.id}, ${i})"
                     title="${dayDate.toLocaleDateString()} - ${isCompleted ? 'Выполнено' : 'Не выполнено'}">
                </div>
            `);
        }
        

        const monthlyProgress = habit.completedDays.filter(date => {
            const habitDate = new Date(date);
            const today = new Date();
            const monthAgo = new Date();
            monthAgo.setDate(today.getDate() - 29);
            return habitDate >= monthAgo;
        }).length;
        
        const progressPercent = (monthlyProgress / 30) * 100;
        
        li.innerHTML = `
            <div class="habit-info">
                <div class="habit-name">${habit.name}</div>
                <div class="habit-details">
                    <span>Серия: ${habit.currentStreak} дней</span>
                    <span>Рекорд: ${habit.longestStreak} дней</span>
                    <span>Всего: ${habit.totalCompleted} раз</span>
                </div>
                
                <div class="habit-progress">
                    <div class="progress-text">
                        <span>Прогресс за месяц:</span>
                        <span>${monthlyProgress}/30 дней</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progressPercent}%"></div>
                    </div>
                </div>
                
                <div class="calendar-header">
                    ${calendarHeader}
                </div>
                <div class="habit-calendar month-view">
                    ${calendarDays.join('')}
                </div>
            </div>
            <div class="habit-buttons">
                <button class="delete-btn" onclick="deleteHabit(${habit.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        habitsList.appendChild(li);
    });
}

    function updateHabitStats() {
        const totalCompleted = habits.reduce((sum, habit) => sum + habit.totalCompleted, 0);
        const currentStreak = habits.reduce((max, habit) => Math.max(max, habit.currentStreak), 0);
        
        totalCompletedEl.textContent = `${totalCompleted} раз`;
        currentStreakEl.textContent = `${currentStreak} дней`;
    }


    function createHeartsConfetti() {
        const confettiCount = 30;
        
        for (let i = 0; i < confettiCount; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti heart';
                confetti.style.left = Math.random() * 100 + 'vw';
                confetti.style.animationDelay = Math.random() * 0.5 + 's';
                
                document.body.appendChild(confetti);
                
                setTimeout(() => {
                    confetti.remove();
                }, 1500);
            }, i * 100);
        }
    }


    setTimerTime();
    renderTasks();
    updateProgress();
    renderHabits();
    updateHabitStats();
});