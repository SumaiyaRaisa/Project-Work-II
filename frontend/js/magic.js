// magic.js: storybook sky, castle, shooting stars, floating doodles, pixie dust and click sparkles.
// Load it just before </body>.
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // sky: glowing clouds, castle, stars, sparkles, shooting stars
  const bg = document.createElement('div');
  bg.id = 'mg-bg';
  bg.innerHTML = '<i class="b b1"></i><i class="b b2"></i><i class="b b3"></i>' +
    '<svg class="castle" viewBox="0 -20 600 250" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
    '<path d="M0 230V205Q150 182 300 200T600 195V230Z"/><rect x="150" y="150" width="300" height="80"/>' +
    '<rect x="268" y="72" width="64" height="158"/><polygon points="258,72 300,8 342,72"/><path d="M300 8V-12l16 6-16 6" />' +
    '<rect x="172" y="104" width="40" height="126"/><polygon points="164,104 192,52 220,104"/>' +
    '<rect x="388" y="104" width="40" height="126"/><polygon points="380,104 408,52 436,104"/>' +
    '<rect x="104" y="132" width="30" height="98"/><polygon points="98,132 119,98 140,132"/>' +
    '<rect x="466" y="132" width="30" height="98"/><polygon points="460,132 481,98 502,132"/>' +
    '<circle class="w" cx="300" cy="110" r="4"/><circle class="w" cx="300" cy="142" r="3"/><circle class="w" cx="192" cy="132" r="3"/>' +
    '<circle class="w" cx="408" cy="132" r="3"/><circle class="w" cx="119" cy="160" r="2.5"/><circle class="w" cx="481" cy="160" r="2.5"/>' +
    '<circle class="w" cx="240" cy="186" r="2.5"/><circle class="w" cx="360" cy="186" r="2.5"/>' +
    '<path class="w" d="M285 230V204a15 15 0 0 1 30 0V230z"/></svg>';
  const add = (cls, css) => { const e = document.createElement('i'); e.className = cls; e.style.cssText = css; bg.appendChild(e); };
  for (let i = 0; i < (small ? 20 : 44); i++) add('s', 'left:' + rnd(0, 100) + '%;top:' + rnd(0, 75) + '%;--t:' + rnd(2, 6) + 's;--d:-' + rnd(0, 6) + 's');
  for (let i = 0; i < (small ? 6 : 14); i++) add('sp', 'left:' + rnd(2, 96) + '%;top:' + rnd(2, 70) + '%;--z:' + rnd(10, 22) + 'px;--t:' + rnd(3, 7) + 's;--d:-' + rnd(0, 7) + 's');
  add('shoot', '--x:' + rnd(5, 35) + '%;--y:' + rnd(4, 20) + '%;--d:-3s');
  add('shoot', '--x:' + rnd(20, 50) + '%;--y:' + rnd(10, 30) + '%;--d:-11s');

  // doodles: crown, wand, butterfly, star, moon, book, quill, heart, key
  const doodles = document.createElement('div');
  doodles.id = 'mg-doodles';
  doodles.innerHTML =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
    '<filter id="mg-wobble"><feTurbulence baseFrequency=".03" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>' +
    '<symbol id="mg-crown" viewBox="0 0 24 24"><path d="M3 18l2-9 5 5 2-8 2 8 5-5 2 9z M3 21h18"/></symbol>' +
    '<symbol id="mg-wand" viewBox="0 0 24 24"><path d="M4 20L15 9 M16 3l1.2 2.8L20 7l-2.8 1.2L16 11l-1.2-2.8L12 7l2.8-1.2z"/></symbol>' +
    '<symbol id="mg-butterfly" viewBox="0 0 24 24"><path d="M12 12c-3-7-9-7-9-2.5S8 16 12 12 M12 12c3-7 9-7 9-2.5S16 16 12 12 M12 7v11"/></symbol>' +
    '<symbol id="mg-star" viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.7 6.7 19.6l1.1-6L3.4 9.4l6-.8z"/></symbol>' +
    '<symbol id="mg-moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></symbol>' +
    '<symbol id="mg-book" viewBox="0 0 24 24"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z M12 6v13.5"/></symbol>' +
    '<symbol id="mg-quill" viewBox="0 0 24 24"><path d="M20 4c-6 0-11 4-12 11l-3 5 5-3c7-1 10-6 10-13z M8 15l6-6"/></symbol>' +
    '<symbol id="mg-heart" viewBox="0 0 24 24"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></symbol>' +
    '<symbol id="mg-key" viewBox="0 0 24 24"><path d="M14 10a4 4 0 1 1 3.5 3.9L16 16h-2v2h-2v2H9v-3l5-5"/></symbol></svg>';
  const names = ['crown', 'wand', 'butterfly', 'star', 'moon', 'book', 'quill', 'heart', 'key'];
  for (let i = 0; i < (small ? 8 : 16); i++) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', 'd');
    s.innerHTML = '<use href="#mg-' + names[i % names.length] + '"/>';
    s.style.cssText = '--x:' + rnd(2, 94) + '%;--y:' + rnd(4, 86) + '%;--s:' + rnd(28, 60) + 'px;--t:' + rnd(6, 12) + 's;--d:-' + rnd(0, 10) + 's';
    doodles.appendChild(s);
  }
  document.body.prepend(doodles);
  document.body.prepend(bg);

  // clicking a button: ripple plus a burst of golden, pink and blue stars
  const colours = ['#ffe08a', '#ff9ecb', '#7fe0f5', '#ffffff'];
  document.addEventListener('click', function (e) {
    const b = e.target.closest('button, .btn');
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const rip = document.createElement('span');
    rip.className = 'mg-ripple';
    rip.style.cssText = 'width:' + size + 'px;height:' + size + 'px;left:' + (e.clientX - r.left - size / 2) + 'px;top:' + (e.clientY - r.top - size / 2) + 'px';
    b.appendChild(rip);
    setTimeout(function () { rip.remove(); }, 650);
    if (reduce) return;
    for (let i = 0; i < 10; i++) {
      const sp = document.createElement('i');
      sp.className = 'mg-spark';
      const a = Math.PI * 2 * i / 10 + rnd(-0.3, 0.3), d = rnd(34, 80);
      sp.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;background:' + colours[i % colours.length] + ';--dx:' + Math.cos(a) * d + 'px;--dy:' + Math.sin(a) * d + 'px';
      document.body.appendChild(sp);
      setTimeout(function () { sp.remove(); }, 900);
    }
  }, true);

  // pixie dust: a trail of tiny stars follows the mouse (not on phones)
  if (!reduce && matchMedia('(hover: hover)').matches) {
    let last = 0, count = 0;
    document.addEventListener('mousemove', function (e) {
      const t = performance.now();
      if (t - last < 45 || count > 35) return;
      last = t;
      const d = document.createElement('i');
      const z = rnd(5, 11);
      d.className = 'mg-dust';
      d.style.cssText = 'left:' + (e.clientX + rnd(-6, 6)) + 'px;top:' + (e.clientY + rnd(-6, 6)) + 'px;width:' + z + 'px;height:' + z + 'px;--dx:' + rnd(-20, 20) + 'px;--dy:' + rnd(18, 48) + 'px';
      document.body.appendChild(d);
      count++;
      setTimeout(function () { d.remove(); count--; }, 900);
    });
  }
})();
