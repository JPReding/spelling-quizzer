// 3rd Grade Spelling Quizzer Logic

const state = {
  selectedLists: new Set([1]),
  quizWords: [],
  currentIndex: 0,
  attemptsOnCurrent: 0,
  stars: 0,
  streak: 0,
  bestStreak: 0,
  firstTryCorrect: 0,
  missedWords: [],
  isRecognizing: false
};

// DOM Elements
const setupView = document.getElementById("setupView");
const quizView = document.getElementById("quizView");
const summaryView = document.getElementById("summaryView");
const statsBar = document.getElementById("statsBar");

const listsGrid = document.getElementById("listsGrid");
const selectedSummary = document.getElementById("selectedSummary");
const startQuizBtn = document.getElementById("startQuizBtn");
const shuffleToggle = document.getElementById("shuffleToggle");
const slowToggle = document.getElementById("slowToggle");
const autoSpeakToggle = document.getElementById("autoSpeakToggle");

const starsCount = document.getElementById("starsCount");
const streakCount = document.getElementById("streakCount");
const currentIndexEl = document.getElementById("currentIndex");
const totalWordsEl = document.getElementById("totalWords");
const currentListBadge = document.getElementById("currentListBadge");
const progressFill = document.getElementById("progressFill");

const speakWordBtn = document.getElementById("speakWordBtn");
const speakSentenceBtn = document.getElementById("speakSentenceBtn");
const posHintBadge = document.getElementById("posHintBadge");
const sentencePreview = document.getElementById("sentencePreview");
const spellingInput = document.getElementById("spellingInput");
const checkBtn = document.getElementById("checkBtn");
const micBtn = document.getElementById("micBtn");
const micBtnText = document.getElementById("micBtnText");

const feedbackBox = document.getElementById("feedbackBox");
const feedbackMessage = document.getElementById("feedbackMessage");
const feedbackHint = document.getElementById("feedbackHint");
const feedbackActions = document.getElementById("feedbackActions");

// Initialize List Grid (1-66)
function initListsGrid() {
  listsGrid.innerHTML = "";
  for (let i = 1; i <= 66; i++) {
    const chip = document.createElement("div");
    chip.className = "list-chip" + (state.selectedLists.has(i) ? " selected" : "");
    chip.textContent = `List ${i}`;
    chip.dataset.listNum = i;
    chip.addEventListener("click", () => toggleList(i, chip));
    listsGrid.appendChild(chip);
  }
  updateSelectedSummary();
}

function toggleList(num, chipEl) {
  if (state.selectedLists.has(num)) {
    state.selectedLists.delete(num);
    chipEl.classList.remove("selected");
  } else {
    state.selectedLists.add(num);
    chipEl.classList.add("selected");
  }
  updateSelectedSummary();
}

function updateSelectedSummary() {
  let wordCount = 0;
  state.selectedLists.forEach((num) => {
    if (RAW_LISTS[num]) wordCount += RAW_LISTS[num].length;
  });
  const listCount = state.selectedLists.size;
  selectedSummary.textContent = `${listCount} ${listCount === 1 ? "list" : "lists"} selected (${wordCount} words)`;
  startQuizBtn.disabled = wordCount === 0;
}

// Quick Actions
document.getElementById("selectAllBtn").addEventListener("click", () => {
  for (let i = 1; i <= 66; i++) state.selectedLists.add(i);
  initListsGrid();
});

document.getElementById("clearAllBtn").addEventListener("click", () => {
  state.selectedLists.clear();
  initListsGrid();
});

document.querySelectorAll("[data-range]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const [start, end] = btn.dataset.range.split("-").map(Number);
    state.selectedLists.clear();
    for (let i = start; i <= end; i++) state.selectedLists.add(i);
    initListsGrid();
  });
});

// Speech Synthesis
let selectedVoice = null;
function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  const voices = window.speechSynthesis.getVoices();
  selectedVoice =
    voices.find((v) => v.name.includes("Google US English")) ||
    voices.find((v) => v.name.includes("Google") && v.lang.startsWith("en")) ||
    voices.find((v) => v.name.includes("Ava") && v.name.includes("Premium")) ||
    voices.find((v) => v.name.includes("Ava")) ||
    voices.find((v) => v.lang === "en-US" && (v.name.includes("Premium") || v.name.includes("Enhanced"))) ||
    voices.find((v) => v.lang === "en-US" && v.localService) ||
    voices.find((v) => v.lang.startsWith("en-US")) ||
    voices.find((v) => v.lang.startsWith("en")) ||
    voices[0] ||
    null;
}
if ("speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

// Common homophones / context-dependent words from Lists 1-66
const HOMOPHONES = new Set([
  "eight", "ate", "weather", "whether", "whole", "hole",
  "too", "two", "to", "their", "knew", "know",
  "due", "dew", "sail", "sale", "waist", "waste",
  "wait", "weight", "weigh", "wear", "piece", "peace",
  "tails", "tales", "coarse", "course", "lose", "loose",
  "lie", "lying", "tear (n.)", "tear (v.)", "minute (n.)", "minute (adj)",
  "present (n.)", "present (v.)", "excuse (n.)", "excuse (v.)",
  "progress (n.)", "progress (v.)", "vary", "very", "sum", "break", "broke"
]);

let speechSequenceTimer = null;

function cancelSpeechSequence() {
  if (speechSequenceTimer) {
    clearTimeout(speechSequenceTimer);
    speechSequenceTimer = null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  speakWordBtn.classList.remove("speaking");
  speakSentenceBtn.classList.remove("speaking");
}

function speakText(text, isSlow = false, activeBtn = null, onEndCallback = null) {
  if (!("speechSynthesis" in window)) return;
  // Stop the microphone if it's listening so it doesn't hear the computer's own voice
  if (state.isRecognizing && activeRecognition) {
    activeRecognition.abort();
  }
  cancelSpeechSequence();
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
  const utterance = new SpeechSynthesisUtterance(text);
  if (selectedVoice) utterance.voice = selectedVoice;
  utterance.lang = "en-US";
  utterance.rate = isSlow ? 0.65 : 0.9;
  utterance.pitch = 1.05;
  utterance.volume = 1.0;
  if (activeBtn) {
    utterance.onstart = () => activeBtn.classList.add("speaking");
    utterance.onerror = () => activeBtn.classList.remove("speaking");
  }
  utterance.onend = () => {
    if (activeBtn) activeBtn.classList.remove("speaking");
    if (onEndCallback) onEndCallback();
  };
  window.speechSynthesis.speak(utterance);
}

function speakWordAndSentence(item, isSlow = false) {
  const blanked = item.sentence.replace(new RegExp(`\\b${escapeRegExp(item.word)}\\b`, "gi"), "_____");
  sentencePreview.textContent = `"${blanked}"`;
  sentencePreview.style.display = "block";
  speakText(item.word, isSlow, speakWordBtn, () => {
    speechSequenceTimer = setTimeout(() => {
      speechSequenceTimer = null;
      speakText(item.sentence, isSlow, speakSentenceBtn);
    }, 650);
  });
}

// Start Quiz
startQuizBtn.addEventListener("click", () => {
  const words = [];
  const sortedLists = Array.from(state.selectedLists).sort((a, b) => a - b);
  sortedLists.forEach((listNum) => {
    RAW_LISTS[listNum].forEach((raw) => {
      words.push({
        ...parseWordEntry(raw),
        listNum
      });
    });
  });

  if (shuffleToggle.checked) {
    for (let i = words.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [words[i], words[j]] = [words[j], words[i]];
    }
  }

  startQuizWithWords(words);
});

function startQuizWithWords(words) {
  state.quizWords = words;
  state.currentIndex = 0;
  state.stars = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.firstTryCorrect = 0;
  state.missedWords = [];

  setupView.style.display = "none";
  summaryView.style.display = "none";
  quizView.style.display = "block";
  statsBar.style.display = "flex";

  updateStats();
  loadCurrentWord();
}

function updateStats() {
  starsCount.textContent = state.stars;
  streakCount.textContent = state.streak;
}

function loadCurrentWord() {
  const item = state.quizWords[state.currentIndex];
  state.attemptsOnCurrent = 0;

  currentIndexEl.textContent = state.currentIndex + 1;
  totalWordsEl.textContent = state.quizWords.length;
  currentListBadge.textContent = `List ${item.listNum}`;
  progressFill.style.width = `${(state.currentIndex / state.quizWords.length) * 100}%`;

  if (item.hint) {
    posHintBadge.textContent = `Part of speech: ${item.hint}`;
    posHintBadge.style.display = "inline-block";
  } else {
    posHintBadge.style.display = "none";
  }

  sentencePreview.style.display = "none";
  sentencePreview.textContent = "";

  spellingInput.value = "";
  spellingInput.disabled = false;
  checkBtn.disabled = false;
  feedbackBox.style.display = "none";
  focusInputIfAllowed();

  if (autoSpeakToggle.checked) {
    speechSequenceTimer = setTimeout(() => {
      speechSequenceTimer = null;
      speakWordAndSentence(item, slowToggle.checked);
    }, 250);
  }
}

speakWordBtn.addEventListener("click", () => {
  const item = state.quizWords[state.currentIndex];
  speakText(item.word, slowToggle.checked, speakWordBtn);
  focusInputIfAllowed();
});

speakSentenceBtn.addEventListener("click", () => {
  const item = state.quizWords[state.currentIndex];
  speakText(item.sentence, slowToggle.checked, speakSentenceBtn);
  // Show sentence with the target word blanked out so he can see context without giving away the spelling
  const blanked = item.sentence.replace(new RegExp(`\\b${escapeRegExp(item.word)}\\b`, "gi"), "_____");
  sentencePreview.textContent = `"${blanked}"`;
  sentencePreview.style.display = "block";
  focusInputIfAllowed();
});

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Check Spelling
function checkSpelling() {
  if (state.isRecognizing && activeRecognition) {
    activeRecognition.abort();
  }
  const item = state.quizWords[state.currentIndex];
  const rawInput = spellingInput.value.trim();
  if (!rawInput) {
    focusInputIfAllowed();
    return;
  }

  // Collapse accidental internal spaces for single-word targets
  const targetHasSpace = item.word.includes(" ");
  const normalizedUser = targetHasSpace
    ? rawInput.replace(/\s+/g, " ")
    : rawInput.replace(/\s+/g, "");

  const exactMatch = normalizedUser.toLowerCase() === item.word.toLowerCase();
  const strippedTarget = item.word.replace(/['.]/g, "").toLowerCase();
  const strippedUser = normalizedUser.replace(/['.]/g, "").toLowerCase();
  const matchedWithoutPunct = !exactMatch && strippedUser === strippedTarget && /['.]/.test(item.word);

  if (exactMatch || matchedWithoutPunct) {
    handleCorrect(item, matchedWithoutPunct);
  } else {
    handleIncorrect(item, normalizedUser);
  }
}

function handleCorrect(item, punctNote = false) {
  const praises = ["Awesome job!", "You nailed it!", "Super speller!", "Way to go!", "Spot on!"];
  const praise = praises[Math.floor(Math.random() * praises.length)];

  if (state.attemptsOnCurrent === 0) {
    state.firstTryCorrect++;
    state.stars += 1;
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
  } else {
    state.stars += 1;
  }

  updateStats();
  speakText(praise);

  feedbackBox.className = "feedback-box correct";
  feedbackBox.style.display = "block";
  feedbackMessage.textContent = `⭐ ${praise} "${item.word}" is correct!`;
  feedbackHint.textContent = punctNote
    ? `Bonus tip: Remember the punctuation in "${item.word}"!`
    : "";
  feedbackActions.innerHTML = "";

  const nextBtn = document.createElement("button");
  nextBtn.className = "btn btn-primary";
  nextBtn.textContent = state.currentIndex + 1 < state.quizWords.length ? "Next Word →" : "See Results 🏆";
  nextBtn.addEventListener("click", advanceWord);
  feedbackActions.appendChild(nextBtn);

  spellingInput.disabled = true;
  checkBtn.disabled = true;
  nextBtn.focus();
}

function handleIncorrect(item, userAnswer) {
  state.attemptsOnCurrent++;
  state.streak = 0;
  updateStats();

  if (!state.missedWords.some((w) => w.raw === item.raw)) {
    state.missedWords.push(item);
  }

  feedbackBox.className = "feedback-box retry";
  feedbackBox.style.display = "block";
  feedbackMessage.textContent = `Almost! Give "${userAnswer}" another try!`;

  // Helpful hint
  const target = item.word;
  if (state.attemptsOnCurrent === 1) {
    feedbackHint.textContent = `Hint: Starts with "${target[0]}" and has ${target.length} letters.`;
  } else {
    // Show matching letters from the start or pattern
    const pattern = target
      .split("")
      .map((ch, idx) => {
        if (ch === " " || ch === "'" || ch === ".") return ch;
        if (idx === 0 || (userAnswer[idx] && userAnswer[idx].toLowerCase() === ch.toLowerCase())) {
          return ch;
        }
        return "_";
      })
      .join(" ");
    feedbackHint.textContent = `Hint: ${pattern}`;
  }

  feedbackActions.innerHTML = "";
  const showAnsBtn = document.createElement("button");
  showAnsBtn.className = "btn btn-small btn-outline";
  showAnsBtn.textContent = "Show Answer";
  showAnsBtn.addEventListener("click", () => {
    feedbackMessage.textContent = `The correct spelling is: ${item.word}`;
    feedbackHint.textContent = "Take a good look, then click Next Word!";
    feedbackActions.innerHTML = "";
    const nextBtn = document.createElement("button");
    nextBtn.className = "btn btn-primary";
    nextBtn.textContent = state.currentIndex + 1 < state.quizWords.length ? "Next Word →" : "See Results 🏆";
    nextBtn.addEventListener("click", advanceWord);
    feedbackActions.appendChild(nextBtn);
    spellingInput.disabled = true;
    checkBtn.disabled = true;
    nextBtn.focus();
  });
  feedbackActions.appendChild(showAnsBtn);

  speakText("Almost! Try again.");
  // Clear the input box so he can immediately start typing or speaking his next try
  spellingInput.value = "";
  focusInputIfAllowed();
}

function advanceWord() {
  state.currentIndex++;
  if (state.currentIndex < state.quizWords.length) {
    loadCurrentWord();
  } else {
    showSummary();
  }
}

function showSummary() {
  quizView.style.display = "none";
  summaryView.style.display = "block";
  progressFill.style.width = "100%";

  document.getElementById("finalCorrect").textContent = state.firstTryCorrect;
  document.getElementById("finalTotal").textContent = state.quizWords.length;
  document.getElementById("finalBestStreak").textContent = state.bestStreak;

  const missedSection = document.getElementById("missedSection");
  const missedChips = document.getElementById("missedChips");
  const practiceMissedBtn = document.getElementById("practiceMissedBtn");

  if (state.missedWords.length > 0) {
    missedSection.style.display = "block";
    practiceMissedBtn.style.display = "inline-flex";
    missedChips.innerHTML = "";
    state.missedWords.forEach((w) => {
      const chip = document.createElement("span");
      chip.className = "missed-chip";
      chip.textContent = w.word;
      missedChips.appendChild(chip);
    });
  } else {
    missedSection.style.display = "none";
    practiceMissedBtn.style.display = "none";
  }
}

checkBtn.addEventListener("click", checkSpelling);
document.getElementById("clearWordBtn").addEventListener("click", () => {
  if (state.isRecognizing && activeRecognition) {
    activeRecognition.abort();
  }
  spellingInput.value = "";
  feedbackBox.style.display = "none";
  focusInputIfAllowed();
});
spellingInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !checkBtn.disabled) {
    checkSpelling();
  }
});

document.getElementById("backToListsBtn").addEventListener("click", () => {
  const inProgress = quizView.style.display !== "none" && state.currentIndex < state.quizWords.length;
  if (inProgress && !window.confirm("Leave this quiz and pick new lists? Your current progress will reset.")) {
    return;
  }
  if (state.isRecognizing && activeRecognition) {
    activeRecognition.abort();
  }
  cancelSpeechSequence();
  quizView.style.display = "none";
  summaryView.style.display = "none";
  statsBar.style.display = "none";
  setupView.style.display = "block";
});

document.getElementById("playAgainBtn").addEventListener("click", () => {
  summaryView.style.display = "none";
  statsBar.style.display = "none";
  setupView.style.display = "block";
});

document.getElementById("practiceMissedBtn").addEventListener("click", () => {
  startQuizWithWords([...state.missedWords]);
});

// Optional Voice Spelling (SpeechRecognition)
let activeRecognition = null;
const SPOKEN_LETTER_MAP = {
  a: "a", aye: "a", eh: "a", hey: "a", ay: "a", hay: "a",
  b: "b", bee: "b", be: "b",
  c: "c", see: "c", sea: "c",
  d: "d", dee: "d",
  e: "e",
  f: "f", ef: "f",
  g: "g", gee: "g",
  h: "h", aitch: "h",
  i: "i", eye: "i",
  j: "j", jay: "j",
  k: "k", kay: "k", okay: "k",
  l: "l", el: "l",
  m: "m", em: "m",
  n: "n", en: "n",
  o: "o", oh: "o",
  p: "p", pea: "p", pee: "p",
  q: "q", cue: "q", queue: "q",
  r: "r", are: "r",
  s: "s", ess: "s",
  t: "t", tea: "t", tee: "t",
  u: "u", you: "u",
  v: "v", vee: "v",
  w: "w", "double u": "w", doubleyou: "w",
  x: "x", ex: "x",
  y: "y", why: "y",
  z: "z", zee: "z", zed: "z"
};

function spokenToLetters(transcript) {
  const normalized = transcript
    .toLowerCase()
    .replace(/double\s+u/g, "w")
    .replace(/0/g, "o")
    .replace(/[0-9]/g, " ")
    .replace(/[.,!?]/g, " ");
  const tokens = normalized.split(/\s+/).filter(Boolean);
  const letters = tokens.map((tok) => {
    if (SPOKEN_LETTER_MAP[tok]) return SPOKEN_LETTER_MAP[tok];
    // If the recognizer already combined letters or heard a single letter
    return tok.length === 1 ? tok : tok;
  });
  return letters.join("");
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SpeechRecognition) {
  micBtn.style.display = "none";
} else {
  const recognition = new SpeechRecognition();
  activeRecognition = recognition;
  recognition.lang = "en-US";
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let micSilenceTimer = null;
  const MIC_SILENCE_TIMEOUT_MS = 10000; // 10s of silence before auto-stopping

  function resetMicTimer() {
    if (micSilenceTimer) clearTimeout(micSilenceTimer);
    micSilenceTimer = setTimeout(() => {
      if (state.isRecognizing) recognition.stop();
    }, MIC_SILENCE_TIMEOUT_MS);
  }

  micBtn.addEventListener("click", () => {
    if (state.isRecognizing) {
      recognition.abort();
      return;
    }
    state.isRecognizing = true;
    micBtn.classList.add("listening");
    micBtnText.textContent = "Listening...";
    try {
      recognition.start();
    } catch (err) {
      state.isRecognizing = false;
      micBtn.classList.remove("listening");
      micBtnText.textContent = "Speak";
      return;
    }
    resetMicTimer();
  });

  recognition.onresult = (event) => {
    if (!state.isRecognizing) return;
    resetMicTimer();
    let combined = "";
    for (let i = 0; i < event.results.length; i++) {
      combined += " " + event.results[i][0].transcript;
    }
    const transcript = combined.trim();
    spellingInput.value = spokenToLetters(transcript);
  };

  recognition.onend = () => {
    if (micSilenceTimer) clearTimeout(micSilenceTimer);
    state.isRecognizing = false;
    micBtn.classList.remove("listening");
    micBtnText.textContent = "Speak";
    focusInputIfAllowed();
  };

  recognition.onerror = (event) => {
    if (micSilenceTimer) clearTimeout(micSilenceTimer);
    state.isRecognizing = false;
    micBtn.classList.remove("listening");
    micBtnText.textContent = "Speak";
    if (event.error === "not-allowed" || event.error === "service-not-allowed") {
      feedbackBox.className = "feedback-box retry";
      feedbackBox.style.display = "block";
      feedbackMessage.textContent = "Microphone access is blocked.";
      feedbackHint.textContent = "Ask a grown-up to allow the microphone in your browser settings, or just type the word!";
      feedbackActions.innerHTML = "";
    } else if (event.error === "no-speech") {
      feedbackBox.className = "feedback-box retry";
      feedbackBox.style.display = "block";
      feedbackMessage.textContent = "I didn't hear anything yet.";
      feedbackHint.textContent = "Click Speak and say each letter clearly, or type the word!";
      feedbackActions.innerHTML = "";
    }
  };
}

initListsGrid();

// Helper to avoid popping up the iOS/iPadOS software keyboard when the on-screen A-Z Letter Pad is visible
function isPadVisible() {
  const pad = document.getElementById("letterPad");
  return pad && pad.style.display !== "none";
}

function updateInputModeForPad() {
  if (isPadVisible()) {
    spellingInput.setAttribute("readonly", "true");
    spellingInput.setAttribute("inputmode", "none");
  } else {
    spellingInput.removeAttribute("readonly");
    spellingInput.removeAttribute("inputmode");
  }
}

function focusInputIfAllowed() {
  if (!isPadVisible()) {
    spellingInput.focus();
  }
}

// Alphabetical A-Z On-Screen Letter Pad
const letterPad = document.getElementById("letterPad");
const togglePadBtn = document.getElementById("togglePadBtn");

function initLetterPad() {
  if (!letterPad) return;
  const keys = "abcdefghijklmnopqrstuvwxyz".split("");
  keys.forEach((ch) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pad-key";
    btn.textContent = ch.toUpperCase();
    btn.addEventListener("click", () => {
      if (spellingInput.disabled) return;
      spellingInput.value += ch;
      focusInputIfAllowed();
    });
    letterPad.appendChild(btn);
  });

  // Extra helper keys: apostrophe, period, space, backspace
  const extras = [
    { label: "'", value: "'" },
    { label: ".", value: "." },
    { label: "Space", value: " ", cls: "pad-action pad-wide" },
    { label: "⌫", action: "backspace", cls: "pad-action pad-wide" }
  ];
  extras.forEach((ex) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pad-key" + (ex.cls ? " " + ex.cls : "");
    btn.textContent = ex.label;
    btn.addEventListener("click", () => {
      if (spellingInput.disabled) return;
      if (ex.action === "backspace") {
        spellingInput.value = spellingInput.value.slice(0, -1);
      } else {
        spellingInput.value += ex.value;
      }
      focusInputIfAllowed();
    });
    letterPad.appendChild(btn);
  });

  if (togglePadBtn) {
    togglePadBtn.addEventListener("click", () => {
      const isHidden = letterPad.style.display === "none";
      letterPad.style.display = isHidden ? "grid" : "none";
      togglePadBtn.textContent = isHidden ? "🔤 Hide A–Z Letter Pad" : "🔤 Show A–Z Letter Pad";
      updateInputModeForPad();
      if (!isHidden) {
        spellingInput.focus();
      } else {
        spellingInput.blur();
      }
    });
  }

  // Keep physical keyboard typing working on desktop even while the pad sets readonly on touch devices
  window.addEventListener("keydown", (e) => {
    if (quizView.style.display === "none" || spellingInput.disabled || !isPadVisible()) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Enter") {
      if (!checkBtn.disabled) checkSpelling();
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      spellingInput.value = spellingInput.value.slice(0, -1);
      return;
    }
    if (e.key.length === 1 && /^[a-zA-Z0-9'. ]$/.test(e.key)) {
      e.preventDefault();
      spellingInput.value += e.key;
    }
  });

  updateInputModeForPad();
}

initLetterPad();
