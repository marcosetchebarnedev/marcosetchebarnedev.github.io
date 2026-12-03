const aiStage = document.querySelector(".ai-stage");
const promptLine = aiStage.querySelector(".ai-session-input");
const replay = aiStage.querySelector(".ai-replay");
const pause = aiStage.querySelector(".ai-pause");
const timeline = [...aiStage.querySelectorAll("[data-enter]")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const stepDurations = [0, 1530, 950, 1050, 620, 1090, 870, 1000, 880];
const completeStep = stepDurations.length;
let step = 0;
let timer;
let deadline;
let remaining;
let paused = false;

function showStep(next) {
  step = next;
  aiStage.dataset.step = String(step);
  timeline.forEach(item => {
    const { enter, finish } = item.dataset;
    item.dataset.state = step < Number(enter) ? "waiting" : step < Number(finish) ? "active" : "done";
  });
}

function setPaused(next) {
  paused = next;
  aiStage.classList.toggle("is-paused", paused);
  const label = paused ? pause.dataset.resume : pause.dataset.pause;
  pause.setAttribute("aria-label", label);
  pause.title = label;
}

function stopWorkflow() {
  clearTimeout(timer);
  aiStage.classList.remove("is-playing");
  pause.setAttribute("aria-disabled", "true");
  setPaused(false);
}

function advanceAfter(delay) {
  deadline = performance.now() + delay;
  timer = setTimeout(() => {
    showStep(step + 1);
    if (step === completeStep) {
      stopWorkflow();
      return;
    }
    advanceAfter(stepDurations[step]);
  }, delay);
}

function playWorkflow() {
  if (reducedMotion.matches) return;
  observer.disconnect();
  stopWorkflow();
  // Commit the reset so replay restarts the current CSS animation too.
  showStep(0);
  void aiStage.offsetWidth;
  aiStage.classList.add("is-playing");
  pause.setAttribute("aria-disabled", "false");
  showStep(1);
  advanceAfter(stepDurations[1]);
}

function togglePause() {
  if (pause.getAttribute("aria-disabled") === "true") return;
  if (paused) {
    setPaused(false);
    advanceAfter(remaining);
  } else {
    remaining = Math.max(0, deadline - performance.now());
    clearTimeout(timer);
    setPaused(true);
  }
}

const observer = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .95)) playWorkflow();
}, { rootMargin: "-65px 0px -100px", threshold: .95 });

function setMotionPreference() {
  stopWorkflow();
  observer.disconnect();
  replay.hidden = reducedMotion.matches;
  pause.hidden = reducedMotion.matches;
  showStep(reducedMotion.matches ? completeStep : 0);
  if (!reducedMotion.matches) observer.observe(promptLine);
}

replay.addEventListener("click", playWorkflow);
pause.addEventListener("click", togglePause);
reducedMotion.addEventListener("change", setMotionPreference);
setMotionPreference();
