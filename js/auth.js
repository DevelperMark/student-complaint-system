"use strict";
/* auth.js: sign up and log in */
ready(function () {
  initGate();
  if (Store.get("session")) {
    location.href = "dashboard.html";
    return;
  }
  initEyes();
  $$(".tab").forEach(
    (t) =>
      (t.onclick = () => {
        $$(".tab").forEach((x) => x.classList.toggle("active", x === t));
        $("#loginForm").hidden = t.dataset.tab !== "login";
        $("#registerForm").hidden = t.dataset.tab !== "register";
      }),
  );
  $("#registerForm").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target,
      v = Object.fromEntries(new FormData(f)),
      er = $(".error", f);
    v.email = v.email.trim().toLowerCase();
    if (v.password.length < 6) {
      er.textContent = "Password must be at least 6 characters.";
      return;
    }
    if (v.password !== v.confirm) {
      er.textContent = "The two passwords do not match.";
      return;
    }
    const users = Store.get("users", []);
    if (users.some((u) => u.email === v.email)) {
      er.textContent = "That email is already registered. Try logging in.";
      return;
    }
    users.push({
      id: Date.now(),
      role: "student",
      name: v.name.trim(),
      matric: "",
      email: v.email,
      pass: await hash(v.password),
    });
    Store.set("users", users);
    f.reset();
    er.textContent = "";
    $("[data-tab=login]").click();
    toast("Account created. You can log in now.");
  };
  $("#loginForm").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target,
      v = Object.fromEntries(new FormData(f)),
      er = $(".error", f);
    const user = Store.get("users", []).find(
      (u) => u.email === v.email.trim().toLowerCase(),
    );
    if (!user || user.pass !== (await hash(v.password))) {
      er.textContent = "Wrong email or password. Please check and try again.";
      return;
    }
    Store.set("session", { id: user.id });
    location.href = "dashboard.html";
  };
});
