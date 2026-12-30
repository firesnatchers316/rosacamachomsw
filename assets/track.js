/**
 * SuperWho page-open tracker.
 * Content-free beacon only: page slug, time, referrer domain,
 * coarse device type, and a test flag. No names, messages, or keys.
 *
 * Usage: set window.SW_TRACK = { page: "brice", slug: "bid-loop-preview-…" }
 *        then load this file. Mark test opens with ?test=1 (or ?selftest=1).
 */
(function () {
  var cfg = window.SW_TRACK || {};
  var URL = cfg.url || "https://script.google.com/macros/s/AKfycbxfpzhcEMOe9N7ZnR9-9wCls10IWkyVtjQ9-1z72g52Df_Pl9gvCYppLCsIUO6EsVqb/exec";
  var PAGE = cfg.page || "";
  var SLUG = cfg.slug || "";
  var lastSent = 0;
  var DEBOUNCE_MS = 30000;

  function isTest() {
    try {
      var q = new URLSearchParams(location.search);
      if (q.get("test") === "1" || q.get("selftest") === "1") return true;
    } catch (e) {}
    try {
      if (localStorage.getItem("sw_track_test") === "1") return true;
    } catch (e) {}
    var h = location.hostname || "";
    if (h === "localhost" || h === "127.0.0.1") return true;
    return false;
  }

  function deviceId() {
    var id = "";
    try { id = localStorage.getItem("swDeviceId") || ""; } catch (e) {}
    if (!id) {
      if (window.crypto && crypto.randomUUID) id = crypto.randomUUID();
      else id = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
      try { localStorage.setItem("swDeviceId", id); } catch (e) {}
    }
    return id;
  }

  function deviceType() {
    var ua = navigator.userAgent || "";
    if (/iPad|Tablet|PlayBook/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))) return "tablet";
    if (/Mobi|iPhone|iPod|Android.+Mobile/.test(ua)) return "phone";
    return "desktop";
  }

  function uaFamily() {
    var ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod/.test(ua)) {
      if (/CriOS/.test(ua)) return "Chrome iOS";
      if (/FxiOS/.test(ua)) return "Firefox iOS";
      return "Safari iOS";
    }
    if (/Android/.test(ua)) {
      if (/Chrome/.test(ua)) return "Chrome Android";
      if (/Firefox/.test(ua)) return "Firefox Android";
      return "Android";
    }
    if (/Mac OS X/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) return "Safari macOS";
    if (/Edg/.test(ua)) return "Edge";
    if (/Chrome|Chromium/.test(ua)) return "Chrome";
    if (/Firefox/.test(ua)) return "Firefox";
    return "Other";
  }

  function referrerDomain() {
    var domain = "";
    try {
      if (document.referrer) {
        var u = new URL(document.referrer);
        if (u.hostname !== location.hostname) domain = String(u.hostname || "").slice(0, 80);
      }
    } catch (e) {}
    try {
      var q = new URLSearchParams(location.search);
      var src = q.get("utm_source") || q.get("src") || "";
      if (src) {
        src = "utm:" + src.slice(0, 60);
        return domain ? domain : src;
      }
    } catch (e) {}
    return domain;
  }

  function sendOpen() {
    if (!URL || !PAGE) return;
    var now = Date.now();
    if (lastSent && now - lastSent < DEBOUNCE_MS) return;
    lastSent = now;
    var test = isTest();
    var slug = SLUG;
    if (test && slug && slug.indexOf("__test") === -1 && slug.indexOf("__selftest") === -1) {
      slug = slug + "__test";
    } else if (test && !slug) {
      slug = "test";
    }
    var body = JSON.stringify({
      action: "open",
      page: PAGE,
      slug: slug,
      event: "open",
      time: new Date().toISOString(),
      device: deviceId(),
      ua: uaFamily(),
      deviceType: deviceType(),
      referrer: referrerDomain(),
      test: test
    });
    try {
      var blob = new Blob([body], { type: "text/plain;charset=utf-8" });
      if (navigator.sendBeacon && navigator.sendBeacon(URL, blob)) return;
    } catch (e) {}
    try {
      fetch(URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: body,
        keepalive: true,
        mode: "no-cors",
        credentials: "omit"
      }).catch(function () {});
    } catch (e) {}
  }

  function boot() {
    sendOpen();
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") sendOpen();
    });
    window.addEventListener("pageshow", function (ev) {
      if (ev.persisted) sendOpen();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  /**
   * Send a Talk-to message through the same engagement receiver
   * already used for page-open beacons. No additional URL or key.
   * Returns a promise of { ok, id, test, status } when readable.
   */
  // Load visitor tracking (GA4, click events, first-source capture) from this site.
  try {
    var an = document.createElement("script");
    an.src = "/assets/analytics.js?v=1";
    an.async = false;
    an.setAttribute("data-site-analytics", "1");
    (document.head || document.documentElement).appendChild(an);
  } catch (e) {}

  window.swTrack = function (event) {
    if (!URL || !PAGE) return Promise.resolve({ ok: false, skipped: true });
    var name = String(event || "").toLowerCase().trim();
    if (!name || name === "open") return Promise.resolve({ ok: false, skipped: true });
    var test = isTest();
    var slug = SLUG;
    if (test && slug && slug.indexOf("__test") === -1 && slug.indexOf("__selftest") === -1) {
      slug = slug + "__test";
    } else if (test && !slug) {
      slug = "test";
    }
    var body = JSON.stringify({
      action: "track",
      page: PAGE,
      slug: slug,
      event: name,
      time: new Date().toISOString(),
      device: deviceId(),
      ua: uaFamily(),
      deviceType: deviceType(),
      referrer: referrerDomain(),
      test: test
    });
    return fetch(URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: body,
      credentials: "omit",
      redirect: "follow"
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (j && j.ok) return j;
        if (!r.ok) throw new Error((j && j.error) || "track failed");
        return j && Object.keys(j).length ? j : { ok: true, test: test };
      });
    });
  };

  window.swTalk = function (opts) {
    opts = opts || {};
    var text = String(opts.text || "").trim();
    var page = String((opts.page || PAGE || "")).toLowerCase().trim();
    if (!URL || !page || !text) {
      return Promise.reject(new Error("missing"));
    }
    var test = isTest();
    if (opts.test === true) test = true;
    var body = JSON.stringify({
      action: "talk",
      page: page,
      slug: SLUG || "",
      from: String(opts.from || "").trim(),
      text: text.slice(0, 4000),
      sentAt: new Date().toISOString(),
      device: deviceId(),
      ua: uaFamily(),
      deviceType: deviceType(),
      test: test
    });
    return fetch(URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: body,
      credentials: "omit",
      redirect: "follow"
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (j && j.ok) return j;
        if (!r.ok) throw new Error((j && j.error) || "send failed");
        return j && Object.keys(j).length ? j : { ok: true, test: test };
      });
    });
  };

  /**
   * Lead-magnet submissions: require a readable confirmation from the receiver.
   * Keep unanswered requests so a retry does not create a second lead.
   */
  window.swLeadSender = function (onLateConfirmed) {
    var records = [];
    function newId() {
      try {
        if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      } catch (e) {}
      return "lead-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
    }
    function start(rec, opts) {
      var attempt = { state: "pending", timeouts: 0 };
      rec.attempt = attempt;
      var text = String(opts.text || "").trim();
      attempt.promise = Promise.resolve().then(function () {
        var page = String(PAGE || "").toLowerCase().trim();
        if (!URL || !page || !text) throw new Error("unavailable");
        var payload = {
          action: "talk",
          page: page,
          slug: SLUG || "",
          from: String(opts.from || "").trim(),
          text: text.slice(0, 3900) + "\nRequest ID: " + rec.id,
          requestId: rec.id,
          sentAt: new Date().toISOString(),
          device: deviceId(),
          ua: uaFamily(),
          deviceType: deviceType(),
          test: isTest()
        };
        return fetch(URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
          mode: "cors",
          credentials: "omit",
          redirect: "follow"
        });
      }).then(function (r) {
        if (!r || !r.ok || r.type === "opaque" || r.type === "opaqueredirect") {
          throw new Error("send failed");
        }
        return r.json();
      }).then(function (j) {
        if (!j || j.ok !== true || j.error || j.timeout || j.skipped) {
          throw new Error("send unconfirmed");
        }
        attempt.state = "confirmed";
        rec.confirmed = j;
        if (typeof onLateConfirmed === "function") {
          try { onLateConfirmed(opts); } catch (e) {}
        }
        return j;
      }).catch(function (e) {
        if (attempt.state !== "confirmed") attempt.state = "failed";
        throw e;
      });
      return attempt;
    }

    return function (opts) {
      var key = JSON.stringify([opts.from, opts.text]);
      var rec = null;
      for (var i = 0; i < records.length; i++) {
        if (records[i].key === key) { rec = records[i]; break; }
      }
      if (!rec) {
        rec = { key: key, id: newId(), attempt: null, confirmed: null };
        records.push(rec);
      }
      if (rec.confirmed) return Promise.resolve(rec.confirmed);
      return new Promise(function (resolve, reject) {
        var finished = false;
        var timer = setTimeout(function () {
          if (finished) return;
          finished = true;
          if (rec.attempt && rec.attempt.state === "pending") rec.attempt.timeouts++;
          reject(new Error("timeout"));
        }, 15000);
        function success(j) {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          resolve(j);
        }
        function failure(e) {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          reject(e);
        }
        var a = rec.attempt;
        var reused = false;
        if (!a || a.state === "failed" || (a.state === "pending" && a.timeouts >= 2)) {
          a = start(rec, opts);
        } else {
          reused = true;
        }
        a.promise.then(success, function (e) {
          if (finished) return;
          if (rec.confirmed) { success(rec.confirmed); return; }
          if (reused) {
            reused = false;
            start(rec, opts).promise.then(success, failure);
          } else {
            failure(e);
          }
        });
      });
    };
  };

})();
