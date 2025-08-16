// Wheel of Fortune Team Game JS (Dark Mode)
const phraseContainer = document.getElementById('phrase-container');
const buzzIndicator = document.getElementById('buzz-indicator');
const scoreA = document.getElementById('scoreA');
const scoreB = document.getElementById('scoreB');
const scoreC = document.getElementById('scoreC');
const checkBtn = document.getElementById('check-btn');
const xBtn = document.getElementById('x-btn');
const categoryForm = document.getElementById('category-form');
const categorySelect = document.getElementById('category-select');
const answerNumberSelect = document.getElementById('answer-number-select');
let currentWord = '';
let revealed = [];
let buzzLocked = false;
let scores = {A: 0, B: 0, C: 0};
let buzzedTeam = null;
// Pause button and state declared once
const pauseBtn = document.getElementById('pause-btn');
const fastBtn = document.getElementById('fast-btn');
let isPaused = false;
let fastMode = false;

if (categoryForm) {
    // Space bar shortcut for pause
    window.addEventListener('keydown', function(e) {
        if (e.code === 'Space' && pauseBtn && pauseBtn.style.display !== 'none') {
            e.preventDefault();
            pauseBtn.click();
        }
    });
    categoryForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const cat = categorySelect.value;
        const answerNum = answerNumberSelect.value;
        if (!cat || !answerNum) return;
        const res = await fetch(`get_word.php?cat=${encodeURIComponent(cat)}`);
        const data = await res.json();
        // data.words should be an array of answers
        if (Array.isArray(data.words)) {
            // Use the selected answer number (1-based)
            const idx = parseInt(answerNum, 10) - 1;
            if (idx >= 0 && idx < data.words.length) {
                currentWord = data.words[idx];
                startRound(currentWord);
            }
        } else {
            // fallback for old API: just use data.word
            currentWord = data.word;
            startRound(currentWord);
        }
    });

    // When category changes, fetch answers and populate answer number select
    categorySelect.addEventListener('change', async function() {
        const cat = categorySelect.value;
        answerNumberSelect.innerHTML = '<option value="">Select Answer Number</option>';
        if (!cat) return;
        const res = await fetch(`get_word.php?cat=${encodeURIComponent(cat)}`);
        const data = await res.json();
        let answers = [];
        if (Array.isArray(data.words)) {
            answers = data.words;
        } else if (typeof data.word === 'string') {
            answers = [data.word];
        }
        for (let i = 0; i < answers.length; i++) {
            const opt = document.createElement('option');
            opt.value = (i + 1).toString();
            opt.textContent = (i + 1).toString();
            answerNumberSelect.appendChild(opt);
        }
    });
}


function startRound(phrase) {
    // Disable Start button at start of round
    const startBtn = document.getElementById('start-btn');
    if (startBtn) startBtn.disabled = true;
    // Show pause button
    if (pauseBtn) {
        pauseBtn.style.display = '';
        pauseBtn.textContent = 'Pause';
        isPaused = false;
        pauseBtn.onclick = function() {
            isPaused = !isPaused;
            pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
            const roundIndicator = document.getElementById('round-indicator');
            if (isPaused) {
                if (roundIndicator) {
                    roundIndicator.textContent = 'Round is Paused';
                    roundIndicator.style.color = '#fff';
                    roundIndicator.style.background = '#ffc107'; // yellow
                }
                if (fastBtn) fastBtn.style.display = 'none';
            } else {
                if (roundIndicator) {
                    roundIndicator.textContent = 'Round in progress...';
                    roundIndicator.style.color = '#fff';
                    roundIndicator.style.background = '#ff4d4f'; // soft red
                }
                if (fastBtn) fastBtn.style.display = '';
            }
        };
    }
    // Show Fast Forward button at start of round
    if (fastBtn) {
        fastBtn.style.display = '';
        fastBtn.textContent = 'Fast Forward';
        fastMode = false;
        fastBtn.onclick = function() {
            fastMode = true;
            fastBtn.style.display = 'none';
        };
    }
    // Visual indicator for round status
    const roundIndicator = document.getElementById('round-indicator');
    if (roundIndicator) {
        roundIndicator.textContent = 'Round in progress...';
        roundIndicator.style.color = '#fff';
        roundIndicator.style.background = '#ff4d4f'; // soft red
    }
    // Disable selection boxes at start of round
    if (categorySelect) categorySelect.disabled = true;
    if (answerNumberSelect) answerNumberSelect.disabled = true;
    phraseContainer.innerHTML = '';
    buzzIndicator.textContent = '';
    if (typeof checkBtn !== 'undefined' && checkBtn) checkBtn.disabled = true;
    if (typeof xBtn !== 'undefined' && xBtn) xBtn.disabled = true;
    buzzLocked = false;
    buzzedTeam = null;

    if (!phrase || typeof phrase !== 'string') {
        buzzIndicator.textContent = 'No answer found.';
        return;
    }

    // Split phrase into words, filter out empty (from double spaces)
    const words = phrase.split(' ').filter(w => w.length > 0);
    const origWords = words.map(w => w.split(''));
    // Scramble each word's letters, but keep punctuation fixed
    const isPunct = ch => /[.,'"-]/.test(ch);
    const scrambledWords = origWords.map(arr => {
        // Find indices of non-punctuation
        let letterIndices = arr.map((ch, idx) => isPunct(ch) ? -1 : idx).filter(idx => idx !== -1);
        let scrambled = [...arr];
        // Shuffle only non-punctuation
        let toShuffle = letterIndices.map(idx => arr[idx]);
        toShuffle = shuffleWord(toShuffle);
        let sIdx = 0;
        for (let i = 0; i < arr.length; i++) {
            if (!isPunct(arr[i])) {
                scrambled[i] = toShuffle[sIdx++];
            }
        }
        return scrambled;
    });

    // Render boxes, showing punctuation immediately
    let allBoxes = [];
    scrambledWords.forEach((letters, wIdx) => {
        const wordDiv = document.createElement('div');
        wordDiv.className = 'word';
        letters.forEach((ch, lIdx) => {
            const box = document.createElement('div');
            if (isPunct(ch)) {
                box.className = 'letter-box revealed';
                box.textContent = ch;
            } else {
                box.className = 'letter-box unrevealed';
                box.textContent = '';
            }
            wordDiv.appendChild(box);
            allBoxes.push({box, wIdx, lIdx});
        });
        phraseContainer.appendChild(wordDiv);
    });

    // Reveal scrambled letters one by one in random order within each word, skipping punctuation
    let revealList = [];
    scrambledWords.forEach((letters, wIdx) => {
        // For each word, create a shuffled order of indices for non-punctuation
        let indices = Array.from({length: letters.length}, (_, i) => i).filter(i => !isPunct(letters[i]));
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        indices.forEach(lIdx => {
            revealList.push({wIdx, lIdx, ch: letters[lIdx]});
        });
    });
    // Shuffle the revealList so that words are interleaved, but only random within each word
    for (let i = revealList.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [revealList[i], revealList[j]] = [revealList[j], revealList[i]];
    }
    let revealedMap = scrambledWords.map(arr => Array(arr && arr.length ? arr.length : 0).fill(false));
    let revealIdx = 0;
    function revealNext() {
        if (isPaused) {
            setTimeout(revealNext, fastMode ? 50 : 300);
            return;
        }
        let revealedThisRound = 0;
        while (revealIdx < revealList.length && revealedThisRound < 2) {
            const {wIdx, lIdx, ch} = revealList[revealIdx];
            if (!revealedMap[wIdx][lIdx]) {
                const wordDiv = phraseContainer.querySelectorAll('.word')[wIdx];
                const box = wordDiv.querySelectorAll('.letter-box')[lIdx];
                box.textContent = ch.toUpperCase();
                box.classList.remove('unrevealed');
                box.classList.add('revealed');
                revealedMap[wIdx][lIdx] = true;
                revealedThisRound++;
            }
            revealIdx++;
        }
        if (revealIdx < revealList.length) {
            setTimeout(revealNext, fastMode ? 100 : 1500);
        } else {
            setTimeout(() => animateToCorrect(allBoxes, scrambledWords, origWords), fastMode ? 100 : 1500);
        }
    }
    revealNext();
}

function shuffleWord(arr) {
    arr = [...arr];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function animateToCorrect(allBoxes, scrambledWords, origWords) {
    // ...existing code...
    // For each word, animate swaps to correct order
    let finishedCount = 0;
    const roundIndicator = document.getElementById('round-indicator');
    scrambledWords.forEach((scrambled, wIdx) => {
        const correct = origWords[wIdx];
        let interval = setInterval(() => {
            if (isPaused) return;
            let i = 0;
            while (i < scrambled.length && scrambled[i] === correct[i]) i++;
            if (i >= scrambled.length) {
                clearInterval(interval);
                // Reveal all letters visually
                revealWord(wIdx, correct);
                finishedCount++;
                // If all words are finished, re-enable selection boxes
                if (finishedCount === scrambledWords.length) {
                    if (categorySelect) categorySelect.disabled = false;
                    if (answerNumberSelect) answerNumberSelect.disabled = false;
                    const startBtn = document.getElementById('start-btn');
                    if (startBtn) startBtn.disabled = false;
                    if (roundIndicator) {
                        roundIndicator.textContent = 'Ready for new round!';
                        roundIndicator.style.color = '#007bff'; // blue
                        roundIndicator.style.background = '#e3f0ff'; // light blue
                    }
                    if (pauseBtn) pauseBtn.style.display = 'none';
                    if (fastBtn) fastBtn.style.display = 'none';
                }
                return;
            }
            // Find where the correct letter is
            let j = scrambled.indexOf(correct[i], i + 1);
            if (j === -1) j = i;
            // Swap in scrambled
            [scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]];
            // Swap in DOM
            const wordDiv = phraseContainer.querySelectorAll('.word')[wIdx];
            const boxes = wordDiv.querySelectorAll('.letter-box');
            // Animate swap
            boxes[i].classList.add('swap');
            boxes[j].classList.add('swap');
            setTimeout(() => {
                boxes[i].textContent = scrambled[i].toUpperCase();
                boxes[j].textContent = scrambled[j].toUpperCase();
                boxes[i].classList.remove('swap');
                boxes[j].classList.remove('swap');
            }, fastMode ? 50 : 250);
        }, fastMode ? 100 : 1500);
    });
}

function revealWord(wIdx, correct) {
    const wordDiv = phraseContainer.querySelectorAll('.word')[wIdx];
    const boxes = wordDiv.querySelectorAll('.letter-box');
    boxes.forEach((box, i) => {
        box.classList.remove('unrevealed');
        box.classList.add('revealed');
        box.textContent = correct[i].toUpperCase();
    });
}

function revealLetter(index, letter) {
    const box = document.querySelectorAll('.letter-box')[index];
    box.classList.remove('unrevealed');
    box.classList.add('revealed');
    box.textContent = letter.toUpperCase();
}


window.addEventListener('keydown', function(e) {
    // Host controls: Add/subtract points directly
    switch (e.key.toLowerCase()) {
        case '1':
            scores.A++;
            updateScores();
            buzzIndicator.textContent = 'Team A gets a point!';
            break;
        case 'q':
            if (scores.A > 0) scores.A--;
            updateScores();
            buzzIndicator.textContent = 'Team A loses a point!';
            break;
        case '2':
            scores.B++;
            updateScores();
            buzzIndicator.textContent = 'Team B gets a point!';
            break;
        case 'w':
            if (scores.B > 0) scores.B--;
            updateScores();
            buzzIndicator.textContent = 'Team B loses a point!';
            break;
        case '3':
            scores.C++;
            updateScores();
            buzzIndicator.textContent = 'Team C gets a point!';
            break;
        case 'e':
            if (scores.C > 0) scores.C--;
            updateScores();
            buzzIndicator.textContent = 'Team C loses a point!';
            break;
    }
});

function buzz(team) {
    buzzLocked = true;
    buzzedTeam = team;
    buzzIndicator.textContent = `Team ${team} buzzed in!`;
    checkBtn.disabled = false;
    xBtn.disabled = false;
}

// Check and X buttons are disabled; no functionality

function updateScores() {
    scoreA.textContent = scores.A;
    scoreB.textContent = scores.B;
    scoreC.textContent = scores.C;
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}
