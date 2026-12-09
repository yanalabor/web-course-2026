function generateSecretNumber() {
    var digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
    var result = "";

    for (var i = 0; i < 4; i++) {
        var randomIndex = Math.floor(Math.random() * digits.length);
        result = result + digits[randomIndex];
        digits.splice(randomIndex, 1);
    }

    return result;
}

function isValidInput(value) {
    if (value.length !== 4) {
        return false;
    }

    for (var i = 0; i < value.length; i++) {
        var char = value[i];
        if (char < "0" || char > "9") {
            return false;
        }
    }

    for (var i = 0; i < value.length; i++) {
        for (var j = 0; j < value.length; j++) {
            if (i !== j && value[i] === value[j]) {
                return false;
            }
        }
    }

    return true;
}

function countBullsAndCows(secret, guess) {
    var bulls = 0;
    var cows = 0;
    var digitStatus = [];

    for (var i = 0; i < 4; i++) {
        if (guess[i] === secret[i]) {
            bulls = bulls + 1;
            digitStatus.push("bull");
        } else if (secret.indexOf(guess[i]) !== -1) {
            cows = cows + 1;
            digitStatus.push("cow");
        } else {
            digitStatus.push("miss");
        }
    }

    return { bulls: bulls, cows: cows, digitStatus: digitStatus };
}

if (typeof module !== "undefined") {
    module.exports = {
        generateSecretNumber,
        isValidInput,
        countBullsAndCows
    };
}