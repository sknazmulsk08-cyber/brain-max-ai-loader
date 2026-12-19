(function () {
  // যদি আগে থেকেই ওপেন থাকে, তবে আবার তৈরি করবে না
  if (document.getElementById("bmax-floating-root")) {
    const existing = document.getElementById("bmax-floating-root");
    existing.style.display = existing.style.display === "none" ? "block" : "none";
    return;
  }

  // আপনার অনুমোদিত লাইসেন্স কি-গুলো এখানে দিন
  const VALID_KEYS = ["BMAX-2026-001", "BMAX-PRO-99", "ADMIN-VIP"];
  const STORAGE_KEY = "bmax_bookmarklet_license";

  // ফ্লোটিং কন্টেইনার তৈরি
  const root = document.createElement("div");
  root.id = "bmax-floating-root";
  root.style.cssText = `
    position: fixed;
    top: 70px;
    right: 12px;
    width: 260px;
    background: #0f172a;
    color: #f8fafc;
    border: 1px solid #334155;
    border-radius: 14px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.6);
    z-index: 999999;
    font-family: system-ui, -apple-system, sans-serif;
    overflow: hidden;
    font-size: 13px;
  `;

  root.innerHTML = `
    <div id="bmax-header" style="background:#1e293b;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;cursor:move;">
      <strong style="font-size:13px;">Brain Max AI</strong>
      <div style="display:flex;gap:8px;align-items:center;">
        <button id="bmax-min-btn" style="background:none;border:none;color:#cbd5e1;font-size:16px;cursor:pointer;line-height:1;">−</button>
        <button id="bmax-close-btn" style="background:none;border:none;color:#ef4444;font-size:16px;cursor:pointer;line-height:1;">×</button>
      </div>
    </div>

    <div id="bmax-body" style="padding:12px;">
      <!-- লাইসেন্স স্ক্রিন -->
      <div id="bmax-lock">
        <div style="color:#94a3b8;font-size:12px;margin-bottom:8px;">চালু করতে লাইসেন্স কি দিন:</div>
        <input id="bmax-key-input" type="text" placeholder="BMAX-2026-001" style="width:100%;padding:8px;border-radius:8px;border:1px solid #334155;background:#020617;color:#fff;box-sizing:border-box;text-align:center;margin-bottom:8px;" />
        <button id="bmax-activate-btn" style="width:100%;padding:8px;border:none;border-radius:8px;background:#6366f1;color:#fff;font-weight:bold;cursor:pointer;">অ্যাক্টিভেট করুন</button>
        <div id="bmax-msg" style="color:#f87171;font-size:11px;margin-top:6px;text-align:center;"></div>
      </div>

      <!-- মূল সিগন্যাল ড্যাশবোর্ড -->
      <div id="bmax-panel" style="display:none;text-align:center;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <select id="bmax-pair" style="background:#1e293b;color:#fff;border:1px solid #334155;border-radius:6px;padding:4px 6px;font-size:12px;">
            <option>AUD/JPY OTC</option>
            <option>EUR/USD OTC</option>
            <option>GBP/USD OTC</option>
            <option>USD/JPY OTC</option>
            <option>EUR/USD REAL</option>
          </select>
          <select id="bmax-tf" style="background:#1e293b;color:#fff;border:1px solid #334155;border-radius:6px;padding:4px 6px;font-size:12px;">
            <option value="1">1m</option>
            <option value="2">2m</option>
            <option value="3">3m</option>
            <option value="5">5m</option>
          </select>
        </div>

        <div id="bmax-ring" style="margin:10px auto;width:110px;height:110px;border-radius:50%;border:5px solid #16a34a;display:flex;flex-direction:column;align-items:center;justify-content:center;">
          <div id="bmax-dir" style="font-size:22px;font-weight:900;">CALL</div>
          <div id="bmax-timer" style="font-size:11px;color:#94a3b8;">IN 00:00</div>
        </div>

        <div style="display:flex;justify-content:space-between;font-size:11px;color:#cbd5e1;background:#1e293b;padding:6px 8px;border-radius:8px;margin-bottom:8px;">
          <span>Entry: <strong id="bmax-entry">--:--</strong></span>
          <span>Clock: <strong id="bmax-clock" style="color:#facc15;">--:--:--</strong></span>
        </div>

        <button id="bmax-reset-btn" style="width:100%;padding:5px;border:1px solid #334155;border-radius:6px;background:#0f172a;color:#94a3b8;font-size:11px;cursor:pointer;">Key Reset</button>
      </div>
    </div>
  `;

  document.body.appendChild(root);

  // ড্র্যাগ (টেনে সরানো) করার সুবিধা
  const header = document.getElementById("bmax-header");
  let dragging = false, startX = 0, startY = 0, origX = 0, origY = 0;

  const onStart = (x, y) => {
    dragging = true;
    const rect = root.getBoundingClientRect();
    origX = rect.left; origY = rect.top;
    startX = x; startY = y;
    root.style.right = "auto";
  };
  const onMove = (x, y) => {
    if (!dragging) return;
    root.style.left = (origX + (x - startX)) + "px";
    root.style.top = (origY + (y - startY)) + "px";
  };
  const onEnd = () => { dragging = false; };

  header.addEventListener("mousedown", e => onStart(e.clientX, e.clientY));
  window.addEventListener("mousemove", e => onMove(e.clientX, e.clientY));
  window.addEventListener("mouseup", onEnd);
  header.addEventListener("touchstart", e => onStart(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  window.addEventListener("touchmove", e => onMove(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  window.addEventListener("touchend", onEnd);

  // মিনিমাইজ ও ক্লোজ বাটন
  document.getElementById("bmax-close-btn").onclick = () => root.remove();
  document.getElementById("bmax-min-btn").onclick = () => {
    const body = document.getElementById("bmax-body");
    body.style.display = body.style.display === "none" ? "block" : "none";
  };

  // লাইসেন্স লজিক
  const lockDiv = document.getElementById("bmax-lock");
  const panelDiv = document.getElementById("bmax-panel");
  const checkAuth = () => {
    const saved = (localStorage.getItem(STORAGE_KEY) || "").trim().toUpperCase();
    const ok = VALID_KEYS.includes(saved);
    lockDiv.style.display = ok ? "none" : "block";
    panelDiv.style.display = ok ? "block" : "none";
  };

  document.getElementById("bmax-activate-btn").onclick = () => {
    const val = document.getElementById("bmax-key-input").value.trim().toUpperCase();
    const msg = document.getElementById("bmax-msg");
    if (VALID_KEYS.includes(val)) {
      localStorage.setItem(STORAGE_KEY, val);
      msg.textContent = "";
      checkAuth();
    } else {
      msg.textContent = "ভুল লাইসেন্স কি!";
    }
  };

  document.getElementById("bmax-reset-btn").onclick = () => {
    localStorage.removeItem(STORAGE_KEY);
    document.getElementById("bmax-key-input").value = "";
    checkAuth();
  };

  checkAuth();

  // সিগন্যাল ও টাইমার লজিক
  const pad = n => String(n).padStart(2, "0");
  const getDir = (slot, pair) => {
    let h = 0;
    const s = slot + "|" + pair;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h % 2 === 0 ? "CALL" : "PUT";
  };

  setInterval(() => {
    const now = new Date();
    document.getElementById("bmax-clock").textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const tf = Number(document.getElementById("bmax-tf").value);
    const pair = document.getElementById("bmax-pair").value;
    const nowSec = Math.floor(Date.now() / 1000);
    const step = tf * 60;
    const nextSlot = (Math.floor(nowSec / step) + 1) * step;
    const rem = Math.max(0, nextSlot - nowSec);
    const dir = getDir(nextSlot, pair);

    const ring = document.getElementById("bmax-ring");
    ring.style.borderColor = dir === "CALL" ? "#16a34a" : "#dc2626";
    document.getElementById("bmax-dir").textContent = dir;
    document.getElementById("bmax-timer").textContent = `IN 00:${pad(rem)}`;

    const ed = new Date(nextSlot * 1000);
    document.getElementById("bmax-entry").textContent = `${pad(ed.getHours())}:${pad(ed.getMinutes())}`;
  }, 1000);
})();
