// --- STATE MANAGEMENT ---
let userName = '';
let timerInterval;
let timeRemaining = 1500; // Default: 25 menit
let isRunning = false;
let todos = [];
let notes = []; 

// --- A. INITIAL LOAD & SCREEN TRANSITIONS ---

document.addEventListener('DOMContentLoaded', () => {
    // 1. Tampilkan Loading Screen selama 1.5 detik
    setTimeout(() => {
        document.getElementById('loadingScreen').classList.add('hidden'); 
        
        const savedName = localStorage.getItem('studyBloomUserName');
        if (savedName) {
            userName = savedName;
            document.getElementById('userNameDisplay').textContent = userName;
            document.getElementById('dashboard').classList.remove('hidden');
        } else {
            document.getElementById('nameInputScreen').classList.remove('hidden');
        }
        
        // 2. Load semua data dari LocalStorage
        loadTodos();
        loadNotes(); 
        loadMood();
        updateTimerDisplay();
        
        // 3. Load Quotes atau tampilkan yang acak
        const motivationalQuoteElement = document.getElementById('motivationalQuote'); 
        const savedQuote = localStorage.getItem('studyBloomQuote');
        if (savedQuote) {
            motivationalQuoteElement.textContent = savedQuote;
        } else {
            displayRandomQuote(); 
        }
    }, 1500);
});

function saveNameAndGoToDashboard() {
    const inputElement = document.getElementById('userNameInput');
    const name = inputElement.value.trim();

    if (name) {
        userName = name;
        localStorage.setItem('studyBloomUserName', userName);
        document.getElementById('userNameDisplay').textContent = userName;
        
        document.getElementById('nameInputScreen').classList.add('hidden');
        document.getElementById('dashboard').classList.remove('hidden');
    } else {
        alert('Mohon masukkan nama Anda.');
    }
}

// --- B. THEME TOGGLE ---
function toggleTheme() {
    const body = document.body;
    body.classList.toggle('blue-theme');
    const currentTheme = body.classList.contains('blue-theme') ? 'blue' : 'pink';
    localStorage.setItem('studyBloomTheme', currentTheme);
}

if (localStorage.getItem('studyBloomTheme') === 'blue') {
    document.body.classList.add('blue-theme');
}


// --- C. FOCUS TIMER LOGIC ---
const timerDisplay = document.getElementById('timerDisplay');
const startButton = document.getElementById('startButton');
const pauseButton = document.getElementById('pauseButton');
const resetButton = document.getElementById('resetButton');
const timerOptions = document.querySelector('.timer-options');

function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    timerDisplay.textContent = 
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;
    startButton.disabled = true;
    pauseButton.disabled = false;
    
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();

        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            isRunning = false;
            startButton.disabled = false;
            alert('Waktu Fokus Selesai! Saatnya istirahat sebentar.'); 
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    startButton.disabled = false;
    pauseButton.disabled = true;
}

function resetTimer() {
    pauseTimer();
    const activeTimeElement = document.querySelector('.timer-options button.active');
    const activeTime = activeTimeElement ? activeTimeElement.dataset.time : '25'; 
    timeRemaining = parseInt(activeTime) * 60;
    updateTimerDisplay();
}

startButton.addEventListener('click', startTimer);
pauseButton.addEventListener('click', pauseTimer);
resetButton.addEventListener('click', resetTimer);

timerOptions.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON') {
        resetTimer(); 
        document.querySelectorAll('.timer-options button').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        const newTime = parseInt(e.target.dataset.time);
        timeRemaining = newTime * 60;
        updateTimerDisplay();
    }
});


// --- D. TO-DO LIST LOGIC ---

const todoListElement = document.getElementById('todoList');

function saveTodos() {
    localStorage.setItem('studyBloomTodos', JSON.stringify(todos));
}

function loadTodos() {
    const savedTodos = localStorage.getItem('studyBloomTodos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
        renderTodos();
    }
}

function renderTodos() {
    todoListElement.innerHTML = ''; 
    
    todos.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    todos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.className = todo.completed ? 'done' : '';
        li.innerHTML = `
            <input type="checkbox" ${todo.completed ? 'checked' : ''} 
                   onclick="toggleTodoCompletion(${index})">
            <span>${todo.text}</span>
            <small>(${formatDate(todo.deadline)})</small>
            <button onclick="deleteTodo(${index})">❌</button> 
        `;
        todoListElement.appendChild(li);
    });
}

function addTodo() {
    const input = document.getElementById('todoInput');
    const deadlineInput = document.getElementById('todoDeadline');
    const text = input.value.trim();
    const deadline = deadlineInput.value;

    if (text && deadline) {
        todos.push({
            text: text,
            deadline: deadline,
            completed: false
        });
        input.value = '';
        renderTodos();
        saveTodos();
    } else {
        alert('Mohon isi tugas dan deadline!');
    }
}

function toggleTodoCompletion(index) {
    todos[index].completed = !todos[index].completed;
    renderTodos();
    saveTodos();
}

function deleteTodo(index) {
    if (confirm(`Yakin ingin menghapus tugas "${todos[index].text}"?`)) {
        todos.splice(index, 1);
        renderTodos();
        saveTodos();
    }
}

function formatDate(dateString) {
    const today = new Date().toDateString();
    const todoDate = new Date(dateString).toDateString();
    
    if (today === todoDate) {
        return 'Hari Ini';
    } else {
        return dateString;
    }
}

// --- E. MINI NOTE LOGIC ---

const noteInput = document.getElementById('noteInput');
const notesListContainer = document.getElementById('notesListContainer');

function saveNotes() {
    localStorage.setItem('studyBloomNotes', JSON.stringify(notes));
}

function loadNotes() {
    const savedNotes = localStorage.getItem('studyBloomNotes');
    if (savedNotes) {
        notes = JSON.parse(savedNotes);
        renderNotes();
    }
}

function renderNotes() {
    notesListContainer.innerHTML = '';
    notes.forEach((note, index) => {
        const div = document.createElement('div');
        div.innerHTML = `
            <span>${note}</span>
            <button onclick="deleteNote(${index})" style="padding: 2px 5px;">🗑️</button>
        `;
        notesListContainer.appendChild(div);
    });
}

function addNote() {
    const text = noteInput.value.trim();
    if (text) {
        notes.push(text);
        noteInput.value = '';
        renderNotes();
        saveNotes();
    } else {
        alert('Catatan tidak boleh kosong!');
    }
}

function deleteNote(index) {
    notes.splice(index, 1);
    renderNotes();
    saveNotes();
}


// --- F. MOOD TRACKER LOGIC ---

const moodIcons = document.querySelectorAll('.mood-icon');
const moodDescription = document.getElementById('moodDescription');

const moodMessages = {
    'senang': { desc: "Hari yang cerah! Semangat belajar tak terbatas. ✨", color: "green" },
    'tenang': { desc: "Fokus dan damai. Ini waktu terbaik untuk menyerap ilmu. 🌿", color: "blue" },
    'sedih': { desc: "Wajar merasa berat. Beri diri Anda jeda, besok kita coba lagi. 🌧️", color: "orange" },
    'lelah': { desc: "Istirahat sejenak adalah kunci. Tubuh dan pikiran butuh diisi ulang. 😴", color: "red" }
};

function loadMood() {
    const savedMood = localStorage.getItem('studyBloomMood');
    if (savedMood) {
        selectMood(savedMood, false); 
    }
}

function selectMood(mood, save = true) {
    moodIcons.forEach(icon => {
        icon.classList.remove('selected');
        if (icon.dataset.mood === mood) {
            icon.classList.add('selected');
        }
    });

    const message = moodMessages[mood];
    moodDescription.textContent = message.desc;
    moodDescription.style.color = message.color;

    if (save) {
        localStorage.setItem('studyBloomMood', mood);
    }
}

moodIcons.forEach(icon => {
    icon.addEventListener('click', () => {
        selectMood(icon.dataset.mood);
    });
});


// --- G. QUOTES MOTIVASI LOGIC ---

const motivationalQuoteElement = document.getElementById('motivationalQuote');

const motivationalQuotes = [
    "Jadikan keraguan sebagai bahan bakar, bukan rem. Anda lebih kuat dari yang Anda pikirkan!",
    "Belajar hari ini, merayakan besok. Setiap menit fokus adalah investasi masa depan.",
    "Bintang tidak akan bersinar tanpa kegelapan. Tantangan adalah proses Anda menjadi lebih cemerlang.",
    "Kemajuan, bukan kesempurnaan. Setiap langkah kecil tetaplah sebuah kemenangan.",
    "Fokus 25 menit jauh lebih baik daripada panik 2 jam. Mulai saja sekarang!",
    "Ingat mengapa Anda memulai. Semangat itu ada di dalam diri Anda!"
];

function displayRandomQuote() {
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    motivationalQuoteElement.textContent = motivationalQuotes[randomIndex];
    localStorage.setItem('studyBloomQuote', motivationalQuotes[randomIndex]);
}


// --- H. HABIT TRACKER LOGIC (Hujan Bunga) ---

document.querySelectorAll('.habit-list input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', (e) => {
        if (e.target.checked) {
            showFlowerShower(e.target.closest('.card'));
        }
    });
});

function showFlowerShower(targetCard) {
    const cardRect = targetCard.getBoundingClientRect();

    for (let i = 0; i < 15; i++) {
        const flower = document.createElement('div');
        const items = ['🌸', '🌼', '⭐', '🐰']; 
        flower.textContent = items[Math.floor(Math.random() * items.length)]; 
        flower.classList.add('falling-flower');
        
        const x = Math.random() * cardRect.width;
        
        flower.style.position = 'absolute';
        flower.style.left = `${x}px`;
        flower.style.top = `-20px`; 
        flower.style.fontSize = `${Math.random() * 1.5 + 0.8}rem`;
        flower.style.animationDelay = `${Math.random() * 0.5}s`; 

        targetCard.appendChild(flower);

        setTimeout(() => {
            flower.remove();
        }, 3000); 
    }
}


// --- I. CALCULATOR LOGIC (Fungsional) ---

const calcDisplay = document.getElementById('calcDisplay');
const calcButtons = document.querySelectorAll('.calc-btn');
let currentInput = '0';
let operator = null;
let firstOperand = null;
let waitingForSecondOperand = false;

calcButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        const value = e.target.dataset.value;
        if (value) handleInput(value);
    });
});

function handleInput(value) {
    if (value === 'C') {
        currentInput = '0';
        operator = null;
        firstOperand = null;
        waitingForSecondOperand = false;
    } else if (value === '=') {
        if (firstOperand !== null && operator !== null && !waitingForSecondOperand) {
            const result = calculate(firstOperand, parseFloat(currentInput), operator);
            currentInput = String(result);
            firstOperand = null;
            operator = null;
        }
    } else if (['+', '-', '*', '/'].includes(value)) {
        if (firstOperand === null) {
            firstOperand = parseFloat(currentInput);
        } else if (operator) {
            const result = calculate(firstOperand, parseFloat(currentInput), operator);
            currentInput = String(result);
            firstOperand = result;
        }
        operator = value;
        waitingForSecondOperand = true;
    } else if (value === '.') {
        if (!currentInput.includes('.')) {
            currentInput += '.';
        }
    } else {
        if (waitingForSecondOperand) {
            currentInput = value;
            waitingForSecondOperand = false;
        } else {
            currentInput = currentInput === '0' ? value : currentInput + value;
        }
    }

    calcDisplay.value = currentInput;
}

function calculate(op1, op2, op) {
    op1 = parseFloat(op1);
    op2 = parseFloat(op2);
    if (op === '+') return op1 + op2;
    if (op === '-') return op1 - op2;
    if (op === '*') return op1 * op2;
    if (op === '/') {
        return op2 === 0 ? 'Error' : op1 / op2;
    }
    return op2;
}