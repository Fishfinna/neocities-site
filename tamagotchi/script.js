let isClock = false;
let clockInterval = null;

let food = 0;

window.addEventListener("load", () => {
  const canvas = document.getElementById("canvas");
  const clock = document.getElementById("clock");
  const ctx = canvas.getContext("2d");
  const petImg = document.getElementById("pet");
  const leftButton = document.querySelector(".left-device-button");
  const rightButton = document.querySelector(".right-device-button");
  const middleButton = document.querySelector(".middle-device-button");
  const deviceButtons = document.querySelectorAll('[class$="device-button"]');
  const screenTrack = document.querySelector(".screen-track");
  const screenIcons = document.getElementById("screen-icons");
  const screenIconButtons = screenIcons.querySelectorAll("button");

  rightButton.addEventListener("click", () => {
    setClockMode(!isClock);
  });

  function setClockMode(enabled) {
    isClock = enabled;
    screenTrack.classList.toggle("show-clock", isClock);
    screenIconButtons.forEach((button) =>
      button.classList.toggle("hidden", isClock),
    );

    clearInterval(clockInterval);
    if (isClock) {
      updateClock(); // show the right time immediately
      clockInterval = setInterval(updateClock, 1000);
    }
  }

  const audio = new Audio(
    "https://fishfinna.github.io/neocities-site/assets/audio/effects/a.wav",
  );
  audio.volume = 0.25;

  function resizeCanvas() {
    const size = canvas.clientWidth;
    canvas.width = size;
    canvas.height = size;
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    centerPet();
  });

  const pet = {
    x: 0,
    y: 0,
    size: 0,
    speed: 0.4,
    direction: 1,
    walkTimer: 0,
    nextDecision: 0,
  };

  function centerPet() {
    pet.size = canvas.width * 0.4;
    pet.x = (canvas.width - pet.size) / 2;
    pet.y = canvas.height - pet.size - 30;
  }

  function decideNextAction() {
    pet.nextDecision = 60 + Math.random() * 180;
    if (Math.random() < 0.6) {
      pet.walkTimer = pet.nextDecision;
      pet.direction = Math.random() < 0.5 ? -1 : 1;
    } else {
      pet.walkTimer = 0;
    }
  }

  function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (pet.walkTimer > 0) {
      pet.x += pet.speed * pet.direction;
      pet.walkTimer--;
    } else {
      pet.nextDecision--;
      if (pet.nextDecision <= 0) decideNextAction();
    }

    if (pet.x <= 0) {
      pet.x = 0;
      pet.direction = 1;
      pet.walkTimer = 60 + Math.random() * 120;
    }
    if (pet.x + pet.size >= canvas.width) {
      pet.x = canvas.width - pet.size;
      pet.direction = -1;
      pet.walkTimer = 60 + Math.random() * 120;
    }

    ctx.imageSmoothingEnabled = false;
    ctx.save();
    if (pet.direction === 1) {
      ctx.translate(pet.x + pet.size, pet.y);
      ctx.scale(-1, 1);
      ctx.drawImage(petImg, 0, 0, pet.size, pet.size);
    } else {
      ctx.drawImage(petImg, pet.x, pet.y, pet.size, pet.size);
    }
    ctx.restore();

    requestAnimationFrame(update);
  }

  petImg.style.display = "none";
  resizeCanvas();
  centerPet();
  decideNextAction();
  update();

  deviceButtons.forEach((button) => {
    button.addEventListener("click", () => {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    });
  });

  let target = -1;
  const selectedName = "selected";

  leftButton.addEventListener("click", () => {
    if (isClock) return;
    const buttonCount = screenIconButtons.length;
    if (target > -1) screenIconButtons[target].classList.remove(selectedName);
    target = target + 1 < buttonCount ? target + 1 : 0;
    screenIconButtons[target].classList.add(selectedName);
    console.log(screenIconButtons[target]);
  });

  middleButton.addEventListener("click", () => {
    if (isClock || target === -1) return;
    screenIconButtons[target].click();
  });

  setClockMode(isClock);
});

function feed() {
  console.log("feed");
  food += 1;
}

function bath() {
  console.log("bath");
}

const timeEl = document.getElementById("time");
const dateEl = document.getElementById("date");

function ordinal(day) {
  if (day >= 11 && day <= 13) return `${day}th`;
  const suffix = { 1: "st", 2: "nd", 3: "rd" }[day % 10] || "th";
  return `${day}${suffix}`;
}

function updateClock() {
  const now = new Date();

  const hours = now.getHours() % 12 || 12; // 12-hour, so 0 becomes 12
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const period = now.getHours() >= 12 ? "PM" : "AM";
  timeEl.textContent = `${hours}:${minutes} ${period}`;

  const month = now.toLocaleString("en-US", { month: "short" });
  dateEl.textContent = `${month} ${ordinal(now.getDate())}, ${now.getFullYear()}`;
}
