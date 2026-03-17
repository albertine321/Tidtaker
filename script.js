// Analog clock + Stopwatch synchronized to system time or stopwatch

// --- Elements ---
const hourHand = document.getElementById('hour');
const minuteHand = document.getElementById('minute');
const secondHand = document.getElementById('second');
const clockEl = document.getElementById('clock');

const display = document.getElementById('timerDisplay');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

// --- State ---
let running = false;           // stopwatch running
let startTime = 0;            // epoch ms when started (adjusted)
let elapsed = 0;              // ms elapsed while running or paused
let rafId = null;

// clockMode: 'system' (show real time) or 'stopwatch' (show elapsed)
let clockMode = 'system';

// --- Helpers ---
function setHandTransforms(hourDeg, minDeg, secDeg){
  secondHand.style.transform = `translate(-50%, -100%) rotate(${secDeg}deg)`;
  minuteHand.style.transform = `translate(-50%, -100%) rotate(${minDeg}deg)`;
  hourHand.style.transform = `translate(-50%, -100%) rotate(${hourDeg}deg)`;
}

function updateAnalogClock(now = new Date()){
  const seconds = now.getSeconds() + now.getMilliseconds()/1000;
  const minutes = now.getMinutes() + seconds/60;
  const hours = (now.getHours() % 12) + minutes/60;

  const secDeg = seconds / 60 * 360;
  const minDeg = minutes / 60 * 360;
  const hourDeg = hours / 12 * 360;

  setHandTransforms(hourDeg, minDeg, secDeg);
}

function updateAnalogClockFromElapsed(ms){
  const totalSeconds = ms / 1000;
  const sec = totalSeconds % 60;
  const totalMinutes = totalSeconds / 60;
  const min = totalMinutes % 60;
  const hours = (Math.floor(totalMinutes / 60)) % 12 + (min/60);

  const secDeg = (sec / 60) * 360;
  const minDeg = (min / 60) * 360;
  const hourDeg = (hours / 12) * 360;

  setHandTransforms(hourDeg, minDeg, secDeg);
}

function startClockLoop(){
  function frame(){
    if(clockMode === 'system'){
      updateAnalogClock(new Date());
    } else if(clockMode === 'stopwatch'){
      if(running){
        const now = Date.now();
        elapsed = now - startTime;
        updateAnalogClockFromElapsed(elapsed);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

startClockLoop();

// --- Stopwatch ---
function formatElapsed(ms){
  const totalSeconds = Math.floor(ms/1000);
  const hours = Math.floor(totalSeconds/3600);
  const minutes = Math.floor((totalSeconds%3600)/60);
  const seconds = totalSeconds % 60;
  const centiseconds = Math.floor((ms % 1000) / 10);
  return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}.${String(centiseconds).padStart(2,'0')}`;
}

function updateTimerDisplay(){
  display.textContent = formatElapsed(elapsed);
}

startBtn.addEventListener('click', ()=>{
  if(!running){
    startTime = Date.now() - elapsed;
    running = true;
    clockMode = 'stopwatch';
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    resetBtn.disabled = false;
    rafId = requestAnimationFrame(function tick(){
      updateTimerDisplay();
      rafId = requestAnimationFrame(tick);
    });
  }
});

pauseBtn.addEventListener('click', ()=>{
  if(running){
    running = false;
    if(rafId) cancelAnimationFrame(rafId);
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    const now = Date.now();
    elapsed = now - startTime;
    updateTimerDisplay();
  }
});

resetBtn.addEventListener('click', ()=>{
  running = false;
  if(rafId) cancelAnimationFrame(rafId);
  elapsed = 0;
  startTime = 0;
  display.textContent = formatElapsed(0);
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  resetBtn.disabled = true;
  clockMode = 'system';
  updateAnalogClock(new Date());
});

// Initialize display
display.textContent = formatElapsed(0);

// Accessibility: keyboard shortcuts (S=start, P=pause, R=reset)
document.addEventListener('keydown', (e)=>{
  if(e.key === 's' || e.key === 'S') startBtn.click();
  if(e.key === 'p' || e.key === 'P') pauseBtn.click();
  if(e.key === 'r' || e.key === 'R') resetBtn.click();
});

// --- Draw numbers on clock face ---
function createClockNumbers(){
  const existing = clockEl.querySelectorAll('.number');
  existing.forEach(n => n.remove());

  const rect = clockEl.getBoundingClientRect();
  const r = rect.width / 2;
  const numberRadius = r * 0.78;

  for(let i=1;i<=12;i++){
    const num = document.createElement('div');
    num.className = 'number';
    num.textContent = String(i);

    const angleDeg = i * 30 - 90;
    const rad = angleDeg * Math.PI / 180;
    const x = r + Math.cos(rad) * numberRadius;
    const y = r + Math.sin(rad) * numberRadius;

    num.style.left = `${x}px`;
    num.style.top = `${y}px`;
    num.style.fontSize = `${Math.max(12, r * 0.11)}px`;
    clockEl.appendChild(num);
  }
}

createClockNumbers();
window.addEventListener('resize', ()=>{
  setTimeout(createClockNumbers, 40);
});
