(() => {
  const mount = document.getElementById("analyticsApp");
  if (!mount) return;

  const PAGE_SIZE = 12;
  let reviews = [];
  let category = "All";
  let minRating = 0;
  let query = "";
  let page = 1;

  const render = () => {
    const filtered = reviews.filter((r) => {
      const matchCat = category === "All" || r.category === category;
      const matchRate = r.rating >= minRating;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        r.author.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q);
      return matchCat && matchRate && matchQ;
    });

    const avg = filtered.length
      ? (filtered.reduce((acc, r) => acc + r.rating, 0) / filtered.length).toFixed(1)
      : "0.0";

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    page = Math.min(page, totalPages);
    const slice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const categories = ["All", ...new Set(reviews.map((r) => r.category))];

    mount.innerHTML = `
      <div class="cards" style="margin-bottom:20px;">
        <div class="card"><div class="card-num">TOTAL</div><h3>${filtered.length}</h3><p>Matching reviews (of ${reviews.length})</p></div>
        <div class="card"><div class="card-num">AVG</div><h3>${avg} ★</h3><p>Average rating in view</p></div>
        <div class="card"><div class="card-num">PAGE</div><h3>${page} / ${totalPages}</h3><p>${PAGE_SIZE} items per page</p></div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:20px;align-items:center;">
        ${categories
          .map(
            (c) =>
              `<button type="button" class="btn ${c === category ? "btn-primary" : "btn-ghost"}" data-cat="${c}">${c}</button>`
          )
          .join("")}
        <select id="ratingFilter" style="padding:10px 12px;border-radius:10px;background:#1b130e;color:#fff;border:1px solid rgba(255,255,255,0.16);">
          <option value="0" ${minRating === 0 ? "selected" : ""}>All ratings</option>
          <option value="3" ${minRating === 3 ? "selected" : ""}>3★ and up</option>
          <option value="4" ${minRating === 4 ? "selected" : ""}>4★ and up</option>
          <option value="5" ${minRating === 5 ? "selected" : ""}>5★ only</option>
        </select>
        <input id="searchInput" type="search" value="${query.replace(/"/g, "&quot;")}" placeholder="Search reviews..." style="flex:1;min-width:180px;padding:10px 12px;border-radius:10px;background:#1b130e;color:#fff;border:1px solid rgba(255,255,255,0.16);" />
      </div>

      <div class="cards">
        ${
          slice.length
            ? slice
                .map(
                  (r) => `
              <article class="card">
                <div class="card-num">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)} · ${r.category}</div>
                <h3>${r.author}</h3>
                <p>${r.comment}</p>
                <small style="opacity:.7;">${r.date}</small>
              </article>`
                )
                .join("")
            : `<p>No reviews match these filters.</p>`
        }
      </div>

      <div style="display:flex;gap:10px;margin-top:20px;align-items:center;">
        <button type="button" class="btn btn-ghost" id="prevPage" ${page <= 1 ? "disabled" : ""}>← Prev</button>
        <span>Page ${page} of ${totalPages}</span>
        <button type="button" class="btn btn-ghost" id="nextPage" ${page >= totalPages ? "disabled" : ""}>Next →</button>
      </div>
    `;

    mount.querySelectorAll("[data-cat]").forEach((btn) =>
      btn.addEventListener("click", () => {
        category = btn.dataset.cat;
        page = 1;
        render();
      })
    );
    mount.querySelector("#ratingFilter")?.addEventListener("change", (e) => {
      minRating = Number(e.target.value);
      page = 1;
      render();
    });
    mount.querySelector("#searchInput")?.addEventListener("input", (e) => {
      query = e.target.value;
      page = 1;
      render();
    });
    mount.querySelector("#prevPage")?.addEventListener("click", () => {
      page = Math.max(1, page - 1);
      render();
    });
    mount.querySelector("#nextPage")?.addEventListener("click", () => {
      page = Math.min(totalPages, page + 1);
      render();
    });
  };

  fetch("data/reviews.json")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      reviews = Array.isArray(data) ? data : [];
      render();
    })
    .catch((err) => {
      mount.innerHTML = `<p>Failed to load reviews: ${err.message}</p>`;
    });
})();
