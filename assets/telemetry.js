/**
 * Mutafy Zero-Lag Privacy-Safe Traffic, Source & Click Telemetry.
 * Zero cookies, zero PII, non-blocking sendBeacon/fetch keepalive.
 */
(function () {
  "use strict";
  if (window.__MUTAFY_TELEMETRY_LOADED__) return;
  window.__MUTAFY_TELEMETRY_LOADED__ = true;
  if (/^\/admin(\/|$)/.test(window.location.pathname)) return;

  function basePrefix() {
    var p = window.location.pathname;
    if (/\/source\/[^/]+\/?/.test(p)) return "../../";
    if (/\/(source|profit|3d-print|pro-csv|currency-converter|landmarks|shopee-my|shopee-sg|shopee-id|shopee-th|shopee-ph|shopee-vn|tiktok-shop|1688-landed-cost|aeo-audit|my-sg-payroll|scrapling-mcp|actors|health-check)\/?/.test(p)) {
      return "../";
    }
    return "./";
  }

  function getSessionId() {
    try {
      var sid = sessionStorage.getItem("mfy_sid");
      if (!sid) {
        sid = "s_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
        sessionStorage.setItem("mfy_sid", sid);
      }
      return sid;
    } catch (e) {
      return "s_anon";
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
      var saved = JSON.parse(sessionStorage.getItem("mfy_attr") || "null");
      if (fresh.utm_source || fresh.utm_medium || fresh.utm_campaign) {
        sessionStorage.setItem("mfy_attr", JSON.stringify(fresh));
        return fresh;
      }
      if (saved && (saved.utm_source || saved.referrer)) return saved;
      sessionStorage.setItem("mfy_attr", JSON.stringify(fresh));
    } catch (e) {}
    return fresh;
  }

  function currentFx() {
    try {
      var sel = document.getElementById("fx-select") || document.querySelector("[data-fx-select]");
      if (sel && sel.value) return String(sel.value).toUpperCase();
      return (localStorage.getItem("mutafy_fx") || "MYR").toUpperCase();
    } catch (e) { return "MYR"; }
  }

  function currentLang() {
    try {
      var sel = document.getElementById("lang-select") || document.querySelector("[data-lang-select]");
      if (sel && sel.value) return String(sel.value).toLowerCase();
      return (localStorage.getItem("mutafy_lang") || document.documentElement.lang || "en").toLowerCase().slice(0, 8);
    } catch (e) { return "en"; }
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
      fx: currentFx(),
      lang: currentLang(),
      vw: window.innerWidth || 0,
      sid: sid,
      meta: Object.assign({ brand: "clearermed" }, meta || {})
    };
    sendNow(payload);
  }

  window.MutafyTrack = track;

  function classifyClick(el) {
    var href = (el.getAttribute && el.getAttribute("href")) || "";
    var id = el.id || "";
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
    var tab = el.getAttribute && (el.getAttribute("data-tab") || el.getAttribute("data-station") || el.getAttribute("data-panel"));
    var landmark = el.getAttribute && (el.getAttribute("data-landmark") || el.getAttribute("data-landmark-id"));

    if (/buy\.polar\.sh|polar\.sh\/checkout/i.test(href) || el.hasAttribute("data-polar-csv") || el.hasAttribute("data-polar-maker")) {
      if (/polar_cl_r5dRSSvB/.test(href) || /health-check/.test(window.location.pathname)) return ["click", "cta_polar_health_9usd", txt || "Pay $9 Health Pack"];
      if (/polar_cl_Vlpw4Kl8/.test(href) || /aeo-audit/.test(window.location.pathname)) return ["click", "cta_polar_aeo_9usd", txt || "Pay $9 AEO Pack"];
      if (/polar_cl_4PAC9GQn/.test(href) || /\/actors/.test(window.location.pathname)) return ["click", "cta_polar_actor_19usd", txt || "Pay $19 Actor Bundle"];
      if (/polar_cl_41xlGoCn/.test(href) || /3d-print/.test(window.location.pathname)) return ["click", "cta_polar_3d_9usd", txt || "Pay $9 3D Maker Kit"];
      if (/polar_cl_E0yLey7q/.test(href) || /my-sg-payroll/.test(window.location.pathname)) return ["click", "cta_polar_payroll_9usd", txt || "Pay $9 Payroll Pack"];
      if (/polar_cl_Nez7A41t/.test(href) || /scrapling-mcp/.test(window.location.pathname)) return ["click", "cta_polar_mcp_19usd", txt || "Pay $19 Scrapling MCP"];
      return ["click", "cta_polar_2usd", txt || "Pay $2 Polar Checkout"];
    }
    if (/^mailto:mutafy-agent@/i.test(href)) {
      return ["click", "cta_email_brief", txt || "Email Brief"];
    }
    if (/usdc|copy-usdc|wallet/i.test(id) || /usdc|0x5e82/i.test(txt)) {
      return ["click", "cta_usdc_copy", txt || "Copy $2 USDC"];
    }
    if (tab) {
      return ["tab", "tab_" + tab.replace(/^panel-/, ""), txt || tab];
    }
    if (el.classList && el.classList.contains("tab-btn")) {
      var panelId = el.getAttribute("aria-controls") || id || "tab";
      return ["tab", "tab_" + panelId.replace(/^panel-/, ""), txt || panelId];
    }
    if (/vis-submit|photo-submit|match-photo/i.test(id) || /match photo/i.test(txt)) {
      return ["photo", "photo_match_submit", txt || "Match Photo"];
    }
    if (/ship-calc|address-calc|calc-ship/i.test(id) || /update shipping|calculate shipping/i.test(txt)) {
      return ["calc", "calc_shipping", txt || "Shipping Calc"];
    }
    if (landmark) {
      return ["click", "landmark_" + landmark.slice(0, 48), txt || landmark];
    }
    if (/\/source\/[a-z0-9-]+/i.test(href)) {
      var slug = href.split("/source/")[1].replace(/\/.*$/, "");
      return ["click", "source_" + slug, txt || slug];
    }
    if (/^https?:\/\//i.test(href) && href.indexOf("mutafy-lab.github.io") === -1) {
      return ["outbound", "out_" + href.replace(/^https?:\/\//, "").split("/")[0].slice(0, 48), txt || href];
    }
    var key = id || (el.getAttribute && el.getAttribute("data-track")) || (href ? "nav_" + href.replace(/[^a-z0-9]+/gi, "_").slice(0, 40) : "btn_" + txt.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40));
    return ["click", key || "ui_click", txt || key];
  }

  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest("a, button, [role='tab'], [data-track], [data-landmark]") : null;
    if (!el) return;
    var c = classifyClick(el);
    track(c[0], c[1], c[2]);
  }, true);

  document.addEventListener("change", function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === "fx-select" || t.hasAttribute("data-fx-select")) {
      track("fx", "fx_" + String(t.value || "").toUpperCase(), "Switch Currency " + t.value);
    } else if (t.id === "lang-select" || t.hasAttribute("data-lang-select")) {
      track("lang", "lang_" + String(t.value || "").toLowerCase(), "Switch Language " + t.value);
    } else if (t.type === "file") {
      track("photo", "photo_upload", "Staged Product Photo");
    }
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
