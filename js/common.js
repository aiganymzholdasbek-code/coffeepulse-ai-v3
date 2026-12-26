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
(() => {
  if (document.getElementById("cpChatWidget")) return;

  const style = document.createElement("style");
  style.textContent = `
    #cpChatWidget{position:fixed;right:20px;bottom:20px;z-index:9999;font-family:inherit}
    #cpChatBtn{padding:12px 16px;border-radius:999px;border:1px solid #d97736;background:#d97736;color:#120d0a;font-weight:700;cursor:pointer;box-shadow:0 10px 26px rgba(0,0,0,.4)}
    #cpChatBox{position:fixed;right:20px;bottom:74px;width:340px;max-width:calc(100vw - 32px);height:450px;display:none;flex-direction:column;background:#16100c;color:#f3ece6;border:1px solid rgba(255,255,255,.18);border-radius:14px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,.6)}
    #cpChatBox.open{display:flex}
    #cpChatHead{padding:12px 14px;font-weight:700;border-bottom:1px solid rgba(255,255,255,.12);display:flex;justify-content:space-between;align-items:center}
    #cpChatMsgs{padding:12px;overflow:auto;display:flex;flex-direction:column;gap:8px;font-size:13px;flex:1}
    .cp-msg{padding:9px 11px;border-radius:10px;line-height:1.45;white-space:pre-line}
    .cp-bot{background:rgba(255,255,255,.08)}
    .cp-user{background:rgba(217,119,54,.28);align-self:flex-end;max-width:85%}
    #cpQuick{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 10px}
    .cp-chip{font-size:11px;padding:5px 8px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.04);color:#f3ece6;cursor:pointer}
    #cpChatForm{display:flex;border-top:1px solid rgba(255,255,255,.12)}
    #cpChatInput{flex:1;padding:11px;background:transparent;border:0;color:#fff;outline:none;font-size:13px}
    #cpChatForm button{padding:0 14px;background:#d97736;color:#120d0a;border:0;font-weight:700;cursor:pointer}
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "cpChatWidget";
  root.innerHTML = `
    <div id="cpChatBox">
      <div id="cpChatHead">
        <span>CoffeePulse AI Bot</span>
        <button id="cpChatClose" type="button" style="background:none;border:0;color:#fff;cursor:pointer;font-size:16px">✕</button>
      </div>
      <div id="cpChatMsgs">
        <div class="cp-msg cp-bot">Привет! Задай вопрос про сайт, разделы или 55 отзывов (рейтинг, категории, жалобы, лучшие отзывы).</div>
      </div>
      <div id="cpQuick">
        <button type="button" class="cp-chip" data-q="какой средний рейтинг">Средний рейтинг</button>
        <button type="button" class="cp-chip" data-q="худшие отзывы">Жалобы</button>
        <button type="button" class="cp-chip" data-q="что в ai studio">AI Studio</button>
      </div>
      <form id="cpChatForm">
        <input id="cpChatInput" placeholder="Напиши вопрос..." autocomplete="off" />
        <button type="submit">→</button>
      </form>
    </div>
    <button id="cpChatBtn" type="button">AI Bot</button>
  `;
  document.body.appendChild(root);

  const box = root.querySelector("#cpChatBox");
  const msgs = root.querySelector("#cpChatMsgs");
  const input = root.querySelector("#cpChatInput");

  const addMsg = (text, who) => {
    const el = document.createElement("div");
    el.className = `cp-msg cp-${who}`;
    el.textContent = text;
    msgs.appendChild(el);
    msgs.scrollTop = msgs.scrollHeight;
  };

  let reviewsCache = null;
  const getReviews = async () => {
    if (reviewsCache) return reviewsCache;
    try {
      const res = await fetch("data/reviews.json");
      const data = await res.json();
      reviewsCache = Array.isArray(data) ? data : (data.reviews || []);
    } catch {
      reviewsCache = [];
    }
    return reviewsCache;
  };

  const answerQuestion = async (rawQ) => {
    const q = rawQ.toLowerCase().trim();
    const list = await getReviews();

    if (q.includes("studio") || q.includes("промпт")) {
      return "AI Studio (ai-studio.html) хранит шаблоны промптов для сводок настроений и брифингов смены.";
    }
    if (q.includes("agent") || q.includes("ответ")) {
      return "AI Agent (ai-agent.html) помогает готовить черновики ответов гостям с учётом тона и правил.";
    }
    if (q.includes("автор") || q.includes("кто сделал") || q.includes("about")) {
      return "Проект CoffeePulse AI: Aiganym Zholdasbek и Dildana Dilmurat, Narxoz University (ICT, 2026).";
    }

    if (!list.length) {
      return "Не удалось прочитать data/reviews.json. Проверь, что сайт открыт через сервер/GitHub Pages, а не как локальный файл.";
    }

    const total = list.length;
    const avg = (list.reduce((s, r) => s + Number(r.rating || 0), 0) / total).toFixed(2);

    if (q.includes("рейтинг") || q.includes("средн") || q.includes("сколько отзывов") || q.includes("avg")) {
      const byCat = {};
      for (const r of list) {
        const c = r.category || "Other";
        byCat[c] = (byCat[c] || 0) + 1;
      }
      const catsText = Object.entries(byCat).map(([k, v]) => `${k}: ${v}`).join(", ");
      return `Всего отзывов: ${total}, средний рейтинг: ${avg}★.\nПо категориям: ${catsText}.`;
    }

    if (q.includes("худш") || q.includes("жалоб") || q.includes("плох") || q.includes("низк")) {
      const low = list.filter((r) => Number(r.rating) <= 2).slice(0, 3);
      if (!low.length) return "Отзывов с рейтингом ≤ 2★ не найдено.";
      return "Примеры низких оценок:\n" + low.map((r) => `• ${r.author} (${r.rating}★, ${r.category}): ${r.comment}`).join("\n");
    }

    if (q.includes("лучш") || q.includes("топ") || q.includes("5")) {
      const top = list.filter((r) => Number(r.rating) === 5).slice(0, 3);
      if (!top.length) return "Отзывов на 5★ не найдено.";
      return "Примеры 5★:\n" + top.map((r) => `• ${r.author} (${r.category}): ${r.comment}`).join("\n");
    }

    const matched = list.filter((r) =>
      String(r.category || "").toLowerCase().includes(q) ||
      String(r.comment || "").toLowerCase().includes(q) ||
      String(r.author || "").toLowerCase().includes(q)
    );

    if (matched.length) {
      const sample = matched.slice(0, 3).map((r) => `• ${r.author} (${r.rating}★, ${r.category}): ${r.comment}`).join("\n");
      return `Нашёл ${matched.length} совпадений:\n${sample}`;
    }

    return `Всего ${total} отзывов (средний ${avg}★). Попробуй спросить: «средний рейтинг», «жалобы», «лучшие отзывы» или название категории (Espresso, Pastry, Service, Atmosphere, Value).`;
  };

  const send = async (text) => {
    const clean = text.trim();
    if (!clean) return;
    addMsg(clean, "user");
    const reply = await answerQuestion(clean);
    addMsg(reply, "bot");
  };

  root.querySelector("#cpChatBtn").onclick = () => box.classList.toggle("open");
  root.querySelector("#cpChatClose").onclick = () => box.classList.remove("open");
  root.querySelectorAll(".cp-chip").forEach((chip) => {
    chip.onclick = () => {
      box.classList.add("open");
      send(chip.dataset.q);
    };
  });
  root.querySelector("#cpChatForm").onsubmit = (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = "";
    send(val);
  };
})();
