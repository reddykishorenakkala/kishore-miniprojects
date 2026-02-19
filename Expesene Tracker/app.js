/* ============================================================
   EXPENSIO — app.js
   Neon Aurora Edition 🔥
   ============================================================ */

// ─── State ────────────────────────────────────────────────
let transactions = JSON.parse(localStorage.getItem('expensio_txns')) || [];
let currentType   = 'expense';
let currentFilter = 'all';

// ─── Neon Category Config ─────────────────────────────────
const categoryConfig = {
  Food:          { emoji: '🍔', color: '#ff7b00', glow: 'rgba(255,123,0,0.5)' },
  Transport:     { emoji: '🚗', color: '#00d4ff', glow: 'rgba(0,212,255,0.5)' },
  Shopping:      { emoji: '🛍️', color: '#ff2d7a', glow: 'rgba(255,45,122,0.5)' },
  Entertainment: { emoji: '🎬', color: '#bf5fff', glow: 'rgba(191,95,255,0.5)' },
  Health:        { emoji: '💊', color: '#00ffb3', glow: 'rgba(0,255,179,0.5)' },
  Bills:         { emoji: '💡', color: '#ffd600', glow: 'rgba(255,214,0,0.5)' },
  Salary:        { emoji: '💼', color: '#00e5ff', glow: 'rgba(0,229,255,0.5)' },
  Other:         { emoji: '📦', color: '#a0aec0', glow: 'rgba(160,174,192,0.5)' },
};

// ─── Init ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setCurrentDate();
  render();
  drawChart();
  ['txnDesc', 'txnAmount'].forEach(id =>
    document.getElementById(id).addEventListener('keydown', e => {
      if (e.key === 'Enter') addTransaction();
    })
  );
});

// ─── Date ─────────────────────────────────────────────────
function setCurrentDate() {
  document.getElementById('currentDate').textContent =
    new Date().toLocaleDateString('en-IN', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
    });
}

// ─── Set Type ─────────────────────────────────────────────
function setType(type) {
  currentType = type;
  document.getElementById('btnExpense').classList.toggle('active', type === 'expense');
  document.getElementById('btnIncome').classList.toggle('active',  type === 'income');
}

// ─── Add Transaction ──────────────────────────────────────
function addTransaction() {
  const desc   = document.getElementById('txnDesc').value.trim();
  const amount = parseFloat(document.getElementById('txnAmount').value);
  const cat    = document.getElementById('txnCategory').value;

  if (!desc)             return showToast('⚡ Enter a description!', 'error');
  if (!amount || amount <= 0) return showToast('⚡ Enter a valid amount!', 'error');

  transactions.unshift({
    id: Date.now(),
    desc, amount, category: cat, type: currentType,
    date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    timestamp: Date.now()
  });

  save(); render(); drawChart();

  document.getElementById('txnDesc').value   = '';
  document.getElementById('txnAmount').value = '';

  showToast(
    currentType === 'expense' ? `💸 −₹${fmt(amount)} added!` : `💰 +₹${fmt(amount)} added!`,
    'success'
  );
}

// ─── Delete ───────────────────────────────────────────────
function deleteTransaction(id) {
  const el = document.getElementById('txn-' + id);
  if (el) {
    el.style.transition = 'all 0.3s cubic-bezier(.4,0,.2,1)';
    el.style.opacity    = '0';
    el.style.transform  = 'translateX(50px) scale(0.95)';
    setTimeout(() => {
      transactions = transactions.filter(t => t.id !== id);
      save(); render(); drawChart();
    }, 300);
  }
}

// ─── Filter ───────────────────────────────────────────────
function filterTransactions(type, btn) {
  currentFilter = type;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderList();
}

// ─── Clear All ────────────────────────────────────────────
function clearAll() {
  if (!transactions.length) return showToast('Nothing to clear!', 'error');
  if (!confirm('Clear ALL transactions? This cannot be undone.')) return;
  transactions = [];
  save(); render(); drawChart();
  showToast('🗑️ Cleared all transactions.', 'success');
}

// ─── Save ─────────────────────────────────────────────────
function save() {
  localStorage.setItem('expensio_txns', JSON.stringify(transactions));
}

// ─── Render ───────────────────────────────────────────────
function render() {
  updateSummary();
  renderList();
}

function updateSummary() {
  const income  = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  const balEl = document.getElementById('totalBalance');
  balEl.textContent = `₹${fmt(Math.abs(balance))}`;
  balEl.classList.remove('positive', 'negative');
  if (balance > 0) balEl.classList.add('positive');
  if (balance < 0) balEl.classList.add('negative');

  document.getElementById('totalIncome').textContent  = `₹${fmt(income)}`;
  document.getElementById('totalExpense').textContent = `₹${fmt(expense)}`;
}

function renderList() {
  const list    = document.getElementById('transactionList');
  const empty   = document.getElementById('emptyState');
  const countEl = document.getElementById('txnCount');

  const filtered = currentFilter === 'all'
    ? transactions
    : transactions.filter(t => t.type === currentFilter);

  countEl.textContent = filtered.length;

  if (!filtered.length) {
    list.innerHTML = '';
    list.appendChild(empty);
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';

  list.innerHTML = filtered.map((t, idx) => {
    const cfg  = categoryConfig[t.category] || categoryConfig.Other;
    const sign = t.type === 'income' ? '+' : '−';
    return `
      <div class="txn-item ${t.type}" id="txn-${t.id}" style="animation-delay:${idx * 0.045}s">
        <div class="txn-emoji">${cfg.emoji}</div>
        <div class="txn-info">
          <div class="txn-desc">${escHtml(t.desc)}</div>
          <div class="txn-meta">
            <span style="color:${cfg.color};font-size:10px;font-weight:700;text-shadow:0 0 8px ${cfg.glow}">■</span>
            ${t.category} · ${t.date}
          </div>
        </div>
        <div class="txn-right">
          <div class="txn-amount">${sign}₹${fmt(t.amount)}</div>
        </div>
        <button class="txn-delete" onclick="deleteTransaction(${t.id})" title="Delete">✕</button>
      </div>
    `;
  }).join('');
}

// ─── Neon Donut Chart ─────────────────────────────────────
function drawChart() {
  const canvas = document.getElementById('spendingChart');
  const ctx    = canvas.getContext('2d');
  const size   = canvas.width;
  const cx = size / 2, cy = size / 2;
  const R = size * 0.41, r = size * 0.26;

  ctx.clearRect(0, 0, size, size);

  // Expense totals by category
  const catTotals = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
  });
  const total = Object.values(catTotals).reduce((s, v) => s + v, 0);

  document.getElementById('chartCenterValue').textContent = `₹${fmtShort(total)}`;

  const legendEl = document.getElementById('chartLegend');
  legendEl.innerHTML = '';

  if (!total) {
    // Draw glowing empty ring
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.arc(cx, cy, r, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,212,255,0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
    return;
  }

  const entries   = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const gapAngle  = 0.04;
  let startAngle  = -Math.PI / 2;

  entries.forEach(([cat, val]) => {
    const cfg   = categoryConfig[cat] || categoryConfig.Other;
    const slice = (val / total) * (Math.PI * 2 - gapAngle * entries.length);
    const end   = startAngle + slice;
    const mid   = startAngle + slice / 2;

    // Outer glow
    ctx.save();
    ctx.shadowColor  = cfg.glow;
    ctx.shadowBlur   = 18;

    // Segment path
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(startAngle + gapAngle/2) * r,
               cy + Math.sin(startAngle + gapAngle/2) * r);
    ctx.arc(cx, cy, R, startAngle + gapAngle/2, end);
    ctx.arc(cx, cy, r, end, startAngle + gapAngle/2, true);
    ctx.closePath();

    // Neon gradient fill
    const grd = ctx.createLinearGradient(
      cx + Math.cos(startAngle) * r, cy + Math.sin(startAngle) * r,
      cx + Math.cos(end) * R,        cy + Math.sin(end) * R
    );
    grd.addColorStop(0, cfg.color);
    grd.addColorStop(1, hexAlpha(cfg.color, 0.65));
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.restore();

    // Percent text for large enough slices
    if (slice > 0.32) {
      const lx = cx + Math.cos(mid) * (r + (R - r) * 0.54);
      const ly = cy + Math.sin(mid) * (r + (R - r) * 0.54);
      ctx.save();
      ctx.shadowColor = '#000';
      ctx.shadowBlur  = 6;
      ctx.fillStyle   = '#fff';
      ctx.font        = `bold ${Math.round(size * 0.054)}px 'DM Mono', monospace`;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.round((val / total) * 100)}%`, lx, ly);
      ctx.restore();
    }

    startAngle = end;

    // Legend
    const li = document.createElement('div');
    li.className = 'legend-item';
    li.innerHTML = `
      <span class="legend-dot" style="background:${cfg.color};box-shadow:0 0 6px ${cfg.glow}"></span>
      <span>${cfg.emoji} ${cat}</span>
      <span style="color:${cfg.color};font-weight:700;text-shadow:0 0 6px ${cfg.glow}">₹${fmt(val)}</span>
    `;
    legendEl.appendChild(li);
  });

  // Inner ring highlight
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth   = 1.5;
  ctx.stroke();
}

// ─── Toast ────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className   = 'toast ' + type;
  void toast.offsetWidth;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ─── Helpers ─────────────────────────────────────────────
function fmt(n) {
  return Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtShort(n) {
  if (n >= 1e7) return (n/1e7).toFixed(1)+'Cr';
  if (n >= 1e5) return (n/1e5).toFixed(1)+'L';
  if (n >= 1e3) return (n/1e3).toFixed(1)+'K';
  return fmt(n);
}
function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function hexAlpha(hex, a) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${a})`;
}
