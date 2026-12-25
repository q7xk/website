(() => {
  const host = document.querySelector('[data-record]');
  if (!host) return;

  // Plağın üzerine "kazınan" halkalar
  const OUTER_TEXT = 'somewhere between code and chaos · I build open-source things · privacy should be the default · ';
  const INNER_TEXT = 'greetings in 55 languages · 90 minutes of music · 115 images · launched 1977 · ';

  // Orta etiketteki pulsar haritası: merkezden çıkan 14 çizgi ve üzerlerinde ikili işaretler
  const ANGLES = [0, 24, 51, 77, 100, 128, 151, 180, 207, 232, 258, 284, 311, 338];
  const LENGTHS = [46, 38, 52, 30, 44, 50, 34, 42, 48, 36, 54, 40, 32, 47];
  const f = (n) => n.toFixed(1);

  let pulsar = '';
  ANGLES.forEach((deg, i) => {
    const a = (deg * Math.PI) / 180;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const len = LENGTHS[i];
    pulsar += `M${f(200 + cos * 9)} ${f(200 + sin * 9)}L${f(200 + cos * len)} ${f(200 + sin * len)}`;
    for (let k = 0; k < 5; k++) {
      const d = len - 4 - k * 6;
      if (d < 14 || (i * 5 + k * 3) % 2) continue;
      const cx = 200 + cos * d;
      const cy = 200 + sin * d;
      pulsar += `M${f(cx + sin * 2.4)} ${f(cy - cos * 2.4)}L${f(cx - sin * 2.4)} ${f(cy + cos * 2.4)}`;
    }
  });

  host.innerHTML = `
    <div class="record-disc">
      <svg viewBox="0 0 400 400" focusable="false">
        <defs>
          <path id="rec-ring-out" d="M200 200m-172 0a172 172 0 1 1 344 0a172 172 0 1 1-344 0"/>
          <path id="rec-ring-in" d="M200 200m-146 0a146 146 0 1 1 292 0a146 146 0 1 1-292 0"/>
        </defs>
        <circle class="rec-edge" cx="200" cy="200" r="194"/>
        <path class="rec-mark" d="M200 7l6 13h-12z"/>
        <text class="rec-text rec-text--out"><textPath id="rec-tp-out" href="#rec-ring-out"></textPath></text>
        <text class="rec-text rec-text--in"><textPath id="rec-tp-in" href="#rec-ring-in"></textPath></text>
        <circle class="rec-label" cx="200" cy="200" r="66"/>
        <path class="rec-pulsar" d="${pulsar}"/>
        <circle class="rec-hub" cx="200" cy="200" r="7"/>
        <circle class="rec-hole" cx="200" cy="200" r="3"/>
      </svg>
    </div>
    <div class="record-sheen"></div>
    <p class="record-cap">voyager golden record, 1977</p>
  `;

  // Metni halkanın çevresine tam sığacak şekilde tekrarlar
  function fillRing(textPathId, pathId, phrase) {
    const tp = host.querySelector('#' + textPathId);
    const path = host.querySelector('#' + pathId);
    const text = tp.parentNode;
    text.style.letterSpacing = '0px';
    tp.textContent = phrase;
    const one = tp.getComputedTextLength();
    if (!one) return;
    const circ = path.getTotalLength();
    const n = Math.max(1, Math.floor(circ / one));
    tp.textContent = phrase.repeat(n);
    const total = tp.getComputedTextLength();
    text.style.letterSpacing = ((circ - total) / (phrase.length * n)).toFixed(3) + 'px';
  }

  function layout() {
    fillRing('rec-tp-out', 'rec-ring-out', OUTER_TEXT);
    fillRing('rec-tp-in', 'rec-ring-in', INNER_TEXT);
  }
  layout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

  // Kaydırdıkça dönme (yumuşatılmış)
  const disc = host.querySelector('.record-disc');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DEG_PER_PX = 0.22;
  let current = 0;
  let target = 0;
  let raf = 0;

  function frame() {
    current += (target - current) * 0.12;
    if (Math.abs(target - current) < 0.02) current = target;
    disc.style.transform = `rotate(${current}deg)`;
    raf = current === target ? 0 : requestAnimationFrame(frame);
  }

  function onScroll() {
    const y = window.scrollY;
    document.documentElement.classList.toggle('scrolled', y > 40);
    if (reduce) return;
    target = y * DEG_PER_PX;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
