document.addEventListener('DOMContentLoaded', () => {
    const todoInput = document.getElementById('todo-input');
    const startTimeInput = document.getElementById('start-time');
    const endTimeInput = document.getElementById('end-time');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');

    // Cargar tareas desde localStorage al iniciar
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    renderTodos();

    // Solicitar permiso para notificaciones
    if ("Notification" in window) {
        Notification.requestPermission();
    }

    // Verificar recordatorios cada 30 segundos
    setInterval(checkReminders, 30000);

    // Evento para agregar tarea
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    function getEmoji(text) {
        const lowerText = text.toLowerCase();
        
        const emojiMap = {
            'estudiar': '📚', 'leer': '📖', 'aprender': '🧠', 'examen': '📝', 'tarea': '📓',
            'cocinar': '🍳', 'comida': '🥘', 'cena': '🍽️', 'almuerzo': '🥗', 'desayuno': '🥞', 'comer': '😋',
            'ejercicio': '🏋️‍♂️', 'gimnasio': '💪', 'gym': '💪', 'correr': '🏃‍♂️', 'deporte': '🏅', 'entrenar': '🤸',
            'trabajo': '💼', 'reunión': '🤝', 'informe': '📊', 'proyecto': '🚀', 'email': '📧',
            'dormir': '😴', 'descansar': '🛌', 'siesta': '💤',
            'limpiar': '🧹', 'casa': '🏠', 'lavar': '🧼', 'ordenar': '📦',
            'comprar': '🛒', 'super': '🛍️', 'tienda': '🏪', 'pagar': '💳',
            'programar': '💻', 'código': '👨‍💻', 'dev': '🖥️', 'bug': '🐛',
            'jugar': '🎮', 'game': '🕹️', 'videojuego': '👾',
            'musica': '🎵', 'escuchar': '🎧', 'concierto': '🎸',
            'medico': '👨‍⚕️', 'cita': '📅', 'dentista': '🦷',
            'viaje': '✈️', 'maleta': '🧳', 'coche': '🚗'
        };

        // Buscar palabras clave en el texto
        for (const [key, emoji] of Object.entries(emojiMap)) {
            if (lowerText.includes(key)) {
                return emoji;
            }
        }
        
        return '📌'; // Emoji por defecto
    }

    function addTodo() {
        const text = todoInput.value.trim();
        const startTime = startTimeInput.value;
        const endTime = endTimeInput.value;

        if (text !== '') {
            const newTodo = {
                id: Date.now(),
                text: text,
                startTime: startTime,
                endTime: endTime,
                completed: false,
                emoji: getEmoji(text),
                notified: false
            };
            todos.push(newTodo);
            saveAndRender();
            
            // Limpiar inputs
            todoInput.value = '';
            startTimeInput.value = '';
            endTimeInput.value = '';
        }
    }

    // Función para renderizar la lista
    function renderTodos() {
        todoList.innerHTML = '';
        todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = todo.completed ? 'completed' : '';
            
            // Contenedor principal del contenido de la tarea
            const contentDiv = document.createElement('div');
            contentDiv.className = 'task-content';
            contentDiv.addEventListener('click', () => toggleComplete(todo.id));

            // Texto principal con emoji
            const textSpan = document.createElement('span');
            textSpan.className = 'task-text';
            // Si ya tiene emoji guardado lo usa, si no (tareas viejas) lo calcula
            const emoji = todo.emoji || getEmoji(todo.text); 
            textSpan.textContent = `${emoji} ${todo.text}`;

            // Información de tiempo
            let timeString = '';
            if (todo.startTime) {
                timeString += `Inicio: ${todo.startTime}`;
                if (todo.endTime) {
                    timeString += ` - Fin: ${todo.endTime}`;
                } else {
                    timeString += ` (Indefinido)`;
                }
            } else if (todo.endTime) {
                timeString += `Fin: ${todo.endTime}`;
            }

            contentDiv.appendChild(textSpan);

            if (timeString) {
                const timeSpan = document.createElement('small');
                timeSpan.className = 'task-time';
                timeSpan.textContent = `🕒 ${timeString}`;
                contentDiv.appendChild(timeSpan);
            }
            
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Eliminar';
            deleteBtn.className = 'delete-btn';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteTodo(todo.id);
            });

            li.appendChild(contentDiv);
            li.appendChild(deleteBtn);
            todoList.appendChild(li);
        });
    }

    // Función para marcar como completada
    function toggleComplete(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        saveAndRender();
    }

    // Función para eliminar tarea
    function deleteTodo(id) {
        todos = todos.filter(todo => todo.id !== id);
        saveAndRender();
    }

    // Guardar en localStorage y renderizar
    function saveAndRender() {
        localStorage.setItem('todos', JSON.stringify(todos));
        renderTodos();
    }

    function checkReminders() {
        const now = new Date();
        const currentHour = String(now.getHours()).padStart(2, '0');
        const currentMinute = String(now.getMinutes()).padStart(2, '0');
        const currentTime = `${currentHour}:${currentMinute}`;

        todos.forEach(todo => {
            if (todo.startTime === currentTime && !todo.completed && !todo.notified) {
                showNotification(todo);
                todo.notified = true;
                saveAndRender();
            }
        });
    }

    function showNotification(todo) {
        if (Notification.permission === "granted") {
            new Notification("¡Es hora! ⏰", {
                body: `Es momento de: ${todo.text} ${todo.emoji || ''}`,
                icon: 'https://cdn-icons-png.flaticon.com/512/2693/2693507.png'
            });
        }
    }
});
