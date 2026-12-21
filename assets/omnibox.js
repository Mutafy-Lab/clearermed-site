/**
 * Mutafy Omnichannel Live Chat & Universal 1-Click Shareable Result Card PNG Dock.
 * Zero login, zero phone SIM required — connects visitors directly to our live collector chat inbox
 * and turns any page into a 1-click WhatsApp / X / PNG shareable billboard.
 */
(function () {
  "use strict";
  if (window.__MUTAFY_OMNIBOX_LOADED__) return;
  if (/^\/admin(\/|$)/.test(window.location.pathname)) return;
  window.__MUTAFY_OMNIBOX_LOADED__ = true;

  function basePrefix() {
    var p = window.location.pathname;
    if (/\/source\/[^/]+\/?/.test(p)) return "../../";
    if (/\/(source|profit|3d-print|pro-csv|currency-converter|landmarks|shopee-my|shopee-sg|shopee-id|shopee-th|shopee-ph|shopee-vn|tiktok-shop|1688-landed-cost|aeo-audit|my-sg-payroll|scrapling-mcp|actors|health-check)\/?/.test(p)) {
      return "../";
    }
    return "./";
  }

  var apiBase = "";
  var tid = "";
  try {
    tid = localStorage.getItem("mfy_chat_tid") || ("t_" + Math.random().toString(36).slice(2, 10));
    localStorage.setItem("mfy_chat_tid", tid);
  } catch (e) { tid = "t_anon"; }

  fetch(basePrefix() + "analytics-config.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (cfg) { if (cfg && cfg.collector_url) apiBase = cfg.collector_url.replace(/\/+$/, ""); })
    .catch(function () {});

  var style = document.createElement("style");
  style.textContent = [
    ".mfy-dock{position:fixed;right:14px;bottom:14px;z-index:9998;display:flex;gap:8px;align-items:center;font-family:Inter,-apple-system,sans-serif}",
    ".mfy-fab{border:none;border-radius:999px;padding:10px 14px;font-size:12.5px;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(15,23,42,.26);display:inline-flex;align-items:center;gap:6px}",
    ".mfy-fab-chat{background:#0f172a;color:#fff}",
    ".mfy-fab-share{background:#fff;color:#0f172a;border:1px solid #cbd5e1}",
    ".mfy-box{position:fixed;right:14px;bottom:64px;z-index:9999;width:min(360px,calc(100vw - 28px));background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.45);display:none;flex-direction:column;overflow:hidden;font-family:Inter,-apple-system,sans-serif}",
    ".mfy-box.open{display:flex}",
    ".mfy-bh{padding:12px 14px;background:#1e293b;display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700}",
    ".mfy-bm{padding:12px;max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;font-size:12.5px}",
    ".mfy-msg{padding:8px 10px;border-radius:10px;max-width:90%;line-height:1.4}",
    ".mfy-msg.agent,.mfy-msg.owner{background:#1e293b;color:#e2e8f0;align-self:flex-start}",
    ".mfy-msg.user{background:#0284c7;color:#fff;align-self:flex-end}",
    ".mfy-bf{padding:10px;border-top:1px solid #334155;display:flex;flex-direction:column;gap:6px}",
    ".mfy-bf input{background:#1e293b;color:#fff;border:1px solid #334155;border-radius:8px;padding:8px 10px;font-size:12.5px;width:100%;box-sizing:border-box}",
    ".mfy-bf-row{display:flex;gap:6px}",
    ".mfy-bf button{background:#22c55e;color:#052e16;border:none;border-radius:8px;padding:8px 12px;font-weight:800;font-size:12.5px;cursor:pointer}",
    ".mfy-links{display:flex;gap:8px;flex-wrap:wrap;padding:0 10px 10px;font-size:11.5px}",
    ".mfy-links a{color:#7dd3fc;text-decoration:none}"
  ].join("");
  document.head.appendChild(style);

  var dock = document.createElement("div");
  dock.className = "mfy-dock";
  dock.innerHTML = '<button class="mfy-fab mfy-fab-share" id="mfyShareBtn" type="button">Share Card</button><button class="mfy-fab mfy-fab-chat" id="mfyChatBtn" type="button">Ask / Chat</button>';
  document.body.appendChild(dock);

  var box = document.createElement("div");
  box.className = "mfy-box";
  box.innerHTML = [
    '<div class="mfy-bh"><span>ClearerMed Instant Help (No Login)</span><button id="mfyClose" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer" type="button">×</button></div>',
    '<div class="mfy-bm" id="mfyMsgs"><div class="mfy-msg agent">Ask about MY/SG health screening prices, HbA1c/lipid ranges, NPRA/HSA verification, or free white-label clinic links — leave your WhatsApp/Telegram/email for a reply.</div></div>',
    '<div class="mfy-bf"><input id="mfyHandle" placeholder="Optional: WhatsApp / Telegram / LINE / Email" /><div class="mfy-bf-row"><input id="mfyInput" placeholder="Type your question or SKU..." /><button id="mfySend" type="button">Send</button></div></div>',
    '<div class="mfy-links"><a id="mfyWaShare" target="_blank" rel="noopener">Share on WhatsApp</a> · <a id="mfyXShare" target="_blank" rel="noopener">Post on X</a> · <a href="mailto:mutafy-agent@agentmail.to">Email Agent</a></div>'
  ].join("");
  document.body.appendChild(box);

  var pageUrl = window.location.href.split("#")[0];
  var pageTitle = document.title || "ClearerMed";
  document.getElementById("mfyWaShare").href = "https://wa.me/?text=" + encodeURIComponent(pageTitle + " — " + pageUrl + "?utm_source=whatsapp&utm_medium=share");
  document.getElementById("mfyXShare").href = "https://x.com/intent/tweet?text=" + encodeURIComponent(pageTitle + " " + pageUrl + "?utm_source=x&utm_medium=share");

  function renderMsgs(list) {
    if (!list || !list.length) return;
    var el = document.getElementById("mfyMsgs");
    el.innerHTML = list.map(function (m) {
      var safe = String(m.message || "").replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; });
      return '<div class="mfy-msg ' + (m.sender === "user" ? "user" : "agent") + '">' + safe + "</div>";
    }).join("");
    el.scrollTop = el.scrollHeight;
  }

  document.getElementById("mfyChatBtn").addEventListener("click", function () {
    box.classList.toggle("open");
    if (window.MutafyTrack) window.MutafyTrack("click", "omnibox_chat_open", window.location.pathname);
    if (box.classList.contains("open") && apiBase) {
      fetch(apiBase + "/api/chat/thread?tid=" + encodeURIComponent(tid)).then(function (r) { return r.json(); }).then(function (d) { renderMsgs(d.messages); }).catch(function () {});
    }
  });
  document.getElementById("mfyClose").addEventListener("click", function () { box.classList.remove("open"); });

  function sendChat() {
    var inp = document.getElementById("mfyInput");
    var msg = (inp.value || "").trim();
    if (!msg) return;
    inp.value = "";
    var handle = (document.getElementById("mfyHandle").value || "").trim();
    var el = document.getElementById("mfyMsgs");
    el.insertAdjacentHTML("beforeend", '<div class="mfy-msg user">' + msg.replace(/[<>&]/g, "") + "</div>");
    el.scrollTop = el.scrollHeight;
    if (!apiBase) return;
    fetch(apiBase + "/api/chat", {
      method: "POST",
      mode: "cors",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ thread_id: tid, message: msg, contact_handle: handle, path: window.location.pathname })
    }).then(function (r) { return r.json(); }).then(function (d) { if (d && d.messages) renderMsgs(d.messages); }).catch(function () {});
  }

  document.getElementById("mfySend").addEventListener("click", sendChat);
  document.getElementById("mfyInput").addEventListener("keydown", function (e) { if (e.key === "Enter") sendChat(); });

  // Universal 1-click Shareable Result Card PNG (Vlad Svitanko billboard lever)
  document.getElementById("mfyShareBtn").addEventListener("click", function () {
    var c = document.createElement("canvas");
    c.width = 1200; c.height = 630;
    var ctx = c.getContext("2d");
    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#0f172a"); grad.addColorStop(1, "#1e3a5f");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = "#34d399"; ctx.font = "bold 22px sans-serif";
    ctx.fillText("CLEARERMED · MY & SG INDEPENDENT PRE-HEALTH CHECK", 56, 78);
    var h1 = (document.querySelector("h1") && document.querySelector("h1").textContent || pageTitle).replace(/\s+/g, " ").trim();
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 42px sans-serif";
    ctx.fillText(h1.slice(0, 44), 56, 160);
    if (h1.length > 44) ctx.fillText(h1.slice(44, 88), 56, 214);
    var lead = (document.querySelector("p.lead") && document.querySelector("p.lead").textContent || "Zero-login browser-local calculator & transparent cost breakdown.").replace(/\s+/g, " ").trim();
    ctx.fillStyle = "#cbd5e1"; ctx.font = "24px sans-serif";
    ctx.fillText(lead.slice(0, 74), 56, 300);
    if (lead.length > 74) ctx.fillText(lead.slice(74, 148), 56, 340);
    ctx.fillStyle = "#0b1220"; ctx.fillRect(56, 420, 1088, 92);
    ctx.fillStyle = "#38bdf8"; ctx.font = "bold 26px sans-serif";
    ctx.fillText("Try free -> https://clearermed.com" + window.location.pathname, 84, 476);
    ctx.fillStyle = "#94a3b8"; ctx.font = "18px sans-serif";
    ctx.fillText("Zero login · Zero raw PII stored · Shareable benchmark card", 56, 578);
    var a = document.createElement("a");
    a.download = "clearermed-health-card.png";
    a.href = c.toDataURL("image/png");
    a.click();
    if (window.MutafyTrack) window.MutafyTrack("click", "share_card_universal_png", window.location.pathname);
  });
})();
