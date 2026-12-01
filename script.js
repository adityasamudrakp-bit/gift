const opening = document.getElementById("opening");
const giftButton = document.getElementById("giftButton");
const story = document.getElementById("story");
const videoSection = document.getElementById("videoSection");
const video = document.getElementById("memoryVideo");
const videoError = document.getElementById("videoError");
const replayVideoButton = document.getElementById("videoReplayButton");
const music = document.getElementById("backgroundMusic");
const originalVideoParent = video.parentElement;
let started = false;
let replayMode = false;
let firstVideoFinished = false;
let musicStarted = false;

function stopMusic() {
  music.pause();
  music.currentTime = 0;
  musicStarted = false;
}

async function startMusic() {
  music.currentTime = 0;
  try {
    await music.play();
    musicStarted = true;
  } catch (error) {
    // iOS Safari may block delayed autoplay. The next real scroll/tap retries it.
    musicStarted = false;
  }
}

function openGift() {
  if (started) return;
  started = true;
  replayMode = false;
  firstVideoFinished = false;
  stopMusic();
  giftButton.classList.add("opening-now");
  giftButton.disabled = true;
  story.style.display = "block";
  story.classList.add("visible");
  videoError.style.display = "none";
  replayVideoButton.hidden = true;
  videoSection.classList.remove("finished", "replay-mode");
  video.currentTime = 0;
  document.body.appendChild(video);
  video.classList.add("opening-reveal");
  const playPromise = video.play();
  requestAnimationFrame(() => requestAnimationFrame(() => video.classList.add("reveal-full")));
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => { videoError.style.display = "flex"; });
  }
  window.setTimeout(() => {
    opening.style.transition = "opacity .45s ease";
    opening.style.opacity = "0";
  }, 650);
  window.setTimeout(() => { opening.style.display = "none"; }, 1150);
}

giftButton.addEventListener("click", openGift);

video.addEventListener("ended", () => {
  originalVideoParent.appendChild(video);
  video.classList.remove("opening-reveal", "reveal-full");
  videoSection.classList.add("finished");
  replayVideoButton.hidden = false;

  if (replayMode) {
    replayMode = false;
    // Music resumes from the beginning after the replayed video ends.
    startMusic();
  } else {
    firstVideoFinished = true;
    // Music is triggered by the visitor's scroll gesture into the letter.
  }
  window.scrollTo({ top: videoSection.offsetTop, behavior: "smooth" });
});

replayVideoButton.addEventListener("click", async () => {
  stopMusic();
  replayMode = true;
  replayVideoButton.hidden = true;
  videoSection.classList.remove("finished");
  videoSection.classList.add("replay-mode");
  video.currentTime = 0;
  try {
    await video.play();
  } catch (error) {
    videoError.style.display = "flex";
  }
});

// Start the soundtrack on the visitor's first scroll after the initial film.
// If iOS blocks it, a later touch/scroll retries without adding a music toggle.
function tryStartMusicFromInteraction() {
  if (firstVideoFinished && !replayMode && !musicStarted) startMusic();
}
window.addEventListener("scroll", tryStartMusicFromInteraction, { passive: true });
window.addEventListener("touchstart", tryStartMusicFromInteraction, { passive: true });

video.addEventListener("error", () => {
  videoError.style.display = "flex";
  videoError.querySelector("small").textContent = "Pastikan file memories.mp4 tersedia di folder assets.";
});

document.getElementById("replayButton").addEventListener("click", () => {
  stopMusic();
  video.pause();
  video.currentTime = 0;
  originalVideoParent.appendChild(video);
  video.classList.remove("opening-reveal", "reveal-full");
  videoSection.classList.remove("finished", "replay-mode");
  replayVideoButton.hidden = true;
  firstVideoFinished = false;
  replayMode = false;
  story.classList.remove("visible");
  story.style.display = "none";
  opening.style.display = "block";
  opening.style.opacity = "1";
  opening.style.transition = "";
  giftButton.classList.remove("opening-now");
  giftButton.disabled = false;
  started = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const revealTargets = document.querySelectorAll(".letter-section .kicker,.letter-section h1,.letter-section .divider,.letter-section .letter,.letter-section .signature,.gallery-section .reveal,.closing-section .closing-final,.closing-section .replay-button");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, obs) => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("is-visible"); obs.unobserve(entry.target); }
  }), { threshold: .12, rootMargin: "0px 0px -35px 0px" });
  revealTargets.forEach(element => observer.observe(element));
} else {
  revealTargets.forEach(element => element.classList.add("is-visible"));
}

document.querySelectorAll(".photo-frame img").forEach(image => {
  image.addEventListener("load", () => image.parentElement.classList.add("has-photo"));
  if (image.complete && image.naturalWidth > 0) image.parentElement.classList.add("has-photo");
});
