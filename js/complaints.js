"use strict";
/* complaints.js: students write and track complaints, the admin reviews and replies. */
ready(function () {
  const me = guard();
  if (!me) return;
  const all = () => Store.get("complaints", []);
  me.role === "admin" ? adminView() : studentView();

  function studentView() {
    const mine = () => all().filter((c) => c.studentId === me.id);
    $("#app").innerHTML =
      `<div class="pagehead"><div><h1>Complaints</h1><p>Write a new complaint and follow every reply.</p></div><img src="images/empty.svg" alt=""></div><div id="stats" class="stats"></div>
      <div class="cols"><div class="stack"><section class="card"><h2>New complaint</h2><form id="complaintForm" class="form"><label for="category">What is it about?</label><select id="category" name="category">${CATS.map((c) => `<option>${c}</option>`).join("")}</select>
      <label for="title">Short title</label><input id="title" name="title" maxlength="100" required placeholder="e.g. Fan not working in Hall B">
      <label for="description">Tell us what happened</label><textarea id="description" name="description" required placeholder="Include dates, places and names where you can."></textarea>
      <label for="file">Photo or document (optional)</label><input id="file" name="file" type="file"><p class="error" role="alert"></p><button class="btn accent">Submit complaint</button></form></section>
      <section class="card"><h2>How it works</h2><ol class="steps"><li>You submit and get a ticket ID.</li><li>The admin reads it and replies.</li><li>You get a bell notification when it changes.</li><li>Once resolved, tell us how we did.</li></ol></section></div>
      <section class="card"><h2>My complaints</h2><input id="search" placeholder="Search by ticket ID or title"><div id="list"></div></section></div>`;
    const card = (
      c,
    ) => `<article class="item"><div class="row"><b>${c.id}</b>${badge(c.status)}</div><h3>${esc(c.title)}</h3>
      <p class="meta">${catTag(c.category)} &middot; ${fmt(c.date)}${c.file ? " &middot; " + esc(c.file) : ""}</p><p>${esc(c.description)}</p>
      ${c.reply ? `<div class="reply"><b>Admin replied:</b> ${esc(c.reply)}</div>` : ""}
      ${
        c.status === "Resolved"
          ? c.rating
            ? `<p class="meta">Your rating: ${"&#9733;".repeat(c.rating)}</p>`
            : `<div class="fb" data-id="${c.id}"><select><option value="5">5 - Excellent</option><option value="4">4 - Good</option><option value="3">3 - Fair</option><option value="2">2 - Poor</option><option value="1">1 - Very poor</option></select><button class="btn small">Send feedback</button></div>`
          : ""
      }</article>`;
    function render() {
      const q = $("#search").value.toLowerCase(),
        l = mine();
      stats(l);
      const shown = l
        .filter((c) => (c.id + c.title).toLowerCase().includes(q))
        .reverse();
      $("#list").innerHTML = shown.length
        ? shown.map(card).join("")
        : '<div class="empty"><img src="images/empty.svg" alt=""><p>No complaints here yet.<br>Anything bothering you? Use the form and we will take it from there.</p></div>';
      renderBell();
    }
    onData = render;
    $("#search").oninput = render;
    $("#complaintForm").onsubmit = (e) => {
      e.preventDefault();
      const f = e.target,
        v = Object.fromEntries(new FormData(f)),
        er = $(".error", f);
      if (!v.title.trim() || v.description.trim().length < 10) {
        er.textContent =
          "Please add a title and describe the problem (at least 10 characters).";
        return;
      }
      const list = all(),
        id = "SC-" + (1001 + list.length);
      list.push({
        id,
        studentId: me.id,
        student: me.name,
        category: v.category,
        title: v.title.trim(),
        description: v.description.trim(),
        file: f.file.files[0] ? f.file.files[0].name : "",
        status: "Pending",
        date: new Date().toISOString(),
        reply: "",
      });
      Store.set("complaints", list);
      notify("admin", `New complaint ${id} from ${me.name}: ${v.title.trim()}`);
      f.reset();
      er.textContent = "";
      toast("Submitted! Your ticket ID is " + id);
      render();
    };
    $("#list").onclick = (e) => {
      const box = e.target.closest(".fb");
      if (!box || e.target.tagName !== "BUTTON") return;
      const rating = +$("select", box).value;
      Store.set(
        "complaints",
        all().map((c) => (c.id === box.dataset.id ? { ...c, rating } : c)),
      );
      notify("admin", `${me.name} rated ${box.dataset.id}: ${rating}/5`);
      toast("Thanks for your feedback!");
      render();
    };
    render();
    if (location.hash === "#new") $("#title").focus();
  }

  function adminView() {
    $("#app").innerHTML =
      `<div class="pagehead"><div><h1>All complaints</h1><p>Open a complaint to reply and change its status.</p></div><img src="images/empty.svg" alt=""></div><div id="stats" class="stats"></div>
      <section class="card"><div class="filters"><input id="search" placeholder="Search ID, student or title"><select id="fstatus"><option value="">All statuses</option>${STATUS.map((s) => `<option>${s}</option>`).join("")}</select><select id="fcat"><option value="">All categories</option>${CATS.map((c) => `<option>${c}</option>`).join("")}</select></div>
      <div class="tbl"><table><thead><tr><th>ID</th><th>Student</th><th>Category</th><th>Title</th><th>Date</th><th>Status</th><th></th></tr></thead><tbody id="rows"></tbody></table></div></section>
      <dialog id="dlg"><div id="dBody"></div><form id="dForm" class="form"><label for="dStatus">Status</label><select id="dStatus"></select><label for="dReply">Reply to the student</label><textarea id="dReply"></textarea>
      <div class="acts"><button class="btn accent">Save and notify</button><button type="button" id="dClose" class="btn ghost">Cancel</button></div></form></dialog>`;
    const dlg = $("#dlg");
    let current = null;
    function open(c) {
      current = c.id;
      $("#dBody").innerHTML =
        `<h2>${c.id}: ${esc(c.title)}</h2><p class="meta">${esc(c.student)} &middot; ${catTag(c.category)} &middot; ${fmt(c.date)}${c.file ? " &middot; " + esc(c.file) : ""}</p><p>${esc(c.description)}</p>${c.rating ? `<p class="meta">Student rating: ${"&#9733;".repeat(c.rating)}</p>` : ""}`;
      $("#dStatus").innerHTML = STATUS.map(
        (s) => `<option ${s === c.status ? "selected" : ""}>${s}</option>`,
      ).join("");
      $("#dReply").value = c.reply;
      dlg.showModal();
    }
    function render() {
      const q = $("#search").value.toLowerCase(),
        fs = $("#fstatus").value,
        fc = $("#fcat").value,
        list = all();
      stats(list);
      const rows = list
        .filter(
          (c) =>
            (!fs || c.status === fs) &&
            (!fc || c.category === fc) &&
            (c.id + c.title + c.student).toLowerCase().includes(q),
        )
        .reverse();
      $("#rows").innerHTML = rows.length
        ? rows
            .map(
              (c) =>
                `<tr><td><b>${c.id}</b></td><td>${esc(c.student)}</td><td>${catTag(c.category)}</td><td>${esc(c.title)}</td><td>${fmt(c.date)}</td><td>${badge(c.status)}</td><td><button class="btn small" data-id="${c.id}">Open</button></td></tr>`,
            )
            .join("")
        : '<tr><td colspan="7" class="empty">No complaints match your search.</td></tr>';
      renderBell();
    }
    onData = render;
    ["search", "fstatus", "fcat"].forEach(
      (id) => ($("#" + id).oninput = render),
    );
    $("#rows").onclick = (e) => {
      const c = all().find((x) => x.id === e.target.dataset.id);
      if (c) open(c);
    };
    $("#dForm").onsubmit = (e) => {
      e.preventDefault();
      const status = $("#dStatus").value,
        reply = $("#dReply").value.trim(),
        old = all().find((c) => c.id === current);
      Store.set(
        "complaints",
        all().map((c) => (c.id === current ? { ...c, status, reply } : c)),
      );
      notify(
        old.studentId,
        `Your complaint ${current} is now "${status}".${reply ? " The admin replied." : ""}`,
      );
      dlg.close();
      toast("Saved. The student has been notified.");
      render();
    };
    $("#dClose").onclick = () => dlg.close();
    render();
    const first = all().find((c) => "#" + c.id === location.hash);
    if (first) open(first);
  }
});
