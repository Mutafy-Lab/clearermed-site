/**
 * ClearerMed Privacy-Safe Traffic & Checklist Telemetry.
 * Zero cookies, zero PII, non-blocking sendBeacon/fetch keepalive.
 */
(function () {
  "use strict";
  if (window.__CLEARERMED_TELEMETRY_LOADED__) return;
  window.__CLEARERMED_TELEMETRY_LOADED__ = true;

  function basePrefix() {
    var p = window.location.pathname;
    if (/\/(my-parents-checkup|sg-screen-for-life|check-supplement-npra-hsa)\/?/.test(p)) {
      return "../";
    }
    return "./";
  }

  function getSessionId() {
    try {
      var sid = sessionStorage.getItem("cm_sid");
      if (!sid) {
        sid = "cm_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
        sessionStorage.setItem("cm_sid", sid);
      }
      return sid;
    } catch (e) {
      return "cm_anon";
    }
  }

  function captureAttribution() {
    var qp = new URLSearchParams(window.location.search);
    var fresh = {
      utm_source: (qp.get("utm_source") || "").trim().slice(0, 64),
      utm_medium: (qp.get("utm_medium") || "").trim().slice(0, 64),
      utm_campaign: (qp.get("utm_campaign") || "").trim().slice(0, 80),
      utm_content: (qp.get("utm_content") || "").trim().slice(0, 80),
      referrer: (document.referrer || "").trim().slice(0, 300)
    };
    try {
      var saved = JSON.parse(sessionStorage.getItem("cm_attr") || "null");
      if (fresh.utm_source || fresh.utm_medium || fresh.utm_campaign) {
        sessionStorage.setItem("cm_attr", JSON.stringify(fresh));
        return fresh;
      }
      if (saved && (saved.utm_source || saved.referrer)) return saved;
      sessionStorage.setItem("cm_attr", JSON.stringify(fresh));
    } catch (e) {}
    return fresh;
  }

  var collectorUrl = "";
  var queue = [];
  var attr = captureAttribution();
  var sid = getSessionId();

  function sendNow(payload) {
    if (!collectorUrl) {
      if (queue.length < 30) queue.push(payload);
      return;
    }
    var endpoint = collectorUrl.replace(/\/+$/, "") + "/api/collect";
    var body = JSON.stringify(payload);
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
        if (navigator.sendBeacon(endpoint, blob)) return;
      }
    } catch (e) {}
    try {
      fetch(endpoint, {
        method: "POST",
        mode: "cors",
        keepalive: true,
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: body
      }).catch(function () {});
    } catch (e) {}
  }

  function track(eventType, target, label, meta) {
    var payload = {
      event_type: eventType || "click",
      target: String(target || "unknown").slice(0, 96),
      label: String(label || target || "").slice(0, 140),
      path: window.location.pathname || "/",
      referrer: attr.referrer || "",
      utm_source: attr.utm_source || "",
      utm_medium: attr.utm_medium || "",
      utm_campaign: attr.utm_campaign || "",
      utm_content: attr.utm_content || "",
      fx: "MYR",
      lang: (document.documentElement.lang || "en").toLowerCase().slice(0, 8),
      vw: window.innerWidth || 0,
      sid: sid,
      meta: Object.assign({ brand: "clearermed" }, meta || {})
    };
    sendNow(payload);
  }

  window.ClearerMedTrack = track;

  function classifyClick(el) {
    var href = (el.getAttribute && el.getAttribute("href")) || "";
    var id = el.id || "";
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);

    if (/buy\.polar\.sh/i.test(href)) {
      return ["click", "cta_polar_health_9usd", txt || "Get $9 Family & Clinic Pack"];
    }
    if (/^https?:\/\/wa\.me\//i.test(href)) {
      return ["click", "cta_whatsapp_family_share", txt || "Send Checklist to Family WhatsApp"];
    }
    if (/^https?:\/\//i.test(href) && href.indexOf("clearermed.com") === -1) {
      return ["outbound", "out_" + href.replace(/^https?:\/\//, "").split("/")[0].slice(0, 48), txt || href];
    }
    var key = id || (el.getAttribute && el.getAttribute("data-track")) || (href ? "nav_" + href.replace(/[^a-z0-9]+/gi, "_").slice(0, 40) : "btn_" + txt.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40));
    return ["click", key || "ui_click", txt || key];
  }

  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest("a, button, [data-track]") : null;
    if (!el) return;
    var c = classifyClick(el);
    track(c[0], c[1], c[2]);
  }, true);

  fetch(basePrefix() + "analytics-config.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (cfg) {
      if (!cfg || !cfg.enabled || !cfg.collector_url) return;
      collectorUrl = cfg.collector_url;
      track("pageview", "page_" + (window.location.pathname.replace(/[^a-z0-9]+/gi, "_") || "home"), document.title || window.location.pathname);
      while (queue.length) sendNow(queue.shift());
    })
    .catch(function () {});
})();
