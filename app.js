// ══════════════════════════════════════
// GALAXY ANIMATION
// ══════════════════════════════════════
const canvas = document.getElementById('galaxy');
const ctx    = canvas.getContext('2d');
let stars = [], shootingStars = [], W, H;

function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}

function initStars() {
  stars = [];
  for (let i = 0; i < 320; i++) {
    stars.push({
      x:       Math.random() * W,
      y:       Math.random() * H,
      r:       Math.random() * 1.4 + 0.2,
      speed:   Math.random() * 0.15 + 0.02,
      opacity: Math.random(),
      twinkle: Math.random() * 0.015 + 0.004,
      hue:     Math.random() > 0.85 ? (Math.random() > 0.5 ? 195 : 270) : null
    });
  }
}

function drawGalaxy() {
  ctx.clearRect(0, 0, W, H);

  // Deep space background
  const bg = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W, H));
  bg.addColorStop(0, '#060a18');
  bg.addColorStop(1, '#020409');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Draw stars
  stars.forEach(s => {
    s.opacity += s.twinkle * (Math.random() > 0.5 ? 1 : -1);
    s.opacity  = Math.max(0.1, Math.min(1, s.opacity));
    s.y       -= s.speed;
    if (s.y < 0) s.y = H;

    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    const c = s.hue
      ? `hsla(${s.hue},100%,80%,${s.opacity})`
      : `rgba(255,255,255,${s.opacity})`;
    ctx.fillStyle = c;
    if (s.r > 1) { ctx.shadowBlur = 8; ctx.shadowColor = c; }
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  // Spawn shooting stars randomly
  if (Math.random() < 0.012) {
    shootingStars.push({
      x:       Math.random() * W * 0.7,
      y:       Math.random() * H * 0.4,
      len:     Math.random() * 140 + 60,
      speed:   Math.random() * 9 + 6,
      opacity: 1,
      angle:   Math.PI / 4 + (Math.random() - 0.5) * 0.3
    });
  }

  // Draw shooting stars
  shootingStars = shootingStars.filter(ss => ss.opacity > 0);
  shootingStars.forEach(ss => {
    const ex = ss.x + Math.cos(ss.angle) * ss.len;
    const ey = ss.y + Math.sin(ss.angle) * ss.len;
    const g  = ctx.createLinearGradient(ss.x, ss.y, ex, ey);
    g.addColorStop(0, 'rgba(0,212,255,0)');
    g.addColorStop(1, `rgba(255,255,255,${ss.opacity})`);
    ctx.beginPath();
    ctx.moveTo(ss.x, ss.y);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = g;
    ctx.lineWidth   = 1.5;
    ctx.stroke();
    ss.x       += Math.cos(ss.angle) * ss.speed;
    ss.y       += Math.sin(ss.angle) * ss.speed;
    ss.opacity -= 0.022;
  });

  requestAnimationFrame(drawGalaxy);
}

resize();
initStars();
drawGalaxy();
window.addEventListener('resize', () => { resize(); initStars(); });

// ══════════════════════════════════════
// SCROLL EFFECTS
// ══════════════════════════════════════
window.addEventListener('scroll', () => {
  const scrolled = window.scrollY;
  const total    = document.body.scrollHeight - window.innerHeight;
  const pct      = (scrolled / total) * 100;

  // Scroll progress bar
  const bar = document.getElementById('scrollBar');
  if (bar) bar.style.width = pct + '%';

  // Navbar style on scroll
  const navbar = document.getElementById('navbar');
  if (navbar) navbar.classList.toggle('scrolled', scrolled > 50);

  // Scroll reveal elements
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.88) el.classList.add('visible');
  });
});

// Initial reveal check on page load
setTimeout(() => {
  document.querySelectorAll('.reveal').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.88) el.classList.add('visible');
  });
}, 100);

// ══════════════════════════════════════
// POPUP SYSTEM
// ══════════════════════════════════════
function openPopup(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('show');
}

function closePopup(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('show');
}

// ══════════════════════════════════════
// TAB SWITCHING (Detector page)
// ══════════════════════════════════════
let currentTab = 'headline';

function setTab(tab, btn) {
  currentTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  ['headline', 'article', 'url'].forEach(t => {
    const el = document.getElementById('input-' + t);
    if (el) el.style.display = t === tab ? 'block' : 'none';
  });
  const results  = document.getElementById('results');
  const errorBox = document.getElementById('errorBox');
  if (results)  results.style.display  = 'none';
  if (errorBox) errorBox.style.display = 'none';
}

function getInput() {
  if (currentTab === 'headline') return document.getElementById('val-headline')?.value.trim();
  if (currentTab === 'article')  return document.getElementById('val-article')?.value.trim();
  return document.getElementById('val-url')?.value.trim();
}

// ══════════════════════════════════════
// SCORE & SOURCE STYLE HELPERS
// ══════════════════════════════════════
function scoreStyle(s) {
  if (s >= 75) return { color:'#22d3ee', glow:'rgba(34,211,238,0.3)',  bg:'rgba(34,211,238,0.04)',  border:'rgba(34,211,238,0.15)',  label:'LIKELY CREDIBLE', emoji:'✅' };
  if (s >= 50) return { color:'#fbbf24', glow:'rgba(251,191,36,0.3)',  bg:'rgba(251,191,36,0.04)',  border:'rgba(251,191,36,0.15)',  label:'QUESTIONABLE',    emoji:'⚠️' };
  if (s >= 25) return { color:'#fb923c', glow:'rgba(251,146,60,0.3)',  bg:'rgba(251,146,60,0.04)',  border:'rgba(251,146,60,0.15)',  label:'SUSPICIOUS',      emoji:'🚨' };
  return              { color:'#f87171', glow:'rgba(248,113,113,0.3)', bg:'rgba(248,113,113,0.04)', border:'rgba(248,113,113,0.15)', label:'LIKELY FAKE',     emoji:'❌' };
}

function sourceStyle(r) {
  if (r === 'High')   return { color:'#22d3ee', bg:'rgba(34,211,238,0.06)',  border:'rgba(34,211,238,0.2)'  };
  if (r === 'Medium') return { color:'#fbbf24', bg:'rgba(251,191,36,0.06)',  border:'rgba(251,191,36,0.2)'  };
  if (r === 'Low')    return { color:'#fb923c', bg:'rgba(251,146,60,0.06)',  border:'rgba(251,146,60,0.2)'  };
  return                     { color:'#475569', bg:'rgba(71,85,105,0.06)',   border:'rgba(71,85,105,0.2)'   };
}

// ══════════════════════════════════════
// ANALYZE — Server API Call
// ══════════════════════════════════════
async function analyze() {
  if (document.getElementById('analyzeBtn').disabled) return;
  const input    = getInput();
  const errorBox = document.getElementById('errorBox');
  errorBox.style.display = 'none';

  if (!input) {
    errorBox.textContent   = '⚠ PLEASE ENTER SOMETHING TO ANALYZE';
    errorBox.style.display = 'block';
    return;
  }

  document.getElementById('analyzeBtn').disabled    = true;
  document.getElementById('loader').style.display   = 'block';
  document.getElementById('results').style.display  = 'none';

  try {
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: currentTab, input })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Analysis failed. Please try again.');
    renderResults(data, input);

  } catch (e) {
    errorBox.textContent   = '⚠ ' + e.message;
    errorBox.style.display = 'block';
  } finally {
    document.getElementById('analyzeBtn').disabled  = false;
    document.getElementById('loader').style.display = 'none';
  }
}

// ══════════════════════════════════════
// RENDER RESULTS — Sliding Panels
// ══════════════════════════════════════
// Treat all model-generated text as untrusted before rendering HTML.
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function renderResults(r, input) {
  const sc    = scoreStyle(r.credibilityScore);
  const sr    = sourceStyle(r.sourceReliability);
  const q     = encodeURIComponent(input.split(' ').slice(0, 6).join(' '));

  const links = [
    { name:'SNOPES',     sub:'snopes.com',     url:`https://www.snopes.com/search/?q=${q}`                  },
    { name:'POLITIFACT', sub:'politifact.com', url:`https://www.politifact.com/search/?q=${q}`              },
    { name:'FACTCHECK',  sub:'factcheck.org',  url:`https://www.factcheck.org/?s=${q}`                      },
    { name:'REUTERS',    sub:'reuters.com',    url:`https://www.reuters.com/fact-check/search/?query=${q}`  },
  ];

  document.getElementById('results').innerHTML = `

    <!-- Score Panel -->
    <div class="score-panel" id="sp0"
      style="border:1px solid ${sc.border};background:${sc.bg};box-shadow:0 0 80px ${sc.glow}">
      <div class="score-top">
        <div>
          <p class="score-label">CREDIBILITY SCORE</p>
          <div style="display:flex;align-items:baseline;gap:8px">
            <span class="score-num"
              style="color:${sc.color};text-shadow:0 0 40px ${sc.color}">
              ${r.credibilityScore}
            </span>
            <span class="score-denom">/100</span>
          </div>
          <div class="score-verdict-row">
            <span class="score-emoji">${sc.emoji}</span>
            <span class="score-verdict-label" style="color:${sc.color}">${sc.label}</span>
          </div>
        </div>
        <div class="score-right">
          <p class="verdict-text">"${escapeHtml(r.verdict)}"</p>
          <div class="bar-bg">
            <div class="bar-fill" id="barFill"
              style="background:linear-gradient(90deg,#f87171,${sc.color});
                     box-shadow:0 0 12px ${sc.color}">
            </div>
          </div>
          <div class="bar-labels"><span>FAKE</span><span>CREDIBLE</span></div>
        </div>
      </div>
    </div>

    <!-- AI Explanation -->
    <div class="slide-panel" id="sp1">
      <p class="section-title2">🤖 AI EXPLANATION</p>
      <p class="explanation">${escapeHtml(r.explanation)}</p>
      ${r.recommendedAction ? `
        <div class="recommended">
          <strong>💡 RECOMMENDED ACTION</strong>
          <span>${escapeHtml(r.recommendedAction)}</span>
        </div>` : ''}
    </div>

    <!-- Red Flags -->
    <div class="slide-panel" id="sp2">
      <p class="section-title2">🚩 RED FLAG KEYWORDS</p>
      <div class="pills">
        ${r.redFlagKeywords?.length
          ? r.redFlagKeywords.map(f => `<span class="pill-red">${escapeHtml(f)}</span>`).join('')
          : '<span style="color:#1e293b;font-size:12px;font-family:Orbitron,monospace">NO RED FLAGS DETECTED</span>'}
      </div>
      ${r.biasIndicators?.length ? `
        <div class="divider"></div>
        <p class="section-title2">📊 BIAS INDICATORS</p>
        <div class="pills">
          ${r.biasIndicators.map(b => `<span class="pill-blue">${escapeHtml(b)}</span>`).join('')}
        </div>` : ''}
    </div>

    <!-- Source Reliability -->
    <div class="slide-panel" id="sp3">
      <p class="section-title2">🏛️ SOURCE RELIABILITY</p>
      <div class="source-row">
        <span class="source-badge"
          style="background:${sr.bg};color:${sr.color};border:1px solid ${sr.border}">
          ${escapeHtml(r.sourceReliability)}
        </span>
        <span class="source-reason">${escapeHtml(r.sourceReliabilityReason)}</span>
      </div>
    </div>

    <!-- Fact Check Links -->
    <div class="slide-panel" id="sp4">
      <p class="section-title2">🔍 VERIFY YOURSELF</p>
      <div class="fact-links">
        ${links.map(l => `
          <a class="fact-link" href="${l.url}" target="_blank" rel="noopener noreferrer">
            <span class="fact-link-name">${l.name}</span>
            <span class="fact-link-sub">${l.sub}</span>
          </a>`).join('')}
      </div>
    </div>

    <p class="disclaimer">
      ⚠ AI ANALYSIS IS NOT 100% ACCURATE · ALWAYS VERIFY WITH MULTIPLE SOURCES
    </p>
  `;

  // Show results container
  document.getElementById('results').style.display = 'flex';

  // Animate score bar
  setTimeout(() => {
    const b = document.getElementById('barFill');
    if (b) b.style.width = r.credibilityScore + '%';
  }, 300);

  // Staggered sliding panel animations
  const delays = [100, 300, 500, 700, 900];
  delays.forEach((d, i) => {
    setTimeout(() => {
      const panel = document.getElementById('sp' + i);
      if (panel) panel.classList.add('visible');
    }, d);
  });

  // Smooth scroll to results
  document.getElementById('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
}