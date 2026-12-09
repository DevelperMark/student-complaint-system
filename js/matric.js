"use strict";
/* matric.js: group page where every student adds their matric number. */
ready(function () {
  const me = guard();
  if (!me) return;
  const admin = me.role === "admin";
  const members = () =>
    registered().sort((a, b) => a.matric.localeCompare(b.matric));
  const waiting = () => students().filter((u) => !u.matric);

  function render() {
    const m = members(),
      w = waiting(),
      t = students().length,
      pct = t ? Math.round((m.length / t) * 100) : 0;
    const left = admin
      ? `<section class="card"><h2>Registry summary</h2><div class="prog"><i style="width:${pct}%"></i></div><span class="meta">${m.length} of ${t} students registered (${pct}%)</span>${rules()}</section>`
      : `<section class="card"><h2>My matric number</h2>
        <form id="mform" class="form" novalidate><label for="mnum">Matric number</label><input id="mnum" value="${esc(me.matric)}" placeholder="${MATRIC.example}" autocomplete="off" autocapitalize="characters" spellcheck="false">
        <p id="hint" class="hint">${me.matric ? "Registered. You can change it below." : ""}</p><button class="btn accent">${me.matric ? "Update matric number" : "Save matric number"}</button></form>
        ${me.matric ? `<p><button id="shareMe" class="btn small ghost">Send my entry on WhatsApp</button></p>` : ""}${rules()}</section>`;
    $("#app").innerHTML =
      `<div class="pagehead"><div><h1>Matric numbers</h1><p>Everyone in the group adds theirs here. ${m.length} of ${t} done.</p></div><img src="images/matric.svg" alt=""></div>
      <div class="cols"><div class="stack">${left}</div>
      <section class="card"><div class="row"><h2>Group list</h2><div class="tools"><button id="csv" class="btn small ghost">${icon("download")}CSV</button><button id="copy" class="btn small ghost">${icon("copy")}Copy</button></div></div>
      <input id="search" placeholder="Search name or matric number"><div class="tbl"><table style="min-width:0"><thead><tr><th>No.</th><th>Name</th><th>Matric number</th><th>Added</th></tr></thead><tbody id="rows"></tbody></table></div>
      ${w.length ? `<p class="meta" style="margin-top:14px">Still waiting for (${w.length}):</p><div class="chips">${w.map((u) => `<span class="chip">${esc(u.name)}</span>`).join("")}</div>` : '<p class="meta" style="margin-top:14px">Everyone has registered.</p>'}</section></div>`;
    drawRows();
    bind();
    renderBell();
  }
  const rules = () =>
    `<ul class="rules"><li>Format: <b>${MATRIC.example}</b></li><li>It must end with <b>4 or 5</b></li><li>You can type just the last 4 digits, e.g. <b>0074</b></li><li>Each matric number can only be used once</li></ul>`;
  function drawRows() {
    const q = ($("#search").value || "").toLowerCase(),
      m = members().filter((u) =>
        (u.name + u.matric).toLowerCase().includes(q),
      );
    $("#rows").innerHTML = m.length
      ? m
          .map(
            (u, i) =>
              `<tr class="${u.id === me.id ? "me" : ""}"><td>${i + 1}</td><td>${esc(u.name)}${u.id === me.id ? ' <span class="chip">You</span>' : ""}</td><td><b>${esc(u.matric)}</b></td><td>${u.matricDate ? fmt(u.matricDate) : ""}</td></tr>`,
          )
          .join("")
      : '<tr><td colspan="4" class="empty">No matric numbers yet.</td></tr>';
  }
  function bind() {
    $("#search").oninput = drawRows;
    const lines = () =>
      members()
        .map((u, i) => `${i + 1}. ${u.name} - ${u.matric}`)
        .join("\n");
    $("#csv").onclick = () => {
      const rows = [
        ["No", "Name", "Matric number", "Date added"],
        ...members().map((u, i) => [
          i + 1,
          u.name,
          u.matric,
          u.matricDate ? fmt(u.matricDate) : "",
        ]),
      ];
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob(
          [
            rows
              .map((r) =>
                r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","),
              )
              .join("\n"),
          ],
          { type: "text/csv" },
        ),
      );
      a.download = "matric-list.csv";
      a.click();
    };
    $("#copy").onclick = () =>
      navigator.clipboard.writeText(lines()).then(
        () => toast("List copied."),
        () => toast("Could not copy on this device."),
      );
    if (admin) return;
    const input = $("#mnum"),
      hint = $("#hint"),
      show = (r) => {
        hint.textContent = r.msg;
        hint.className = "hint " + (r.ok ? "ok" : "bad");
        input.className = r.ok ? "ok" : "bad";
      };
    input.onfocus = () => {
      if (!input.value) input.value = MATRIC.prefix;
    };
    input.oninput = () => {
      input.value = input.value.toUpperCase();
      const r = checkMatric(input.value);
      if (input.value === MATRIC.prefix) {
        hint.textContent = "";
        input.className = "";
      } else show(r);
    };
    $("#mform").onsubmit = (e) => {
      e.preventDefault();
      const r = checkMatric(input.value);
      if (!r.ok) {
        show(r);
        return;
      }
      const users = Store.get("users", []);
      if (users.some((u) => u.id !== me.id && u.matric === r.value)) {
        show({
          ok: false,
          msg: "That matric number is already registered by another student.",
        });
        return;
      }
      Store.set(
        "users",
        users.map((u) =>
          u.id === me.id
            ? { ...u, matric: r.value, matricDate: new Date().toISOString() }
            : u,
        ),
      );
      notify("admin", `${me.name} registered matric number ${r.value}`);
      me.matric = r.value;
      toast("Matric number saved.");
      render();
    };
    const sh = $("#shareMe");
    if (sh)
      sh.onclick = () =>
        window.open(
          "https://wa.me/?text=" +
            encodeURIComponent(`${me.name}: ${me.matric}`),
          "_blank",
        );
  }
  onData = render;
  render();
});
