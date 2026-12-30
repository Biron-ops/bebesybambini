(function () {
  var C = window.BB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- precio, links y cuenta regresiva ---------- */
  var fin = new Date(C.finOferta || '2027-01-06T23:59:59').getTime();
  var enOferta = Date.now() < fin;
  var precio = enOferta ? C.precioOferta : C.precioNormal;
  if (!enOferta) {
    $('#antes').textContent = 'Colección completa';
    $('#nota').textContent = '14 cuentos, pago único';
    $('#reloj').style.display = 'none';
    $('.sobre').style.display = 'none';
  } else {
    $('#antes').innerHTML = 'Desde el 7 de enero: <s id="precioAntes"></s>';
  }


  /* ---------- moneda del país ---------- */
  // zona horaria -> [moneda, formato]
  var EURO = 'Madrid Canary Ceuta Paris Berlin Rome Lisbon Madeira Azores Amsterdam Brussels Vienna Dublin Helsinki Athens Luxembourg Monaco Malta Bratislava Ljubljana Tallinn Riga Vilnius Zagreb Andorra San_Marino Vatican Busingen'.split(' ');
  var ZONAS = {
    'America/Mexico_City': 'MXN', 'America/Cancun': 'MXN', 'America/Merida': 'MXN', 'America/Monterrey': 'MXN', 'America/Matamoros': 'MXN', 'America/Chihuahua': 'MXN', 'America/Ciudad_Juarez': 'MXN', 'America/Ojinaga': 'MXN', 'America/Mazatlan': 'MXN', 'America/Hermosillo': 'MXN', 'America/Tijuana': 'MXN', 'America/Bahia_Banderas': 'MXN',
    'America/Santiago': 'CLP', 'America/Punta_Arenas': 'CLP', 'Pacific/Easter': 'CLP',
    'America/Bogota': 'COP', 'America/Lima': 'PEN', 'America/Montevideo': 'UYU', 'America/Asuncion': 'PYG',
    'America/La_Paz': 'BOB', 'America/Costa_Rica': 'CRC', 'America/Santo_Domingo': 'DOP', 'America/Guatemala': 'GTQ',
    'Europe/London': 'GBP', 'America/Sao_Paulo': 'BRL', 'America/Bahia': 'BRL', 'America/Fortaleza': 'BRL', 'America/Recife': 'BRL', 'America/Belem': 'BRL', 'America/Manaus': 'BRL', 'America/Cuiaba': 'BRL', 'America/Campo_Grande': 'BRL', 'America/Maceio': 'BRL', 'America/Porto_Velho': 'BRL', 'America/Rio_Branco': 'BRL', 'America/Araguaina': 'BRL', 'America/Santarem': 'BRL', 'America/Boa_Vista': 'BRL'
  };
  var REGION = { ES: 'EUR', AR: 'ARS', MX: 'MXN', CL: 'CLP', CO: 'COP', PE: 'PEN', UY: 'UYU', PY: 'PYG', BO: 'BOB', CR: 'CRC', DO: 'DOP', GT: 'GTQ', BR: 'BRL', GB: 'GBP', FR: 'EUR', DE: 'EUR', IT: 'EUR', PT: 'EUR', IE: 'EUR', NL: 'EUR', BE: 'EUR', AT: 'EUR' };
  var FORMATO = { EUR: 'es-ES', ARS: 'es-AR', MXN: 'es-MX', CLP: 'es-CL', COP: 'es-CO', PEN: 'es-PE', UYU: 'es-UY', PYG: 'es-PY', BOB: 'es-BO', CRC: 'es-CR', DOP: 'es-DO', GTQ: 'es-GT', BRL: 'pt-BR', GBP: 'en-GB', USD: 'es-US' };
  var NOMBRE = { EUR: 'euros', ARS: 'pesos argentinos', MXN: 'pesos mexicanos', CLP: 'pesos chilenos', COP: 'pesos colombianos', PEN: 'soles', UYU: 'pesos uruguayos', PYG: 'guaraníes', BOB: 'bolivianos', CRC: 'colones', DOP: 'pesos dominicanos', GTQ: 'quetzales', BRL: 'reales', GBP: 'libras' };
  // redondeo del precio grande y del precio por cuento
  var PASO = { EUR: [1, .05], GBP: [1, .05], PEN: [1, .1], BRL: [1, .1], BOB: [1, .5], GTQ: [1, .5], MXN: [10, 1], UYU: [10, 1], DOP: [10, 1], ARS: [100, 10], CLP: [100, 10], CRC: [100, 10], COP: [1000, 100], PYG: [1000, 100] };

  function detectar() {
    var q = (location.search.match(/[?&]moneda=([A-Za-z]{3})/) || [])[1];
    if (q) return q.toUpperCase();
    if (C.monedaLocal === false) return 'USD';
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (/^America\/(Argentina\/|Buenos_Aires|Cordoba|Catamarca|Jujuy|Mendoza)/.test(tz)) return 'ARS';
    if (/^(Europe|Atlantic|Africa)\/(.+)$/.test(tz) && EURO.indexOf(tz.split('/')[1]) > -1) return 'EUR';
    if (ZONAS[tz]) return ZONAS[tz];
    var langs = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < langs.length; i++) {
      var r = (langs[i].split('-')[1] || '').toUpperCase();
      if (REGION[r]) return REGION[r];
    }
    return 'USD';
  }

  var MON = detectar(), TASA = 1, FIJO = (C.preciosFijos || {})[MON];
  if (!FORMATO[MON] || (MON !== 'USD' && !PASO[MON])) MON = 'USD';

  function redondear(v, paso) { return Math.max(paso, Math.round(v / paso) * paso); }
  function fmt(v, dec) {
    if (MON === 'USD') return 'US$ ' + (dec ? v.toFixed(2).replace('.', ',') : Math.round(v));
    try {
      return new Intl.NumberFormat(FORMATO[MON], { style: 'currency', currency: MON, minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: dec ? 2 : 0 }).format(v);
    } catch (e) { return MON + ' ' + v; }
  }
  function local(usd, tipo) {
    if (MON === 'USD') return usd;
    if (FIJO && FIJO[tipo] != null) return FIJO[tipo];
    return redondear(usd * TASA, PASO[MON][0]);
  }

  function pintarPrecios() {
    var ahora = local(precio, enOferta ? 'oferta' : 'normal');
    var txt = fmt(ahora);
    $$('.js-precio').forEach(function (e) { e.textContent = txt; });
    var antes = $('#precioAntes'); if (antes) antes.textContent = fmt(local(C.precioNormal, 'normal'));

    // precio grande: símbolo chico a un lado, número grande
    var partes = [];
    try {
      partes = MON === 'USD' ? [{ type: 'currency', value: 'US$' }, { type: 'integer', value: String(ahora) }]
        : new Intl.NumberFormat(FORMATO[MON], { style: 'currency', currency: MON, maximumFractionDigits: 0 }).formatToParts(ahora);
    } catch (e) { partes = [{ type: 'currency', value: MON }, { type: 'integer', value: String(ahora) }]; }
    var iCur = partes.findIndex(function (x) { return x.type === 'currency'; });
    var num = partes.filter(function (x) { return x.type !== 'currency' && x.type !== 'literal'; }).map(function (x) { return x.value; }).join('');
    var sim = iCur > -1 ? partes[iCur].value : '';
    var antesNum = iCur === 0 || iCur === 1 && partes[0].type === 'minusSign';
    $('#simA').textContent = antesNum ? sim : '';
    $('#simB').textContent = antesNum ? '' : sim;
    $('#precioGrande').textContent = num;
    $('#precioBox').classList.toggle('largo', num.length > 3);
    $('#precioBox').classList.toggle('mlargo', num.length > 6);

    // precio por cuento
    var pc = ahora / 14;
    if (MON === 'USD') $('#porCuento').textContent = pc < 1 ? 'menos de US$ 1' : fmt(pc, true);
    else {
      var paso = PASO[MON][1];
      $('#porCuento').textContent = 'unos ' + fmt(redondear(pc, paso), paso < 1);
    }

    // aviso de conversión
    var conv = $('#conv'), faq = $('#faqMoneda');
    if (MON === 'USD') { conv.hidden = true; faq.hidden = true; return; }
    if (FIJO) {
      conv.hidden = true;
      faq.hidden = false;
      $('#faqMonedaTxt').textContent = 'Pagas en ' + NOMBRE[MON] + ', el precio que ves en esta página.';
    } else {
      conv.hidden = false;
      conv.textContent = 'Precio aproximado en ' + NOMBRE[MON] + '. Se cobra US$ ' + precio + '.';
      faq.hidden = false;
      $('#faqMonedaTxt').textContent = 'Te mostramos el precio aproximado en ' + NOMBRE[MON] + ' con la cotización del día. El cobro es de US$ ' + precio + ' y tu banco o tarjeta hace la conversión, así que el monto final puede variar un poco.';
    }
  }

  function tasas() {
    var k = MON.toLowerCase();
    if (MON === 'USD' || FIJO) return Promise.resolve();
    try {
      var g = JSON.parse(localStorage.getItem('bb-tasas') || 'null');
      if (g && Date.now() - g.t < 12 * 3600e3 && g.r[k]) { TASA = g.r[k]; return Promise.resolve(); }
    } catch (e) {}
    TASA = (C.tasasRespaldo || {})[k] || 1;
    if (!(C.tasasRespaldo || {})[k]) MON = 'USD';
    var urls = ['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json',
                'https://latest.currency-api.pages.dev/v1/currencies/usd.min.json'];
    function intentar(i) {
      if (i >= urls.length) return Promise.resolve();
      var ctl = window.AbortController ? new AbortController() : null;
      var to = setTimeout(function () { if (ctl) ctl.abort(); }, 4000);
      return fetch(urls[i], ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (d) {
        clearTimeout(to);
        if (d && d.usd && d.usd[k]) {
          TASA = d.usd[k];
          try { localStorage.setItem('bb-tasas', JSON.stringify({ t: Date.now(), r: d.usd })); } catch (e) {}
        }
      }).catch(function () { clearTimeout(to); return intentar(i + 1); });
    }
    return intentar(0);
  }

  if (MON !== 'USD' && !FIJO) TASA = (C.tasasRespaldo || {})[MON.toLowerCase()] || 1;
  pintarPrecios();
  tasas().then(pintarPrecios);

  var ig = 'https://instagram.com/' + (C.instagram || 'bebesybambini');
  var igDM = 'https://ig.me/m/' + (C.instagram || 'bebesybambini');
  $$('.js-ig').forEach(function (a) { a.href = ig; });
  $$('.js-iguser').forEach(function (e) { e.textContent = '@' + (C.instagram || 'bebesybambini'); });
  var LINK = (C.linksPorMoneda || {})[MON] || C.linkCompra || '';
  try { localStorage.setItem('bb-link', LINK); } catch (e) {}
  $$('.js-comprar').forEach(function (a) {
    // el botón de la sección Precio y el flotante siempre llevan a comprar
    if (LINK) { a.href = LINK; a.target = '_blank'; a.rel = 'noopener'; }
    else if (a.closest('.ticket')) { a.href = igDM; a.target = '_blank'; a.rel = 'noopener'; }
  });

  var dos = function (n) { return (n < 10 ? '0' : '') + n; };
  function reloj() {
    var t = Math.max(0, fin - Date.now());
    var s = Math.floor(t / 1000);
    $('#rd').textContent = dos(Math.floor(s / 86400));
    $('#rh').textContent = dos(Math.floor(s % 86400 / 3600));
    $('#rm').textContent = dos(Math.floor(s % 3600 / 60));
    $('#rs').textContent = dos(s % 60);
  }
  if (enOferta) { reloj(); setInterval(reloj, 1000); }
  $('#anio').textContent = new Date().getFullYear();

  /* ---------- cuentos gratis dentro del teléfono ---------- */
  var GRATIS = {
    pelusa: { src: 'cuentos/pelusa.html', tapa: 'assets/img/pelusa.webp', titulo: '¿Dónde está Pelusa?',
      txt: '“¿Dónde está Pelusa?” es nuestro cuento gratis en español. La gatita desaparece a la hora de la merienda y tu peque la busca detrás de la cortina, adentro de las cajas y en el ropero.' },
    fluffy: { src: 'cuentos/fluffy.html', tapa: 'assets/img/en/fluffy-alto.webp', titulo: 'Where Is Fluffy?',
      txt: '“Where Is Fluffy?” es el mismo cuento, en inglés y también gratis. Una niña o un niño se lo lee en inglés mientras busca a Fluffy por toda la casa.' }
  };
  var elegido = 'pelusa';
  var pantalla = $('.probar .tel__pantalla');
  function tapa() {
    var g = GRATIS[elegido];
    var f = pantalla.querySelector('iframe'); if (f) f.remove();
    var b = $('#jugar');
    if (!b) {
      b = document.createElement('button'); b.className = 'tel__tapa'; b.id = 'jugar'; b.type = 'button';
      b.innerHTML = '<img id="tapaImg" alt=""><span class="tel__play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> Jugar aquí</span>';
      pantalla.appendChild(b); b.addEventListener('click', jugarAqui);
    }
    $('#tapaImg').src = g.tapa; $('#tapaImg').alt = 'Portada del cuento ' + g.titulo;
    $('#probarTxt').textContent = g.txt;
    $('#probarFull').href = 'cuento.html?c=' + elegido;
    $$('.tabs button').forEach(function (x) { var on = x.dataset.c === elegido; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
  }
  function jugarAqui() {
    var g = GRATIS[elegido];
    var f = document.createElement('iframe');
    f.src = g.src; f.title = g.titulo + ' — cuento interactivo'; f.allow = 'autoplay';
    pantalla.appendChild(f); $('#jugar').remove(); f.focus();
  }
  $('#jugar').addEventListener('click', jugarAqui);
  $$('.tabs button').forEach(function (x) { x.addEventListener('click', function () { elegido = x.dataset.c; tapa(); }); });

  if (!enOferta) $('#bmTxt').textContent = '7 en español + 7 en inglés de regalo';

  /* ---------- voces ---------- */
  var vozTxt = {
    nina: 'Una niña les lee cada página, con rimas, sonidos y personajes que se mueven al tocarlos.',
    nino: 'Un niño les lee cada página, con rimas, sonidos y personajes que se mueven al tocarlos.'
  };
  $$('.cara').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.cara').forEach(function (o) { o.classList.toggle('is-on', o === b); o.setAttribute('aria-pressed', o === b); });
      $('#vozTxt').textContent = vozTxt[b.dataset.voz];
      if (window.gsap && !reduce) gsap.fromTo(b.querySelector('img'), { rotate: -12 }, { rotate: 0, duration: .9, ease: 'elastic.out(1,.35)' });
    });
  });


  /* ---------- en inglés: comparador y grilla ---------- */
  var EN = [
    ['pelusa', 'fluffy', '¿Dónde está Pelusa?', 'Where Is Fluffy?'],
    ['tren', 'train', 'El tren de las letras', 'The Alphabet Train'],
    ['bubo', 'bubo', 'Bubo y el nudo en la panza', 'Bubo and the Tummy Knot'],
    ['gotita', 'droplet', 'Gotita y el fondo del mar', 'Droplet and the Bottom of the Sea'],
    ['yosolito', 'myself', '¡Yo solito!', 'All By Myself!'],
    ['colores', 'play', '¡A jugar! Colores y números', "Let's Play! Colors and Numbers"],
    ['casita', 'house', '¡A dormir, casita!', 'Good Night, House!']
  ];
  var esImg = function (k) { return 'assets/img/' + k + '.webp' + (k === 'casita' ? '?v=2' : ''); };
  var enImg = function (k) { return 'assets/img/en/' + k + '.webp'; };
  $('#grillaEn').innerHTML = EN.map(function (e) {
    return '<li><img src="' + enImg(e[1]) + '" alt="Portada de ' + e[3].replace(/"/g, '&quot;') + '" loading="lazy"><span>' + e[3] + '</span></li>';
  }).join('');
  var pares = EN.filter(function (e) { return e[0]; });
  var actual = 3, lang = 'es';
  $('#pares').innerHTML = pares.map(function (e, i) {
    return '<button type="button" class="par' + (i === actual ? ' is-on' : '') + '" data-i="' + i + '"><img src="' + enImg(e[1]) + '" alt="">' + e[3] + '</button>';
  }).join('');
  function pintar() {
    var e = pares[actual];
    $('#duoEs').src = esImg(e[0]); $('#duoEs').alt = 'Portada de ' + e[2];
    $('#duoEn').src = enImg(e[1]); $('#duoEn').alt = 'Portada de ' + e[3];
    $('#duoEs').classList.toggle('is-on', lang === 'es');
    $('#duoEn').classList.toggle('is-on', lang === 'en');
    $$('.duo__idioma button').forEach(function (b) { var on = b.dataset.l === lang; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    $$('.par').forEach(function (b) { b.classList.toggle('is-on', +b.dataset.i === actual); });
  }
  $$('.duo__idioma button').forEach(function (b) { b.addEventListener('click', function () { lang = b.dataset.l; pintar(); }); });
  $('#pares').addEventListener('click', function (ev) {
    var b = ev.target.closest('.par'); if (!b) return;
    actual = +b.dataset.i; lang = lang === 'es' ? 'en' : 'es'; pintar();
  });

  /* ---------- sin GSAP: mostrar todo ---------- */
  if (!window.gsap || !window.ScrollTrigger) { document.documentElement.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger);

  if (reduce) { document.documentElement.classList.remove('js'); return; }

  /* ---------- scroll suave ---------- */
  if (window.Lenis) {
    var lenis = new Lenis({ lerp: .1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2 || !$(id)) return;
        e.preventDefault(); lenis.scrollTo(id, { offset: -10, duration: 1.4 });
      });
    });
  }

  /* ---------- títulos palabra por palabra ---------- */
  $$('.js-parte').forEach(function (h) {
    var out = [];
    Array.prototype.slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          out.push(/^\s+$/.test(w) ? document.createTextNode(w) : mk(document.createTextNode(w)));
        });
      } else if (n.nodeName === 'BR') { out.push(n.cloneNode()); }
      else {
        // <em> con varias palabras: cada palabra en su propia caja
        var words = n.textContent.split(/(\s+)/);
        words.forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { out.push(document.createTextNode(w)); return; }
          var e = n.cloneNode(false); e.textContent = w; out.push(mk(e));
        });
      }
    });
    h.textContent = ''; out.forEach(function (n) { h.appendChild(n); });
    function mk(node) { var w = document.createElement('span'); w.className = 'w'; var i = document.createElement('span'); i.appendChild(node); w.appendChild(i); return w; }
    gsap.from(h.querySelectorAll('.w>span'), {
      yPercent: 105, rotate: 4, duration: 1, ease: 'expo.out', stagger: .06,
      scrollTrigger: { trigger: h, start: 'top 85%' }
    });
  });

  $$('.js-in').forEach(function (e) {
    if (e.closest('.hero')) return;
    gsap.to(e, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 88%' } });
  });

  /* ---------- entrada de la portada ---------- */
  var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.titulo .pal', { yPercent: 110, duration: 1.3, stagger: .12 })
    .to('.hero .js-in', { opacity: 1, y: 0, duration: 1, stagger: .1 }, '-=.9')
    .from('.escena .pj:not(.pj--tren)', { scale: 0, rotate: -20, transformOrigin: '50% 100%', duration: 1.1, ease: 'elastic.out(1,.5)', stagger: .08 }, '-=.9')
    .from('.flota .pj', { opacity: 0, scale: .4, duration: 1, stagger: .08 }, '<');

  // trencito que cruza la escena
  gsap.fromTo('.pj--tren', { left: '-20%' }, { left: '110%', duration: 16, ease: 'none', repeat: -1, delay: 1.2 });

  // parallax con el mouse
  var pjs = $$('.hero [data-p]');
  var movers = pjs.map(function (p) { return { x: gsap.quickTo(p, 'x', { duration: .9, ease: 'power3' }), y: gsap.quickTo(p, 'y', { duration: .9, ease: 'power3' }), k: parseFloat(p.dataset.p) }; });
  $('.hero').addEventListener('pointermove', function (e) {
    var nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    movers.forEach(function (m) { m.x(nx * 40 * m.k); m.y(ny * 26 * m.k); });
  });

  // parallax al bajar
  gsap.to('.hero__txt', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.flota', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.escena', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- cabecera y botón flotante ---------- */
  var cab = $('#cab'), flot = $('.flotante'), bm = $('.barra-movil'), ult = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (s) {
      var y = s.scroll(), h = $('.hero').offsetHeight;
      cab.classList.toggle('is-solida', y > h - 90);
      cab.classList.toggle('is-oculta', y > ult && y > 400);
      ult = y;
      var p = $('#precio').getBoundingClientRect();
      var enPrecio = p.top < innerHeight && p.bottom > 0;
      flot.classList.toggle('is-on', y > h * .8 && !enPrecio);
      bm.classList.toggle('is-on', y > h * .6 && !enPrecio);
    }
  });

  /* ---------- teléfono ---------- */
  gsap.from('.js-tel', { y: 120, rotate: 6, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.probar', start: 'top 70%' } });
  gsap.from('.pj--asoma', { xPercent: -60, rotate: -10, duration: 1.2, ease: 'back.out(2)', scrollTrigger: { trigger: '.probar', start: 'top 55%' } });

  /* ---------- colección horizontal ---------- */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', function () {
    var pista = $('#pista');
    var dist = function () { return Math.max(0, pista.scrollWidth - innerWidth); };
    gsap.to(pista, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: { trigger: '.coleccion', start: 'top top', end: function () { return '+=' + dist(); }, pin: '.coleccion__fijo', scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    gsap.to('#barra', { scale: 1, ease: 'none', scrollTrigger: { trigger: '.coleccion', start: 'top top', end: function () { return '+=' + dist(); }, scrub: true } });
    gsap.from('.libro', { y: 80, opacity: 0, duration: 1, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: '.coleccion', start: 'top 60%' } });
  });

  gsap.from('#grillaEn li', { y: 90, opacity: 0, duration: 1, ease: 'back.out(1.5)', stagger: .07, scrollTrigger: { trigger: '#grillaEn', start: 'top 85%' } });
  /* ---------- emociones, pasos, pantallas ---------- */
  gsap.from('.emo__fila li', { y: 100, rotate: function (i) { return (i % 2 ? 1 : -1) * 8; }, opacity: 0, duration: 1.1, ease: 'back.out(1.6)', stagger: .08, scrollTrigger: { trigger: '.emo__fila', start: 'top 85%' } });
  gsap.from('.pantallas img', { y: 120, duration: 1.3, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.pantallas', start: 'top 90%' } });
  gsap.from('.ticket', { y: 80, scale: .96, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.ticket', start: 'top 85%' } });
  gsap.from('.cierre__pj img', { y: 140, rotate: function (i) { return (i % 2 ? 1 : -1) * 14; }, duration: 1.2, ease: 'elastic.out(1,.55)', stagger: .09, scrollTrigger: { trigger: '.cierre', start: 'top 75%' } });

  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
/* ---------- botón de WhatsApp ---------- */
(function () {
  var a = document.createElement('a'), css = document.createElement('style');
  a.className = 'wsp';
  a.href = 'https://wa.me/5492235531905?text=' + encodeURIComponent('Hola, quiero saber más sobre los cuentos');
  a.target = '_blank';
  a.rel = 'noopener';
  a.setAttribute('aria-label', '¿Dudas? Escríbenos por WhatsApp');
  a.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.300-4A8 8 0 1 1 8.300 19z"/><path d="M9 10.500h6M9 13.500h4"/></svg><span>¿Dudas? Escríbenos</span>';
  css.textContent = '.wsp{position:fixed;z-index:59;left:16px;bottom:16px;display:flex;align-items:center;gap:8px;min-height:52px;padding:0 18px 0 14px;border-radius:999px;background:#0f7a43;color:#fff;font-weight:800;text-decoration:none;box-shadow:0 5px 0 #095230,0 20px 40px -14px #2a115099}.wsp:focus-visible{outline:3px solid #fff;outline-offset:2px}@media(max-width:760px){.wsp{left:12px;bottom:96px;width:52px;padding:0;justify-content:center}.wsp span{display:none}}';
  document.head.appendChild(css);
  document.body.appendChild(a);
})();
