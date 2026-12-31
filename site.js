(function () {
  var d = document, h = d.documentElement, b = d.body, calmo = h.classList.contains('calmo');
  var q = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var nf = new Intl.NumberFormat('pt-BR');

  // cena da abertura: a imagem aparece na hora, o vídeo entra por cima quando carregar
  var cena = d.querySelector('video.cena'), poupa = navigator.connection && navigator.connection.saveData;
  if (cena && !calmo && !poupa) addEventListener('load', function () {
    cena.src = matchMedia('(max-width:760px)').matches ? cena.dataset.vert : cena.dataset.larga;
    cena.addEventListener('playing', function () { cena.classList.add('roda'); }, { once: true });
    var t = cena.play(); if (t) t.catch(function () {});
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) { var p = cena.play(); if (p) p.catch(function () {}); } else cena.pause(); }).observe(cena);
  });

  // quem usa o aparelho com animações desligadas vê a página parada e pode ligar aqui
  var bt = d.querySelector('.animar');
  if (bt) {
    bt.textContent = calmo ? 'Ligar animações' : 'Pausar animações'; bt.hidden = false;
    bt.addEventListener('click', function () { try { localStorage.setItem('animar', calmo ? 'sim' : 'nao'); } catch (e) {} location.reload(); });
  }

  // relógio, nascer do sol, contador e esteira seguem a rolagem
  var sol = d.querySelector('.amanhece'), abre = d.querySelector('.abre'), num = d.querySelector('.conta b'), trilho = d.querySelector('.trilho'), kitAbre = d.querySelector('.kit-abre'), rel;
  if (sol) { rel = d.createElement('span'); rel.className = 'relogio'; rel.setAttribute('aria-hidden', 'true'); d.querySelector('.marca').after(rel); }
  var ate = num ? +num.dataset.ate : 0, marcado = false;
  function mede() {
    marcado = false; var y = scrollY, a = innerHeight;
    if (sol) {
      var r = sol.getBoundingClientRect(), v = Math.max(0, Math.min(1, (a * .35 - r.top) / Math.max(1, (r.height - a * .65) * .9))), p = calmo ? 1 : v;
      sol.style.setProperty('--p', p.toFixed(4)); sol.classList.toggle('dia', p > .6); b.classList.toggle('escuro', calmo ? r.top > 60 : p < .5); b.classList.toggle('rolou', y > 24);
      var c = Math.min(1, p / .7); num.textContent = nf.format(Math.round(ate * (1 - Math.pow(1 - c, 3))));
      var resto = Math.max(0, Math.min(1, -r.bottom / (a * 3))), m = 240 + Math.round(v * 225 + resto * 75);
      rel.textContent = ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2);
    }
    if (trilho) { var t = trilho.getBoundingClientRect(); trilho.style.setProperty('--q', Math.max(0, Math.min(1, (a - t.top) / (a + t.height))).toFixed(3)); }
    if (kitAbre) b.classList.toggle('passou', kitAbre.getBoundingClientRect().bottom < 76);
  }
  function pede() { if (!marcado) { marcado = true; requestAnimationFrame(mede); } }
  addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede); mede();

  // entradas discretas
  var alvo = q('main > section:not(.abre):not(.amanhece):not(.kit-abre) h2, .honesto li, .passos li, .rola, .versoes li'), io = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('ve'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  if (!calmo) alvo.forEach(function (x) { x.classList.add('surge'); io.observe(x); });
  if (trilho) { q('li', trilho).forEach(function (l, i) { l.style.setProperty('--i', i); }); if (calmo) trilho.classList.add('ve'); else io.observe(trilho); }

  // capas de massinha: mexem ao passar o mouse, ou quando estão no meio da tela do celular
  function anda(foto) {
    var v = foto.querySelector('.vivo'), dono = foto.closest('.kit') || foto; if (!v || calmo) return;
    dono.classList.add('anda'); if (v.dataset.ok) return; v.dataset.ok = 1;
    var i = new Image(); i.onload = function () { v.style.backgroundImage = 'url("' + v.dataset.tira + '")'; v.classList.add('pronto'); }; i.src = v.dataset.tira;
  }
  function para(foto) { (foto.closest('.kit') || foto).classList.remove('anda'); }
  var fotos = q('.foto');
  if (matchMedia('(hover:hover)').matches) fotos.forEach(function (f) {
    var g = f.closest('a') || f;
    g.addEventListener('pointerenter', function () { anda(f); }); g.addEventListener('pointerleave', function () { para(f); }); g.addEventListener('focus', function () { anda(f); }); g.addEventListener('blur', function () { para(f); });
  });
  else if (!poupa) { var meio = new IntersectionObserver(function (es) { es.forEach(function (x) { x.isIntersecting ? anda(x.target) : para(x.target); }); }, { rootMargin: '-38% 0px -38% 0px' }); fotos.forEach(function (f) { meio.observe(f); }); }
  var capa = d.querySelector('.kit-abre .foto'); if (capa && !calmo && !poupa) setTimeout(function () { anda(capa); }, 700);

  // filtro
  var grade = d.querySelector('.kits .grade'); if (!grade) return;
  var bot = q('.chips button'), sel = d.querySelector('.filtro select'), kits = q('.kit', grade), vazio = d.querySelector('.vazio'), quantos = d.getElementById('quantos'), tema = '', estreita = matchMedia('(max-width:760px)');
  function aplica() {
    var n = [];
    kits.forEach(function (k) { var ok = (!tema || k.dataset.temas.split(' ').indexOf(tema) >= 0) && (!sel.value || k.dataset.onde.split(' ').indexOf(sel.value) >= 0); k.hidden = !ok; k.classList.remove('grande'); if (ok) n.push(k); });
    var col = estreita.matches ? 2 : 3; if (n.length > 2 && n.length % col === col - 1) n[0].classList.add('grande');
    vazio.hidden = n.length > 0; quantos.textContent = n.length + (n.length === 1 ? ' kit' : ' kits');
  }
  function muda() { if (!d.startViewTransition || calmo) return aplica(); var v = d.startViewTransition(aplica), n = function () {}; v.ready.catch(n); v.finished.catch(n); }
  bot.forEach(function (x) { x.addEventListener('click', function () { tema = x.dataset.tema; bot.forEach(function (o) { o.setAttribute('aria-pressed', String(o === x)); }); muda(); }); });
  sel.addEventListener('change', muda); estreita.addEventListener('change', aplica); aplica();
  vazio.querySelector('button').addEventListener('click', function () { sel.value = ''; bot[0].click(); });
})();

// Quem chega pela DM traz utm_*: repassa para o checkout, para a venda continuar identificada.
(() => {
  const utm = [...new URLSearchParams(location.search)].filter(([k]) => k.startsWith('utm_'));
  if (!utm.length) return;
  for (const a of document.querySelectorAll('a[href^="https://pay.cakto.com.br/"]')) {
    const u = new URL(a.href);
    for (const [k, v] of utm) u.searchParams.set(k, v);
    a.href = u.href;
  }
})();

// Link direto para a versão celular ou grátis (#v2, #v3): a barra de baixo vende a versão de PC, então sai da tela.
if (/^#v[23]$/.test(location.hash)) document.querySelector('.barra')?.style.setProperty('display', 'none');
