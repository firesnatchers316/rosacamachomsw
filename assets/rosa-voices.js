/* Rosa Camacho-Graham, MSW: rotating testimonials ("In their words").
   Copied verbatim from https://eldercaresarasota.com (section #voices).

   TO ADD A QUOTE: add one line to the ROSA_VOICES list below, in this form:
     { quote: "The exact words, without quote marks.", by: "Client family" },
   The block on the home page, /social-workers/ and /employers/ updates itself.
   Only add real quotes Rosa has permission to share. */
window.ROSA_VOICES = [
  { quote: "Out of all the healthcare and social workers we\u2019ve had, this is the first time we felt unrushed and truly cared for. It wasn\u2019t about the time or the money. It was about the person.", by: "Client family" },
  { quote: "Rosa has become a member of our family. She cared for our father even better than we could.", by: "Client family" },
  { quote: "Before he passed, one of the last people our father asked for was Rosa.", by: "Client family" },
  { quote: "Her level of care far exceeds what the job calls for.", by: "Care team colleague" },
  { quote: "An invaluable member of our team who always goes above and beyond.", by: "Care team colleague" }
];

(function () {
  var INTERVAL = 6000; /* same as ElderCareSarasota.com */
  function esc(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function build(sec) {
    var stage = sec.querySelector(".voice-stage");
    var list = window.ROSA_VOICES || [];
    if (!stage || !list.length) { sec.hidden = true; return; }
    stage.innerHTML = list.map(function (v, i) {
      return '<figure class="voice' + (i === 0 ? " on" : "") + '"><blockquote>&ldquo;' + esc(v.quote) +
        '&rdquo;</blockquote><cite>&mdash; ' + esc(v.by) + "</cite></figure>";
    }).join("");
    var voices = stage.querySelectorAll(".voice");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (voices.length < 2 || reduce) return;
    var vi = 0, timer = null;
    var show = function (n) {
      voices[vi].classList.remove("on");
      vi = n % voices.length;
      voices[vi].classList.add("on");
    };
    var start = function () { if (!timer) timer = setInterval(function () { show(vi + 1); }, INTERVAL); };
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    start();
    stage.addEventListener("mouseenter", stop);
    stage.addEventListener("mouseleave", start);
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
    window.addEventListener("pageshow", function () { stop(); start(); });
  }
  function init() {
    var secs = document.querySelectorAll("[data-rosa-voices]");
    for (var i = 0; i < secs.length; i++) build(secs[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
