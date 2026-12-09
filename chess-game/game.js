// Short helper to grab an element by id. const = a name that never gets reassigned.
const $ = id => document.getElementById(id);
const board = $('board'), ranksEl = $('ranks'), filesEl = $('files'), targetEl = $('target'), scoreEl = $('score'), timeEl = $('time'), bestEl = $('best'), msgEl = $('message'), barEl = $('bar');
const startBtn = $('start'), flipBtn = $('flip'), fsBtn = $('fullscreen'), modeBtn = $('mode');
// Game state. let = a name we can change. A Map pairs each square name with its button.
let cells = new Map(), flipped = localStorage.getItem('boardSide') === 'black', playing = false, score = 0, target = '', timeLeft = 30, ticker;
let best = Number(localStorage.getItem('bestChessScore')) || 0, mode = localStorage.getItem('uiMode') || 'dark'; // localStorage survives reloads.
// Create one button for every square and keep it in the map.
function buildBoard() {
  for (const f of 'abcdefgh') for (let r = 1; r <= 8; r++) {
    const sq = f + r, b = document.createElement('button');
    b.className = 'square ' + ((f.charCodeAt(0) - 97 + r) % 2 ? 'dark' : 'light');
    b.setAttribute('aria-label', sq); cells.set(sq, b); b.onclick = () => tap(sq); // arrow function
  }
}
// Arrange the squares and edge labels for the chosen side.
function orient() {
  const ranks = flipped ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1];
  const files = (flipped ? 'hgfedcba' : 'abcdefgh').split('');
  board.replaceChildren(...ranks.flatMap(r => files.map(f => cells.get(f + r))));
  ranksEl.innerHTML = ranks.map(r => `<span>${r}</span>`).join('');
  filesEl.innerHTML = files.map(f => `<span>${f}</span>`).join('');
}
// Pick a new random square like "e4" and show it in big letters.
function newTarget() {
  const old = target;
  do target = 'abcdefgh'[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
  while (target === old); targetEl.textContent = target; // repeat until a different square
}
// Refresh the time, score and best values on screen.
function showScore() {
  scoreEl.textContent = score; timeEl.textContent = timeLeft; bestEl.textContent = best; timeEl.classList.toggle('low', timeLeft <= 10);
  barEl.style.width = (timeLeft / 30) * 100 + '%'; barEl.classList.toggle('low', timeLeft <= 10);
}
// Colour a square green (good) or red (bad) for a moment.
function flash(sq, kind) {
  const b = cells.get(sq);
  b.classList.add(kind);
  setTimeout(() => b.classList.remove(kind), 350);
}
// Score a tap: a right answer adds a point, a wrong one shows the answer.
function tap(sq) {
  if (!playing || !target) return;
  if (sq === target) { score++; newTarget(); flash(sq, 'good'); }
  else { flash(sq, 'bad'); flash(target, 'good'); }
  showScore();
}
// Start with a 3-2-1 countdown, then play for 30 seconds.
function start() {
  clearInterval(ticker);
  score = 0; timeLeft = 30; playing = true; target = ''; startBtn.disabled = true;
  let n = 3; targetEl.textContent = n; msgEl.textContent = 'Get ready…'; showScore();
  ticker = setInterval(() => {
    if (n > 1) return targetEl.textContent = --n;
    if (!target) { msgEl.textContent = ''; newTarget(); showScore(); return; }
    timeLeft--; if (timeLeft <= 0) end(); showScore();
  }, 1000);
}
// Stop the clock, show the final score and save a new best.
function end() {
  clearInterval(ticker); playing = false; startBtn.disabled = false;
  targetEl.textContent = score; const isBest = score > best;
  if (isBest) { best = score; localStorage.setItem('bestChessScore', best); }
  msgEl.textContent = isBest ? "Time's up — new best score!" : `Time's up. Best is ${best}.`; showScore();
}
// Turn the board around when the player changes sides.
function flip() {
  flipped = !flipped;
  localStorage.setItem('boardSide', flipped ? 'black' : 'white');
  flipBtn.textContent = flipped ? 'Play as white' : 'Play as black';
  if (playing) {
    clearInterval(ticker); playing = false; startBtn.disabled = false;
    score = 0; timeLeft = 30; targetEl.textContent = '—'; msgEl.textContent = 'Round stopped.';
  }
  orient(); showScore();
}
// Toggle native fullscreen, or a focused view if the browser blocks it.
function toggleFullscreen() {
  const root = document.documentElement, on = root.classList.contains('is-fullscreen');
  if (on && document.fullscreenElement) document.exitFullscreen();
  root.classList.toggle('is-fullscreen', !on);
  if (!on) (root.requestFullscreen || root.webkitRequestFullscreen)?.call(root)?.catch(() => {});
  fsBtn.textContent = on ? 'Fullscreen' : 'Exit fullscreen';
}
// Switch between dark and light page colours and remember the choice.
function toggleMode() {
  const next = document.documentElement.dataset.mode === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.mode = next; localStorage.setItem('uiMode', next);
}
// Sync the focused layout and button if fullscreen is exited with Esc.
document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; document.documentElement.classList.toggle('is-fullscreen', on); fsBtn.textContent = on ? 'Exit fullscreen' : 'Fullscreen'; });
// Apply a square-color theme and remember it.
function setTheme(name) {
  board.dataset.theme = name; localStorage.setItem('boardTheme', name);
  document.querySelectorAll('.swatch').forEach(s => s.setAttribute('aria-pressed', s.dataset.theme === name));
}
buildBoard(); orient(); showScore(); document.documentElement.dataset.mode = mode;
flipBtn.textContent = flipped ? 'Play as white' : 'Play as black';
startBtn.onclick = start; flipBtn.onclick = flip; fsBtn.onclick = toggleFullscreen; modeBtn.onclick = toggleMode;
document.querySelectorAll('.swatch').forEach(s => s.onclick = () => setTheme(s.dataset.theme));
setTheme(localStorage.getItem('boardTheme') || 'classic');
