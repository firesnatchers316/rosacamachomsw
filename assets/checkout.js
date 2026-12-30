/* Rosa Camacho-Graham, MSW: checkout links for the social worker services.
   Paste each Square checkout link between the quotes. Leave a key empty ("")
   and its button falls back to "Text Rosa to start" (sms:+15853621958). */
window.ROSA_CHECKOUT = {
  joblist: "https://square.link/u/l6OrCSjZ",
  setup: "https://square.link/u/5RdejGa1",
  interview1: "https://square.link/u/JdtU8MDf",
  interview3: "https://square.link/u/VgQGpfye",
  bundle: "https://square.link/u/RLdNTvg9",
  vip: "https://square.link/u/QjCZ9qj2",
  concierge: "https://square.link/u/c065MLQE"
};

(function () {
  var cfg = window.ROSA_CHECKOUT || {};
  var SMS = "sms:+15853621958";
  function apply() {
    var links = document.querySelectorAll("[data-checkout]");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var key = a.getAttribute("data-checkout");
      var url = String(cfg[key] || "").trim();
      if (/^https:\/\//i.test(url)) {
        a.setAttribute("href", url);
        a.setAttribute("data-checkout-state", "checkout");
        if (a.hasAttribute("data-label")) a.textContent = a.getAttribute("data-label");
      } else {
        a.setAttribute("href", SMS);
        a.removeAttribute("target");
        a.setAttribute("data-checkout-state", "text");
        a.textContent = "Text Rosa to start";
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  else apply();
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("[data-checkout]") : null;
    if (a && typeof window.swTrack === "function") {
      try { window.swTrack("checkout-" + a.getAttribute("data-checkout") + "-" + a.getAttribute("data-checkout-state")); } catch (x) {}
    }
  });
})();
