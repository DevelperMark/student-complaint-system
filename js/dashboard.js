"use strict";
/* dashboard.js: the home screen. Students and admins see different things. */
ready(function () {
  const me = guard();
  if (!me) return;
  const all = () => Store.get("complaints", []),
    admin = me.role === "admin";
  const miniList = (list) =>
    list.length
      ? list
          .map(
            (c) =>
              `<a class="mini" href="complaints.html#${c.id}"><span><b>${c.id}</b> ${esc(c.title)}</span>${badge(c.status)}</a>`,
          )
          .join("")
      : '<p class="empty">Nothing here yet.</p>';
  const updates = () => {
    const n = myNotes().slice(0, 4);
    return n.length
      ? n
          .map(
            (x) =>
              `<div class="mini"><span>${esc(x.text)}</span><small class="meta">${ago(x.date)}</small></div>`,
          )
          .join("")
      : '<p class="empty">No updates yet.</p>';
  };
  const progress = () => {
    const t = students().length,
      r = registered().length;
    return { t, r, pct: t ? Math.round((r / t) * 100) : 0 };
  };

  function render() {
    const list = admin ? all() : all().filter((c) => c.studentId === me.id),
      p = progress();
    let html = `<section class="banner"><div><p class="eyebrow">${hello()}, ${esc(me.name.split(" ")[0])}</p>
      <h1>${admin ? 'Campus <span class="hl">overview</span>' : 'Your campus, <span class="hl">your voice.</span>'}</h1>
      <p>${admin ? "See what students are raising and keep every complaint moving towards Resolved." : "Report problems, follow the replies and register your matric number."}</p>
      <a class="btn accent" href="complaints.html${admin ? "" : "#new"}">${admin ? "Manage complaints" : "New complaint"}</a> <a class="btn light" href="matric.html">Matric numbers</a></div>
      <img src="images/banner.svg" alt=""></section><div id="stats" class="stats"></div>`;
    if (!admin) {
      const m = me.matric;
      html += `<div class="grid2"><section class="card"><h2>Quick actions</h2><div class="tiles">
        <a class="tile" href="complaints.html#new"><i>${icon("chat")}</i>New complaint</a><a class="tile" href="complaints.html"><i>${icon("book")}</i>My complaints</a><a class="tile" href="matric.html"><i>${icon("idcard")}</i>Matric number</a></div></section>
        <section class="card"><h2>Matric number</h2><div class="mcard ${m ? "" : "todo"}"><div class="ic">${icon(m ? "check" : "idcard")}</div>
        <div>${m ? `<div class="mnum">${esc(m)}</div><span class="meta">Registered</span>` : '<b>Not added yet</b><br><span class="meta">Add yours so the group list is complete.</span>'}</div></div>
        <div class="prog"><i style="width:${p.pct}%"></i></div><span class="meta">${p.r} of ${p.t} students have registered (${p.pct}%)</span>
        ${m ? "" : '<p><a class="btn small accent" href="matric.html">Add my matric number</a></p>'}</section></div>
        <div class="grid2"><section class="card"><h2>Recent complaints</h2>${miniList(list.slice(-3).reverse())}<p><a class="link" href="complaints.html">See all complaints</a></p></section>
        <section class="card"><h2>Latest updates</h2>${updates()}</section></div>`;
    } else {
      const cats = CATS.map((c) => [
          c,
          list.filter((x) => x.category === c).length,
        ]),
        max = Math.max(1, ...cats.map((x) => x[1]));
      html += `<div class="grid2"><section class="card"><h2>Needs attention</h2>${miniList(
        list
          .filter((c) => c.status === "Pending")
          .reverse()
          .slice(0, 4),
      )}<p><a class="link" href="complaints.html">Open all complaints</a></p></section>
        <section class="card"><h2>By category</h2>${cats.map(([c, n]) => `<div class="bar">${catTag(c)}<div class="track"><i style="width:${(n / max) * 100}%"></i></div><b>${n}</b></div>`).join("")}</section></div>
        <div class="grid2"><section class="card"><h2>Matric registry</h2><div class="prog"><i style="width:${p.pct}%"></i></div><span class="meta">${p.r} of ${p.t} students registered (${p.pct}%)</span>
        ${registered()
          .slice(-3)
          .reverse()
          .map(
            (u) =>
              `<div class="mini"><span>${esc(u.name)}</span><b>${esc(u.matric)}</b></div>`,
          )
          .join(
            "",
          )}<p><a class="link" href="matric.html">Open the group list</a></p></section>
        <section class="card"><h2>Latest updates</h2>${updates()}</section></div>`;
    }
    $("#app").innerHTML = html;
    stats(list);
    renderBell();
  }
  onData = render;
  render();
});
