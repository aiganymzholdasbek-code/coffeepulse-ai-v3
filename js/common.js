document.addEventListener("DOMContentLoaded", () => {
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach((a) => {
    const href = (a.getAttribute("href") || "").replace("./", "");
    a.classList.toggle("active", href === current);
  });

  const audio = new Audio("The_Gentle_Calculation.mp3");
  audio.loop = true;
  audio.volume = 0.25;

  const musicBtn = document.getElementById("musicToggle");
  if (musicBtn) {
    const sync = () => {
      const playing = !audio.paused;
      musicBtn.textContent = playing ? "♫ Music: ON" : "♫ Music: OFF";
      musicBtn.classList.toggle("is-on", playing);
    };
    sync();

    musicBtn.addEventListener("click", async () => {
      try {
        if (audio.paused) await audio.play();
        else audio.pause();
      } catch (e) {
        console.error("Audio error:", e);
      }
      sync();
    });
  }

  const topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.className = "to-top";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.textContent = "↑";
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(topBtn);
});
