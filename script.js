
/* =====================================================
   GOMATHI BIRTHDAY WEBSITE
   DOB PUZZLE + SOUND EFFECTS + CAKE + BOUQUET
   PHOTO + SONG + GRAND FINALE + LOVE LETTER
===================================================== */

const $ = id => document.getElementById(id);

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/* =====================================================
   1. SCREEN NAVIGATION
===================================================== */

const screenIds = [
  "intro",
  "puzzleScreen",
  "cakeScreen",
  "bouquetReveal",
  "birthdayScreen",
  "starWishScreen",
  "photoRevealScreen",
  "songScreen",
  "finaleScreen",
  "letterScreen"
];

const screens = screenIds.map(id => $(id)).filter(Boolean);

function showScreen(screen) {
  if (!screen) return;

  screens.forEach(item => item.classList.remove("active"));
  screen.classList.add("active");
}

/* =====================================================
   2. SOUND EFFECT ENGINE
   Sounds are generated using Web Audio API.
   No extra sound files required.
===================================================== */

let soundContext = null;
let soundEnabled = true;

function unlockSound() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    soundEnabled = false;
    return;
  }

  if (!soundContext) {
    soundContext = new AudioContextClass();
  }

  if (soundContext.state === "suspended") {
    soundContext.resume().catch(() => {});
  }
}

function playTone(frequency, duration = 0.15, type = "sine", volume = 0.12, delay = 0) {
  if (!soundEnabled) return;

  unlockSound();
  if (!soundContext) return;

  const start = soundContext.currentTime + delay;
  const oscillator = soundContext.createOscillator();
  const gain = soundContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  oscillator.connect(gain);
  gain.connect(soundContext.destination);

  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function playClickSound() {
  playTone(720, 0.07, "sine", 0.045);
}

function playCountdownSound() {
  playTone(520, 0.16, "sine", 0.09);
}

function playMagicSound() {
  playTone(660, 0.35, "sine", 0.08);
  playTone(880, 0.45, "sine", 0.07, 0.12);
  playTone(1180, 0.55, "sine", 0.05, 0.25);
}

function playSuccessSound() {
  playTone(523.25, 0.22, "sine", 0.09);
  playTone(659.25, 0.22, "sine", 0.09, 0.13);
  playTone(783.99, 0.35, "sine", 0.09, 0.26);
  playTone(1046.5, 0.55, "sine", 0.07, 0.42);
}

function playWrongSound() {
  playTone(210, 0.16, "triangle", 0.07);
  playTone(165, 0.2, "triangle", 0.05, 0.12);
}

function playBlowSound() {
  if (!soundEnabled) return;

  unlockSound();
  if (!soundContext) return;

  const duration = 0.7;
  const bufferSize = soundContext.sampleRate * duration;
  const buffer = soundContext.createBuffer(
    1,
    bufferSize,
    soundContext.sampleRate
  );

  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const fade = 1 - i / bufferSize;
    data[i] = (Math.random() * 2 - 1) * fade * 0.55;
  }

  const source = soundContext.createBufferSource();
  const filter = soundContext.createBiquadFilter();
  const gain = soundContext.createGain();

  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.value = 900;

  gain.gain.setValueAtTime(0.001, soundContext.currentTime);
  gain.gain.linearRampToValueAtTime(0.13, soundContext.currentTime + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, soundContext.currentTime + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(soundContext.destination);

  source.start();
}

function playTwinkleSound() {
  playTone(1400, 0.12, "sine", 0.045);
  playTone(1800, 0.18, "sine", 0.035, 0.1);
}

function playEnvelopeSound() {
  playTone(390, 0.16, "triangle", 0.045);
  playTone(520, 0.22, "sine", 0.04, 0.12);
}

function playGrandSound() {
  playTone(392, 0.4, "sine", 0.07);
  playTone(523, 0.4, "sine", 0.08, 0.15);
  playTone(659, 0.5, "sine", 0.08, 0.3);
  playTone(784, 0.8, "sine", 0.07, 0.45);
}

/* Small click sound for interactive controls */
document.addEventListener("click", event => {
  const control = event.target.closest("button, .dob-number-tile, .dob-slot");

  if (control && !control.disabled) {
    playClickSound();
  }
});

/* =====================================================
   3. BACKGROUND STARS
===================================================== */

const starContainer = $("stars");

if (starContainer) {
  for (let i = 0; i < 180; i++) {
    const star = document.createElement("div");

    star.className = "star";
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.setProperty("--duration", (2 + Math.random() * 4) + "s");
    star.style.animationDelay = Math.random() * 4 + "s";

    starContainer.appendChild(star);
  }
}

/* =====================================================
   4. INTRO + COUNTDOWN
===================================================== */

const startBtn = $("startBtn");
const countdownOverlay = $("countdownOverlay");
const countdownNumber = $("countdownNumber");

let countdownStarted = false;

if (startBtn) {
  startBtn.addEventListener("click", async () => {
    if (countdownStarted) return;

    countdownStarted = true;
    startBtn.disabled = true;

    unlockSound();
    playMagicSound();

    countdownOverlay?.classList.remove("hidden");

    for (let number = 3; number >= 1; number--) {
      countdownNumber.textContent = number;

      countdownNumber.style.animation = "none";
      void countdownNumber.offsetWidth;
      countdownNumber.style.animation = "";

      playCountdownSound();
      await wait(900);
    }

    countdownNumber.textContent = "✦";
    playSuccessSound();

    await wait(700);

    countdownOverlay?.classList.add("hidden");

    showScreen($("puzzleScreen"));
    createDobPuzzle();
  });
}

/* =====================================================
   5. DOB NUMBER PUZZLE
   Birthday: 17 / 12 / 2004
===================================================== */

const BIRTH_DATE = {
  day: 17,
  month: 12,
  year: 2004
};

const DOB_DIGITS = "17122004".split("");

const dobSlots = $("dobSlots");
const dobNumberTray = $("dobNumberTray");
const dobProgress = $("dobProgress");
const dobReveal = $("dobReveal");

let selectedTile = null;
let placedCount = 0;
let dobPuzzleCreated = false;

function calculateAge() {
  const today = new Date();

  let age = today.getFullYear() - BIRTH_DATE.year;

  const birthdayNotReached =
    today.getMonth() + 1 < BIRTH_DATE.month ||
    (
      today.getMonth() + 1 === BIRTH_DATE.month &&
      today.getDate() < BIRTH_DATE.day
    );

  if (birthdayNotReached) {
    age--;
  }

  return age;
}

function updateAgeDisplay() {
  const age = calculateAge();

  if ($("ageNumber")) {
    $("ageNumber").textContent = age;
  }

  if ($("ageLabel")) {
    $("ageLabel").textContent = "Beautiful Years";
  }

  if ($("ageGreeting")) {
    $("ageGreeting").textContent = "Happy Birthday, Gomathi!";
  }
}

function createDobPuzzle() {
  if (!dobSlots || !dobNumberTray || dobPuzzleCreated) return;

  dobPuzzleCreated = true;
  selectedTile = null;
  placedCount = 0;

  dobSlots.innerHTML = "";
  dobNumberTray.innerHTML = "";

  dobReveal?.classList.add("hidden");

  const groups = [
    { start: 0, end: 2 },
    { start: 2, end: 4 },
    { start: 4, end: 8 }
  ];

  let digitIndex = 0;

  groups.forEach((group, groupIndex) => {
    for (let i = group.start; i < group.end; i++) {
      const slot = document.createElement("button");

      slot.type = "button";
      slot.className = "dob-slot";
      slot.dataset.index = i;
      slot.setAttribute("aria-label", `Birthday date position ${i + 1}`);

      slot.addEventListener("click", () => handleDobSlotClick(slot));

      dobSlots.appendChild(slot);
      digitIndex++;
    }

    if (groupIndex < groups.length - 1) {
      const separator = document.createElement("span");

      separator.className = "dob-date-separator";
      separator.textContent = "·";

      dobSlots.appendChild(separator);
    }
  });

  const shuffledDigits = DOB_DIGITS
    .map((digit, index) => ({ digit, id: index }))
    .sort(() => Math.random() - 0.5);

  shuffledDigits.forEach(item => {
    const tile = document.createElement("button");

    tile.type = "button";
    tile.className = "dob-number-tile";
    tile.textContent = item.digit;
    tile.dataset.digit = item.digit;
    tile.dataset.id = item.id;

    tile.addEventListener("click", () => handleDobTileClick(tile));

    dobNumberTray.appendChild(tile);
  });

  updateDobProgress();
}

function handleDobTileClick(tile) {
  if (tile.classList.contains("used")) return;

  if (selectedTile === tile) {
    tile.classList.remove("selected");
    selectedTile = null;
    return;
  }

  if (selectedTile) {
    selectedTile.classList.remove("selected");
  }

  selectedTile = tile;
  selectedTile.classList.add("selected");
}

function handleDobSlotClick(slot) {
  const index = Number(slot.dataset.index);

  // Tap an already-filled slot to remove its digit.
  if (slot.dataset.filled === "true") {
    const oldTile = dobNumberTray.querySelector(
      `.dob-number-tile[data-id="${slot.dataset.tileId}"]`
    );

    if (oldTile) {
      oldTile.classList.remove("used");
      oldTile.disabled = false;
    }

    slot.textContent = "";
    slot.dataset.filled = "false";
    slot.dataset.tileId = "";

    placedCount--;
    playClickSound();
    updateDobProgress();

    return;
  }

  if (!selectedTile) return;

  const selectedDigit = selectedTile.dataset.digit;
  const expectedDigit = DOB_DIGITS[index];

  if (selectedDigit !== expectedDigit) {
    playWrongSound();

    if (dobProgress) {
      dobProgress.textContent = "Not this place! Try another number.";
      dobProgress.style.color = "#f4a8c5";

      setTimeout(updateDobProgress, 1100);
    }

    return;
  }

  slot.textContent = selectedDigit;
  slot.dataset.filled = "true";
  slot.dataset.tileId = selectedTile.dataset.id;
  slot.classList.add("correct");

  selectedTile.classList.add("used");
  selectedTile.disabled = true;
  selectedTile.classList.remove("selected");

  selectedTile = null;
  placedCount++;

  playTone(880, 0.1, "sine", 0.055);

  updateDobProgress();

  if (placedCount === 8) {
    completeDobPuzzle();
  }
}

function updateDobProgress() {
  if (!dobProgress) return;

  dobProgress.textContent = `${placedCount} / 8 numbers placed`;
  dobProgress.style.color = "#e9c77b";
}

async function completeDobPuzzle() {
  playSuccessSound();

  if (dobProgress) {
    dobProgress.textContent = "Birthday date unlocked! ✨";
  }

  dobNumberTray?.classList.add("solved");

  await wait(650);

  updateAgeDisplay();

  if (dobReveal) {
    dobReveal.classList.remove("hidden");
    dobReveal.classList.add("dob-reveal-show");
  }
}

const dobContinueBtn = $("dobContinueBtn");

if (dobContinueBtn) {
  dobContinueBtn.addEventListener("click", () => {
    playMagicSound();
    showScreen($("cakeScreen"));
  });
}

/* =====================================================
   6. CAKE + BLOW CANDLES
===================================================== */

const blowCandlesBtn = $("blowCandlesBtn");
const cakeContinueBtn = $("cakeContinueBtn");
const candle = document.querySelector(".candle");

let candlesBlown = false;

if (blowCandlesBtn) {
  blowCandlesBtn.addEventListener("click", async () => {
    if (candlesBlown) return;

    candlesBlown = true;

    playBlowSound();

    candle?.classList.add("blown");

    const smokeContainer = $("candleSmoke");

    if (smokeContainer) {
      for (let i = 0; i < 20; i++) {
        const smoke = document.createElement("div");

        smoke.className = "smoke-puff";
        smoke.style.left = (45 + Math.random() * 20) + "%";
        smoke.style.top = "0px";
        smoke.style.animationDelay = Math.random() * 0.5 + "s";

        smokeContainer.appendChild(smoke);
      }
    }

    blowCandlesBtn.classList.add("hidden");

    if ($("makeWishText")) {
      $("makeWishText").textContent =
        "Your wish is on its way to the stars... ✨";
    }

    await wait(1600);

    $("cakeHint")?.classList.add("hidden");
    $("cakeNextMessage")?.classList.remove("hidden");
    cakeContinueBtn?.classList.remove("hidden");

    playSuccessSound();
  });
}

if (cakeContinueBtn) {
  cakeContinueBtn.addEventListener("click", () => {
    playMagicSound();
    showScreen($("bouquetReveal"));
    startParticles();
  });
}

/* =====================================================
   7. ROSE BOUQUET PARTICLE ANIMATION
===================================================== */

const particleCanvas = $("particleCanvas");
const particleCtx = particleCanvas?.getContext("2d");

let bouquetAnimation = null;
let bouquetRunning = false;
let bouquetStarted = false;

const MAX_PARTICLES = 6800;

function startParticles() {
  if (!particleCanvas || !particleCtx || bouquetStarted) return;

  bouquetStarted = true;
  bouquetRunning = true;

  const W = window.innerWidth;
  const H = window.innerHeight;
  const ctx = particleCtx;

  particleCanvas.width = W;
  particleCanvas.height = H;

  const art = document.createElement("canvas");
  art.width = 700;
  art.height = 620;

  const a = art.getContext("2d");

  function drawLeaf(x, y, angle, length, width) {
    a.save();
    a.translate(x, y);
    a.rotate(angle);

    const gradient = a.createLinearGradient(0, -width, 0, width);
    gradient.addColorStop(0, "#75c878");
    gradient.addColorStop(0.5, "#278447");
    gradient.addColorStop(1, "#10452b");

    a.fillStyle = gradient;
    a.beginPath();
    a.moveTo(0, 0);
    a.quadraticCurveTo(length * 0.35, -width, length, 0);
    a.quadraticCurveTo(length * 0.35, width, 0, 0);
    a.fill();

    a.strokeStyle = "rgba(190,240,170,.65)";
    a.lineWidth = 2;
    a.beginPath();
    a.moveTo(0, 0);
    a.quadraticCurveTo(length * 0.5, 0, length, 0);
    a.stroke();

    a.restore();
  }

  function drawRose(cx, cy, radius, variation) {
    a.save();
    a.translate(cx, cy);

    const palettes = [
      ["#ffb0bd", "#d72d55"],
      ["#ff879f", "#a90e38"],
      ["#ffc0c9", "#c51e4a"],
      ["#f86e8b", "#8f1233"]
    ];

    const palette = palettes[variation % palettes.length];

    function petal(angle, distance, width, height, light, dark) {
      a.save();
      a.rotate(angle);

      const gradient = a.createLinearGradient(
        -width / 2, -height,
        width / 2, height / 2
      );

      gradient.addColorStop(0, light);
      gradient.addColorStop(0.55, dark);
      gradient.addColorStop(1, light);

      a.fillStyle = gradient;
      a.beginPath();
      a.ellipse(0, -distance, width / 2, height / 2, 0, 0, Math.PI * 2);
      a.fill();

      a.strokeStyle = "rgba(100,5,30,.35)";
      a.lineWidth = 1.2;
      a.stroke();

      a.restore();
    }

    for (let i = 0; i < 9; i++) {
      petal(
        (Math.PI * 2 * i) / 9,
        radius * 0.48,
        radius * 0.68,
        radius * 1.05,
        palette[0],
        palette[1]
      );
    }

    for (let i = 0; i < 7; i++) {
      petal(
        (Math.PI * 2 * i) / 7 + 0.2,
        radius * 0.30,
        radius * 0.57,
        radius * 0.78,
        "#ffb5c2",
        "#d52b55"
      );
    }

    for (let i = 0; i < 6; i++) {
      petal(
        (Math.PI * 2 * i) / 6,
        radius * 0.15,
        radius * 0.40,
        radius * 0.52,
        "#ffd0d5",
        "#b91543"
      );
    }

    const centre = a.createRadialGradient(-3, -4, 1, 0, 0, radius * 0.25);

    centre.addColorStop(0, "#ffe0df");
    centre.addColorStop(0.45, "#f45b79");
    centre.addColorStop(1, "#80102f");

    a.fillStyle = centre;
    a.beginPath();
    a.arc(0, 0, radius * 0.25, 0, Math.PI * 2);
    a.fill();

    a.restore();
  }

  const roseLayout = [
    [190, 170, 42],
    [270, 140, 43],
    [350, 130, 45],
    [430, 140, 43],
    [510, 170, 42],
    [225, 240, 40],
    [310, 230, 42],
    [390, 230, 42],
    [475, 240, 40],
    [275, 300, 36],
    [435, 300, 36]
  ];

  /* Bouquet wrapping collar */
  a.save();

  const paper = a.createLinearGradient(160, 210, 540, 430);
  paper.addColorStop(0, "#f7dfc8");
  paper.addColorStop(0.5, "#d9ad91");
  paper.addColorStop(1, "#f9e4ca");

  a.fillStyle = paper;
  a.strokeStyle = "#f5d5b2";
  a.lineWidth = 3;

  a.beginPath();
  a.moveTo(155, 205);
  a.quadraticCurveTo(350, 255, 545, 205);
  a.lineTo(425, 420);
  a.quadraticCurveTo(350, 445, 275, 420);
  a.closePath();
  a.fill();
  a.stroke();

  a.strokeStyle = "rgba(255,245,225,.65)";
  a.lineWidth = 3;

  a.beginPath();
  a.moveTo(195, 220);
  a.lineTo(310, 420);
  a.stroke();

  a.beginPath();
  a.moveTo(505, 220);
  a.lineTo(390, 420);
  a.stroke();

  a.restore();

  drawLeaf(285, 330, -2.9, 125, 25);
  drawLeaf(280, 350, -2.5, 110, 22);
  drawLeaf(415, 330, -0.25, 125, 25);
  drawLeaf(420, 350, -0.6, 110, 22);
  drawLeaf(205, 305, -2.8, 100, 22);
  drawLeaf(495, 305, -0.3, 100, 22);
  drawLeaf(325, 370, -2.1, 80, 18);
  drawLeaf(375, 370, -1.0, 80, 18);

  /* Stems */
  a.lineCap = "round";

  roseLayout.forEach((rose, index) => {
    const startX = rose[0];
    const startY = rose[1] + rose[2] * 0.55;
    const tieX = 350 + (index - 5) * 2;

    a.beginPath();
    a.moveTo(startX, startY);
    a.quadraticCurveTo(
      startX + (tieX - startX) * 0.4,
      410,
      tieX,
      455
    );

    a.strokeStyle = index % 2 ? "#367d43" : "#579c52";
    a.lineWidth = 4;
    a.stroke();

    a.beginPath();
    a.moveTo(tieX, 455);
    a.quadraticCurveTo(
      tieX + (350 - tieX) * 0.3,
      500,
      350 + (index - 5) * 5,
      565
    );

    a.strokeStyle = "#397d42";
    a.lineWidth = 3.5;
    a.stroke();
  });

  roseLayout.forEach((rose, index) => {
    drawRose(rose[0], rose[1], rose[2], index);
  });

  /* Ribbon bow */
  const gold = a.createLinearGradient(290, 440, 410, 485);
  gold.addColorStop(0, "#fff0bd");
  gold.addColorStop(0.5, "#d8a34e");
  gold.addColorStop(1, "#ffe6a0");

  a.fillStyle = gold;
  a.strokeStyle = "#a66b32";
  a.lineWidth = 2;

  a.beginPath();
  a.roundRect(310, 443, 80, 19, 7);
  a.fill();
  a.stroke();

  a.beginPath();
  a.ellipse(310, 440, 29, 16, -0.4, 0, Math.PI * 2);
  a.fill();
  a.stroke();

  a.beginPath();
  a.ellipse(390, 440, 29, 16, 0.4, 0, Math.PI * 2);
  a.fill();
  a.stroke();

  a.beginPath();
  a.arc(350, 450, 11, 0, Math.PI * 2);
  a.fill();
  a.stroke();

  a.beginPath();
  a.moveTo(340, 455);
  a.lineTo(320, 500);
  a.lineTo(350, 485);
  a.closePath();
  a.fill();

  a.beginPath();
  a.moveTo(360, 455);
  a.lineTo(380, 500);
  a.lineTo(350, 485);
  a.closePath();
  a.fill();

  /* Convert bouquet artwork into particles */
  const image = a.getImageData(0, 0, 700, 620);
  const pixels = image.data;
  const targets = [];

  for (let y = 0; y < 620; y += 3) {
    for (let x = 0; x < 700; x += 3) {
      const index = (y * 700 + x) * 4;

      if (pixels[index + 3] < 80) continue;

      targets.push({
        x: x - 350,
        y: y - 310,
        color: `rgb(${pixels[index]},${pixels[index + 1]},${pixels[index + 2]})`,
        size: 1.5 + Math.random() * 0.8,
        delay: Math.random() * 1.4
      });
    }
  }

  let selected = targets;

  if (selected.length > MAX_PARTICLES) {
    const step = Math.ceil(selected.length / MAX_PARTICLES);
    selected = selected.filter((_, i) => i % step === 0);
  }

  const scale = Math.min(W / 700, H / 620, 1);
  const centerX = W / 2;
  const centerY = H * 0.61;

  const particles = selected.map(p => ({
    ...p,
    x: Math.random() * W,
    y: H + Math.random() * 160,
    tx: centerX + p.x * scale,
    ty: centerY + p.y * scale,
    alpha: 0.7 + Math.random() * 0.3,
    speed: 0.035 + Math.random() * 0.025,
    phase: Math.random() * Math.PI * 2
  }));

  const startTime = performance.now();
  let lastFrame = 0;

  function draw(now) {
    if (!bouquetRunning) return;

    if (now - lastFrame < 30) {
      bouquetAnimation = requestAnimationFrame(draw);
      return;
    }

    lastFrame = now;
    ctx.clearRect(0, 0, W, H);

    const elapsed = (now - startTime) / 1000;
    const groups = new Map();

    particles.forEach(p => {
      if (elapsed < p.delay) return;

      p.x += (p.tx - p.x) * p.speed;
      p.y += (p.ty - p.y) * p.speed;

      const shimmer = 0.8 + Math.sin(now * 0.002 + p.phase) * 0.18;

      if (!groups.has(p.color)) {
        groups.set(p.color, []);
      }

      groups.get(p.color).push({
        x: p.x,
        y: p.y,
        size: p.size,
        alpha: p.alpha * shimmer
      });
    });

    groups.forEach((items, color) => {
      ctx.beginPath();
      ctx.fillStyle = color;

      items.forEach(p => {
        ctx.globalAlpha = p.alpha;
        ctx.moveTo(p.x + p.size, p.y);
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      });

      ctx.fill();
    });

    ctx.globalAlpha = 1;
    bouquetAnimation = requestAnimationFrame(draw);
  }

  bouquetAnimation = requestAnimationFrame(draw);
}

function stopParticles() {
  bouquetRunning = false;

  if (bouquetAnimation) {
    cancelAnimationFrame(bouquetAnimation);
    bouquetAnimation = null;
  }
}

const continueBtn = $("continueBtn");

if (continueBtn) {
  continueBtn.addEventListener("click", () => {
    stopParticles();
    playSuccessSound();
    showScreen($("birthdayScreen"));
  });
}

/* =====================================================
   8. BIRTHDAY SCREEN
===================================================== */

const birthdayContinueBtn = $("birthdayContinueBtn");

if (birthdayContinueBtn) {
  birthdayContinueBtn.addEventListener("click", () => {
    playMagicSound();
    showScreen($("starWishScreen"));

    const shootingStar = $("shootingStar");

    if (shootingStar) {
      shootingStar.classList.remove("animate");
      void shootingStar.offsetWidth;
      shootingStar.classList.add("animate");
    }

    setTimeout(() => {
      if ($("starMessage")) {
        $("starMessage").textContent =
          "And somewhere in this universe, one star shines just like you...";
      }
    }, 2800);

    setTimeout(() => {
      $("revealPhotoBtn")?.classList.remove("hidden");
    }, 4300);
  });
}

/* =====================================================
   9. STAR PHOTO REVEAL
===================================================== */

const photoCanvas = $("photoCanvas");
const photoCtx = photoCanvas?.getContext("2d");
const sourcePhoto = $("sourcePhoto");

let photoAnimation = null;
let photoParticles = [];
let photoStarted = false;

function startPhotoReveal() {
  if (!photoCanvas || !photoCtx || !sourcePhoto || photoStarted) return;

  photoStarted = true;

  const width = 650;
  const height = 430;

  photoCanvas.width = width;
  photoCanvas.height = height;

  const offscreen = document.createElement("canvas");
  offscreen.width = width;
  offscreen.height = height;

  const offCtx = offscreen.getContext("2d");

  function buildParticles() {
    const imageWidth = sourcePhoto.naturalWidth;
    const imageHeight = sourcePhoto.naturalHeight;

    if (!imageWidth || !imageHeight) return;

    const scale = Math.min(
      width * 0.78 / imageWidth,
      height * 0.95 / imageHeight
    );

    const drawWidth = imageWidth * scale;
    const drawHeight = imageHeight * scale;

    const dx = (width - drawWidth) / 2;
    const dy = (height - drawHeight) / 2;

    offCtx.clearRect(0, 0, width, height);
    offCtx.drawImage(sourcePhoto, dx, dy, drawWidth, drawHeight);

    const pixels = offCtx.getImageData(0, 0, width, height).data;

    photoParticles = [];

    const spacing = 5;

    for (let y = 0; y < height; y += spacing) {
      for (let x = 0; x < width; x += spacing) {
        const index = (y * width + x) * 4;

        const red = pixels[index];
        const green = pixels[index + 1];
        const blue = pixels[index + 2];
        const alpha = pixels[index + 3];

        if (alpha < 40) continue;

        const max = Math.max(red, green, blue);
        const min = Math.min(red, green, blue);

        if (
          red > 238 &&
          green > 238 &&
          blue > 238 &&
          max - min < 20
        ) continue;

        photoParticles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          tx: x,
          ty: y,
          color: `rgb(${red},${green},${blue})`,
          delay: Math.random() * 3,
          phase: Math.random() * 6
        });
      }
    }

    animatePhoto();
  }

  function animatePhoto() {
    const start = performance.now();
    let lastFrame = 0;

    function draw(now) {
      if (!photoCanvas.isConnected) return;

      if (now - lastFrame < 35) {
        photoAnimation = requestAnimationFrame(draw);
        return;
      }

      lastFrame = now;

      const elapsed = (now - start) / 1000;

      photoCtx.clearRect(0, 0, width, height);

      photoParticles.forEach(p => {
        if (elapsed < p.delay) return;

        const progress = Math.min(
          1,
          Math.max(0, (elapsed - p.delay) / 4.5)
        );

        const ease = 1 - Math.pow(1 - progress, 3);

        const x = p.x + (p.tx - p.x) * ease;
        const y = p.y + (p.ty - p.y) * ease;

        const twinkle = progress >= 1
          ? 0.65 + Math.sin(now * 0.002 + p.phase) * 0.25
          : 1;

        photoCtx.globalAlpha = twinkle;
        photoCtx.fillStyle = p.color;

        photoCtx.beginPath();
        photoCtx.arc(x, y, 1.7, 0, Math.PI * 2);
        photoCtx.fill();
      });

      photoCtx.globalAlpha = 1;

      if (elapsed > 8) {
        $("songContinueBtn")?.classList.remove("hidden");
      }

      photoAnimation = requestAnimationFrame(draw);
    }

    photoAnimation = requestAnimationFrame(draw);
  }

  if (sourcePhoto.complete && sourcePhoto.naturalWidth > 0) {
    buildParticles();
  } else {
    sourcePhoto.onload = buildParticles;

    sourcePhoto.onerror = () => {
      console.error("Photo could not load:", sourcePhoto.src);
    };
  }
}

const revealPhotoBtn = $("revealPhotoBtn");

if (revealPhotoBtn) {
  revealPhotoBtn.addEventListener("click", () => {
    playTwinkleSound();
    showScreen($("photoRevealScreen"));
    startPhotoReveal();
  });
}

/* =====================================================
   10. SONG + AUDIO VISUALIZER
===================================================== */

const audio = $("dedicationAudio");
const visualizerCanvas = $("visualizerCanvas");
const visualizerCtx = visualizerCanvas?.getContext("2d");

let audioContext = null;
let analyser = null;
let audioSource = null;
let visualizerFrame = null;
let audioSetupDone = false;

function setupAudioVisualizer() {
  if (!audio || !visualizerCanvas || !visualizerCtx) return;

  visualizerCanvas.width = 420;
  visualizerCanvas.height = 135;

  if (!audioSetupDone) {
    audioSetupDone = true;

    audio.addEventListener("play", async () => {
      try {
        if (!audioContext) {
          const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

          if (!AudioContextClass) return;

          audioContext = new AudioContextClass();

          analyser = audioContext.createAnalyser();
          analyser.fftSize = 128;

          audioSource = audioContext.createMediaElementSource(audio);

          audioSource.connect(analyser);
          analyser.connect(audioContext.destination);
        }

        if (audioContext.state === "suspended") {
          await audioContext.resume();
        }

        drawVisualizer();
      } catch (error) {
        console.warn("Audio visualizer:", error);
      }
    });

    audio.addEventListener("pause", () => {
      if (visualizerFrame) {
        cancelAnimationFrame(visualizerFrame);
        visualizerFrame = null;
      }
    });

    audio.addEventListener("ended", () => {
      if (visualizerFrame) {
        cancelAnimationFrame(visualizerFrame);
        visualizerFrame = null;
      }
    });
  }

  drawIdleVisualizer();
}

function drawIdleVisualizer() {
  if (!visualizerCtx) return;

  const ctx = visualizerCtx;

  ctx.clearRect(0, 0, 420, 135);

  for (let i = 0; i < 35; i++) {
    const x = i * 12 + 5;
    const height = 5 + Math.sin(i * 0.5) * 4;

    ctx.fillStyle = "rgba(244,168,197,.5)";
    ctx.fillRect(x, 67 - height / 2, 4, height);
  }
}

function drawVisualizer() {
  if (!analyser || !visualizerCtx || !audio || audio.paused) return;

  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);

  const ctx = visualizerCtx;

  ctx.clearRect(0, 0, 420, 135);

  const barWidth = 5;
  const gap = 7;
  const total = 35;

  for (let i = 0; i < total; i++) {
    const value = data[i] || 0;
    const height = Math.max(4, (value / 255) * 100);

    const x = i * (barWidth + gap);
    const y = 67 - height / 2;

    const gradient = ctx.createLinearGradient(0, y, 0, y + height);

    gradient.addColorStop(0, "#f6d99b");
    gradient.addColorStop(1, "#d65a86");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(x, y, barWidth, height, 4);
    ctx.fill();
  }

  visualizerFrame = requestAnimationFrame(drawVisualizer);
}

const songContinueBtn = $("songContinueBtn");

if (songContinueBtn) {
  songContinueBtn.addEventListener("click", async () => {
    playMagicSound();
    showScreen($("songScreen"));

    setupAudioVisualizer();

    if (audio) {
      try {
        await audio.play();
      } catch (error) {
        console.warn("Audio playback needs a user tap:", error);
      }
    }
  });
}

/* =====================================================
   11. CUSTOM HEART PLAYER CONTROLS
===================================================== */

const customAudio = $("dedicationAudio");
const audioPlayBtn = $("audioPlayBtn");
const audioProgress = $("audioProgress");
const audioCurrentTime = $("audioCurrentTime");
const audioDuration = $("audioDuration");

function formatAudioTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

if (customAudio && audioPlayBtn && audioProgress) {
  audioPlayBtn.addEventListener("click", async () => {
    playClickSound();

    if (customAudio.paused) {
      try {
        await customAudio.play();
      } catch (error) {
        console.warn("Audio playback:", error);
      }
    } else {
      customAudio.pause();
    }
  });

  customAudio.addEventListener("play", () => {
    audioPlayBtn.textContent = "Ⅱ";
    audioPlayBtn.setAttribute("aria-label", "Pause song");
  });

  customAudio.addEventListener("pause", () => {
    audioPlayBtn.textContent = "▶";
    audioPlayBtn.setAttribute("aria-label", "Play song");
  });

  customAudio.addEventListener("loadedmetadata", () => {
    if (audioDuration) {
      audioDuration.textContent = formatAudioTime(customAudio.duration);
    }
  });

  customAudio.addEventListener("timeupdate", () => {
    if (!Number.isFinite(customAudio.duration)) return;

    const progress =
      (customAudio.currentTime / customAudio.duration) * 100;

    audioProgress.value = progress;

    audioProgress.style.background = `
      linear-gradient(to right,
        #f4a8c5 0%,
        #f4a8c5 ${progress}%,
        rgba(255,255,255,.2) ${progress}%,
        rgba(255,255,255,.2) 100%)
    `;

    if (audioCurrentTime) {
      audioCurrentTime.textContent =
        formatAudioTime(customAudio.currentTime);
    }
  });

  audioProgress.addEventListener("input", () => {
    if (!Number.isFinite(customAudio.duration)) return;

    customAudio.currentTime =
      (audioProgress.value / 100) * customAudio.duration;
  });

  customAudio.addEventListener("ended", () => {
    audioProgress.value = 0;
    audioPlayBtn.textContent = "▶";
  });
}

/* =====================================================
   12. GRAND FINALE
===================================================== */

const finaleEffects = $("finaleEffects");
let finaleCreated = false;

function createFinaleEffects() {
  if (!finaleEffects || finaleCreated) return;

  finaleCreated = true;

  for (let i = 0; i < 100; i++) {
    const star = document.createElement("div");

    star.className = "star";
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.animationDelay = Math.random() * 4 + "s";

    finaleEffects.appendChild(star);
  }

  for (let i = 0; i < 35; i++) {
    const rose = document.createElement("div");

    rose.textContent = "🌹";
    rose.style.position = "absolute";
    rose.style.left = Math.random() * 100 + "%";
    rose.style.top = "-30px";
    rose.style.fontSize = (12 + Math.random() * 18) + "px";
    rose.style.animation =
      `roseFall ${5 + Math.random() * 6}s linear infinite`;
    rose.style.animationDelay = Math.random() * 5 + "s";

    finaleEffects.appendChild(rose);
  }
}

const roseFallStyle = document.createElement("style");

roseFallStyle.textContent = `
@keyframes roseFall {
  0% { transform: translateY(-30px) rotate(0deg); opacity: 0; }
  10% { opacity: 1; }
  100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
}`;

document.head.appendChild(roseFallStyle);

/* Song page -> Grand finale */
const letterBtn = $("letterBtn");

if (letterBtn) {
  letterBtn.addEventListener("click", () => {
    customAudio?.pause();

    playGrandSound();
    showScreen($("finaleScreen"));
    createFinaleEffects();
  });
}

/* =====================================================
   13. FINAL ENVELOPE + LOVE LETTER
===================================================== */

const openLetterBtn = $("openLetterBtn");
const openEnvelopeBtn = $("openEnvelopeBtn");
const envelope = $("envelope");

let envelopeOpened = false;

if (openLetterBtn) {
  openLetterBtn.addEventListener("click", () => {
    playEnvelopeSound();
    showScreen($("letterScreen"));
  });
}

if (openEnvelopeBtn) {
  openEnvelopeBtn.addEventListener("click", async () => {
    if (envelopeOpened) return;

    envelopeOpened = true;

    playEnvelopeSound();

    envelope?.classList.add("open");
    openEnvelopeBtn.classList.add("hidden");

    $("letterHint")?.classList.add("hidden");

    await wait(1500);

    $("letterFooter")?.classList.remove("hidden");

    playSuccessSound();
  });
}

/* =====================================================
   14. INITIAL SCREEN STATE
===================================================== */

screens.forEach(screen => screen.classList.remove("active"));

$("intro")?.classList.add("active");

countdownOverlay?.classList.add("hidden");
dobReveal?.classList.add("hidden");
cakeContinueBtn?.classList.add("hidden");
$("cakeNextMessage")?.classList.add("hidden");
$("revealPhotoBtn")?.classList.add("hidden");
$("songContinueBtn")?.classList.add("hidden");
$("letterFooter")?.classList.add("hidden");

updateAgeDisplay();

console.log("Gomathi Birthday Website Loaded ❤️");
