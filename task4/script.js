var secretNumber = "";
var attempts = 0;
var guesses = [];
var gameOver = false;

var guessInput = document.getElementById("guessInput");
var checkBtn = document.getElementById("checkBtn");
var newGameBtn = document.getElementById("newGameBtn");
var messageDiv = document.getElementById("message");
var attemptsSpan = document.getElementById("attemptsCount");
var historyList = document.getElementById("historyList");

function renderHistory() {
    historyList.innerHTML = "";

    for (var i = 0; i < guesses.length; i++) {
        var item = guesses[i];
        var li = document.createElement("li");

        for (var j = 0; j < item.guess.length; j++) {
            var digitSpan = document.createElement("span");
            digitSpan.textContent = item.guess[j];
            digitSpan.className = "digit digit-" + item.digitStatus[j];
            li.appendChild(digitSpan);
        }

        var resultSpan = document.createElement("span");
        resultSpan.className = "result-text";
        resultSpan.textContent = item.bulls + " быков, " + item.cows + " коров";
        li.appendChild(resultSpan);

        historyList.appendChild(li);
    }
}

function clearMessage() {
    messageDiv.textContent = "";
    messageDiv.className = "";
}

function startNewGame() {
    secretNumber = generateSecretNumber();
    attempts = 0;
    guesses = [];
    gameOver = false;

    attemptsSpan.textContent = attempts;
    clearMessage();
    guessInput.value = "";
    guessInput.disabled = false;
    checkBtn.disabled = false;

    renderHistory();

    console.log("Загаданное число (для проверки): " + secretNumber);
}

guessInput.addEventListener("input", function () {
    clearMessage();
});

checkBtn.addEventListener("click", function () {
    if (gameOver) {
        return;
    }

    var guess = guessInput.value;

    if (!isValidInput(guess)) {
        messageDiv.textContent = "Введи ровно 4 разные цифры!";
        messageDiv.className = "error";
        return;
    }

    attempts = attempts + 1;
    attemptsSpan.textContent = attempts;

    var result = countBullsAndCows(secretNumber, guess);

    guesses.push({
        guess: guess,
        bulls: result.bulls,
        cows: result.cows,
        digitStatus: result.digitStatus
    });

    renderHistory();
    clearMessage();

    if (result.bulls === 4) {
        messageDiv.textContent = "Победа! Угадано за " + attempts + " попыток";
        messageDiv.className = "win";
        gameOver = true;
        guessInput.disabled = true;
        checkBtn.disabled = true;
    }

    guessInput.value = "";
});

newGameBtn.addEventListener("click", function () {
    startNewGame();
});

startNewGame();
