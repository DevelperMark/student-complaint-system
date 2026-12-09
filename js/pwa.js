"use strict";
/* pwa.js: turns the website into an installable app and runs the "Install app" screen. */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("sw.js").catch(() => {}),
  );
}
let installEvt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvt = e;
});
function initGate() {
  const gate = $("#gate");
  if (!gate) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  $("#howIos").hidden = !ios;
  $("#howOther").hidden = ios;
  $("#skip").hidden = !APP.gateContinueLink;
  const done = () => {
    $("#installed").hidden = false;
    $("#installBtn").hidden = true;
  };
  $("#installBtn").onclick = async () => {
    if (installEvt) {
      installEvt.prompt();
      const r = await installEvt.userChoice;
      installEvt = null;
      if (r.outcome === "accepted") done();
    } else {
      $("#howto").hidden = false;
      $("#howto").scrollIntoView({ behavior: "smooth" });
    }
  };
  window.addEventListener("appinstalled", done);
  $("#skip").onclick = () => {
    sessionStorage.setItem("gateSkip", "1");
    document.documentElement.classList.remove("gated");
  };
}
