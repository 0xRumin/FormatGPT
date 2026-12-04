// utils.js (FULL)
(function () {
  window.App = window.App || {};
  const U = {};

  // DOM helper (used by UI / main)
  U.$ = (sel, root = document) => root.querySelector(sel);

  // -------- Validators / recognizers --------
  U.isCt0     = (s) => /^[a-f0-9]{160}$/i.test(s || "");
  U.isHex40   = (s) => /^[a-f0-9]{40}$/i.test(s || "");
  U.is2FAKey  = (s) => /^[A-Z0-9]{16}$/.test(s || "");
  U.isEmail   = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || "");
  U.isYear    = (s) => /^(2007|2008|2009|201\d|202\d|2025)$/.test(s || "");
  U.onlyDigits = (s) => (s || "").replace(/[^\d]/g, "");
  U.looksPhone = (s) => /^\d{10,15}$/.test(U.onlyDigits(s));

  // -------- Number formatting --------
  // 4320 -> "4.32k", 6300 -> "6.3k", <1000 -> "n"
  U.formatK = (n) => {
    if (n == null || isNaN(n)) return "";
    const num = Number(n);
    if (num < 1000) return String(num);
    return (num / 1000).toFixed(2).replace(/\.?0+$/, "") + "k";
  };

  // -------- URL / username helpers --------
  // Accept x.com or twitter.com (any case), allow @, accept http:// or https://,
  // and fix broken "http:// x.com/user" pastes.
  U.extractUsernameAny = (raw) => {
    if (!raw) return "";
    let u = String(raw).trim();
    u = u.replace(/^(https?:\/\/)\s+/i, (_, p) => p); // collapse spaces after protocol
    if (/^https?:$/i.test(u) || /^https?:\/\/?$/i.test(u) || /^www\.?$/i.test(u)) return "";
    const m = u.match(/(?:https?:\/\/)?(?:www\.)?(?:x\.com|twitter\.com)\/@?([A-Za-z0-9_]+)/i);
    if (m) return m[1];
    const m2 = u.replace(/^@/, "").match(/^[A-Za-z0-9_]+$/);
    return m2 ? m2[0] : "";
  };

  U.plinkUserRegex = /(?:https?:\/\/)?(?:www\.)?(?:x\.com|twitter\.com)\/@?([A-Za-z0-9_]+)/ig;

  // -------- Delimiters / splitting --------
  U.detectDelim = (line) => {
    if (line.includes("----")) return "----";
    if (line.includes(":")) return ":";
    if (line.includes(";")) return ";";
    if (line.includes(",")) return ",";
    return ":"; // default
  };

  U.splitFlexible = (line) => {
    const d = U.detectDelim(line);
    return d === "----" ? line.split("----").map(s => s.trim())
                        : line.split(d).map(s => s.trim());
  };

  U.isShortNumericField = (value) => /^\d{1,5}$/.test(String(value || "").trim());

  // Field 2 is the password. With { forcePassword: true } it is ALWAYS the
  // password, even an all-digit value (Standard / Reorder output). Without it,
  // a short numeric field 2 instead returns to the recognizer pool as Counts or
  // Year — needed by Plinks, where `user:1533` means a follower count.
  U.credentialParts = (parts, opts) => {
    const list = Array.isArray(parts) ? parts : [];
    const second = list[1] || "";
    const forcePassword = !!(opts && opts.forcePassword);
    const secondIsShortNumeric = !forcePassword && U.isShortNumericField(second);
    return {
      username: list[0] || "",
      password: secondIsShortNumeric ? "" : second,
      rest: secondIsShortNumeric ? list.slice(1) : list.slice(2),
      secondIsShortNumeric
    };
  };

  // -------- Misc shared helpers --------
  U.randToken = (len = 5) => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let s = ""; for (let i = 0; i < len; i++) s += chars[(Math.random() * chars.length) | 0];
    return s;
  };

  // Uniform filename generator for every export in the app: 6 mixed-case
  // alphanumeric chars + ".<ext>" (e.g. "s2wH4p.txt", "yT7mdU.txt").
  U.randFileName = (ext = "txt") => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let s = ""; for (let i = 0; i < 6; i++) s += chars[(Math.random() * chars.length) | 0];
    return s + "." + String(ext || "txt").replace(/^\./, "");
  };

  // Used by main.js earlier; keep a safe passthrough to avoid breaking anything.
  U.coalesceTokenOnlyRows = (text) => text;

  // Sort array of strings like "x.com/user [2.40k]" by numeric count desc
  U.sortLinesByCount = (lines) => {
    const grab = (s) => {
      const m = s.match(/\[(\d+(?:\.\d+)?)k\]|\[(\d+)\]/i);
      if (!m) return -1;
      if (m[1]) return parseFloat(m[1]) * 1000;
      return parseInt(m[2], 10);
    };
    return [...lines].sort((a, b) => grab(b) - grab(a));
  };

  // Export
  App.Utils = U;
})();
