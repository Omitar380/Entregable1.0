// 1. Base de datos de preguntas: aquí se almacenan todas las preguntas, las opciones y el índice de la respuesta correcta.
const questions = [
    { q: "¿Qué significa HTML?", options: ["A) Hyper Trainer Marking Language", "B) Hyper Text Markup Language", "C) High Text Machine Language", "D) Home Tool Markup Language"], answer: 1 },
    { q: "¿Cuál lenguaje se usa para dar estilos a una página web?", options: ["A) Python", "B) Java", "C) CSS", "D) C#"], answer: 2 },
    { q: "¿Qué lenguaje permite la interactividad en una web?", options: ["A) HTML", "B) CSS", "C) JavaScript", "D) SQL"], answer: 2 },
    { q: "¿Qué significa CPU?", options: ["A) Central Process Unit", "B) Central Processing Unit", "C) Computer Personal Unit", "D) Control Processing User"], answer: 1 },
    { q: "¿Cuál es un sistema operativo?", options: ["A) Google", "B) Windows", "C) Intel", "D) Chrome"], answer: 1 },
    { q: "¿Qué empresa creó JavaScript?", options: ["A) Microsoft", "B) Apple", "C) Netscape", "D) IBM"], answer: 2 },
    { q: "¿Qué significa RAM?", options: ["A) Random Access Memory", "B) Read Access Memory", "C) Rapid Access Mode", "D) Run Access Machine"], answer: 0 },
    { q: "¿Cuál es un navegador web?", options: ["A) Linux", "B) Chrome", "C) Oracle", "D) Photoshop"], answer: 1 },
    { q: "¿Qué etiqueta se usa para un título grande en HTML?", options: ["A) <p>", "B) <title>", "C) <h1>", "D) <div>"], answer: 2 },
    { q: "¿Cuál símbolo se usa para comentarios en JavaScript?", options: ["A) <!-- -->", "B) //", "C) ##", "D) **"], answer: 1 }
];

// Mensajes aleatorios para mostrar al usuario cuando responde bien o mal.
const successMessages = ["¡Correcto! ", "Excelente respuesta ", "Muy bien ", "Genial, acertaste "];
const errorMessages = ["Respuesta incorrecta ", "Sigue intentando ", "Casi lo logras ", "No era esa opción "];

// Variables de estado globales que controlan el comportamiento del quiz.
let currentQuestionIndex = 0; // Índice de la pregunta actual.
let score = 0; // Puntaje acumulado.
let currentPointsPossible = 10; // Puntos posibles en la pregunta actual.
let timerInterval; // Guarda el interval del temporizador.
let timeLeft = 10; // Tiempo restante para responder.
let bestScore = localStorage.getItem('quizBestScore') || 0; // Mejor puntaje guardado.

// Referencias al DOM: elementos HTML que vamos a manipular.
const welcomeScreen = document.getElementById('welcome-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const bestScoreDisplay = document.getElementById('best-score-display');
const questionCounter = document.getElementById('question-counter');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const feedbackMessage = document.getElementById('feedback-message');
const btnNext = document.getElementById('btn-next');

const timeLeftDisplay = document.getElementById('time-left');
const btnExtraTime = document.getElementById('btn-extra-time');

// Mostrar el mejor puntaje guardado en la pantalla inicial.
bestScoreDisplay.textContent = bestScore;

// Event Listeners principales:
// 1) Inicia el quiz.
// 2) Avanza a la siguiente pregunta.
// 3) Reinicia la página para empezar de nuevo.
document.getElementById('btn-start').addEventListener('click', startQuiz);
document.getElementById('btn-next').addEventListener('click', loadNextQuestion);
document.getElementById('btn-restart').addEventListener('click', () => location.reload());

// El botón de tiempo extra suma segundos y reduce el puntaje posible de la pregunta.
btnExtraTime.addEventListener('click', () => {
    timeLeft += 20; // Se añade tiempo extra.
    currentPointsPossible = 5; // El puntaje máximo baja.
    btnExtraTime.disabled = true; // Solo puede usarse una vez por pregunta.
    timeLeftDisplay.textContent = timeLeft; // Actualiza el temporizador en pantalla.
});

// Inicia el quiz: oculta la pantalla de bienvenida y muestra la pantalla de preguntas.
function startQuiz() {
    welcomeScreen.classList.remove('active');
    welcomeScreen.classList.add('hidden');

    quizScreen.classList.remove('hidden');
    quizScreen.classList.add('active');

    currentQuestionIndex = 0;
    score = 0;
    loadQuestion();
}

// Carga y muestra la pregunta actual en el DOM.
function loadQuestion() {
    currentPointsPossible = 10; // Reinicia el puntaje de la pregunta.
    btnExtraTime.disabled = false; // Habilita el botón de tiempo extra.
    feedbackMessage.className = 'hidden'; // Oculta mensajes de la pregunta anterior.
    btnNext.classList.add('hidden'); // Oculta el botón siguiente.
    
    const currentQ = questions[currentQuestionIndex]; // Obtener pregunta actual.
    questionCounter.textContent = `Pregunta ${currentQuestionIndex + 1}/${questions.length}`;
    questionText.textContent = currentQ.q; // Coloca el texto de la pregunta.
    
    optionsContainer.innerHTML = ''; // Limpia las opciones anteriores.
    currentQ.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.textContent = option; // Pone el texto de la opción.
        button.classList.add('option-btn');
        button.onclick = () => checkAnswer(index, button); // Verifica la respuesta.
        optionsContainer.appendChild(button); // Inserta el botón en la página.
    });

    startTimer(); // Inicia el contador de tiempo.
}

// Inicia un contador de 10 segundos para cada pregunta.
function startTimer() {
    timeLeft = 10;
    timeLeftDisplay.textContent = timeLeft;
    clearInterval(timerInterval); // Asegura que no existan varios timers.

    timerInterval = setInterval(() => {
        timeLeft--;
        timeLeftDisplay.textContent = timeLeft;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timeOutPenalty(); // Si el tiempo termina, aplica penalización.
        }
    }, 1000);
}

// Si el tiempo se agota, muestra el mensaje, bloquea las opciones y muestra la respuesta correcta.
function timeOutPenalty() {
    feedbackMessage.textContent = "¡Tiempo agotado! ⏳";
    feedbackMessage.className = 'msg-error';
    btnExtraTime.disabled = true;
    disableOptions();
    showCorrectAnswer();
    btnNext.classList.remove('hidden');
}

// Comprueba si la respuesta elegida es correcta.
function checkAnswer(selectedIndex, buttonElement) {
    clearInterval(timerInterval); // Detiene el reloj al responder.
    btnExtraTime.disabled = true; // Evita usar tiempo extra después de responder.
    disableOptions(); // Bloquea todas las opciones.

    const currentQ = questions[currentQuestionIndex];
    const isCorrect = (selectedIndex === currentQ.answer); // Comparar índice seleccionado con el correcto.

    if (isCorrect) {
        buttonElement.classList.add('correct'); // Marca en verde la opción correcta.
        score += currentPointsPossible; // Suma puntos según si se usó el tiempo extra.
        const randomMsg = successMessages[Math.floor(Math.random() * successMessages.length)];
        feedbackMessage.textContent = `${randomMsg} (+${currentPointsPossible} pts)`;
        feedbackMessage.className = 'msg-success';
    } else {
        buttonElement.classList.add('incorrect'); // Marca en rojo la opción incorrecta.
        showCorrectAnswer(); // Muestra cuál era la respuesta correcta.
        const randomMsg = errorMessages[Math.floor(Math.random() * errorMessages.length)];
        feedbackMessage.textContent = `${randomMsg} (+0 pts)`;
        feedbackMessage.className = 'msg-error';
    }

    btnNext.classList.remove('hidden'); // Muestra el botón "Siguiente".
}

// Desactiva todos los botones de opción para que no se pueda cambiar la respuesta.
function disableOptions() {
    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach(btn => btn.disabled = true);
}

// Encuentra y resalta la opción correcta cuando el usuario falla o se agota el tiempo.
function showCorrectAnswer() {
    const correctIndex = questions[currentQuestionIndex].answer;
    const correctButton = optionsContainer.children[correctIndex];
    correctButton.classList.add('correct');
}

// Avanza a la siguiente pregunta o termina el quiz cuando ya no quedan preguntas.
function loadNextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        loadQuestion();
    } else {
        finishQuiz();
    }
}

// Termina el quiz y muestra la pantalla de resultados.
function finishQuiz() {
    quizScreen.classList.remove('active');
    quizScreen.classList.add('hidden');

    resultScreen.classList.remove('hidden');
    resultScreen.classList.add('active');
    
    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem('quizBestScore', bestScore); // Guarda el mejor puntaje en el navegador.
    }

    let level = "";
    let motivational = "";

    if (score >= 100) {
        level = "Experto";
        motivational = "¡Perfecto!";
    } else if (score >= 70) {
        level = "Avanzado";
        motivational = "Muy buen conocimiento";
    } else if (score >= 40) {
        level = "Intermedio";
        motivational = "Vas mejorando";
    } else {
        level = "Principiante";
        motivational = "Debes practicar más";
    }

    // Mostrar resultados finales en la pantalla de resultados.
    document.getElementById('final-score').textContent = score;
    document.getElementById('level-title').textContent = `Nivel: ${level}`;
    document.getElementById('motivational-message').textContent = motivational;
}
