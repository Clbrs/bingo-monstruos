/*
 * Bingo de figuras monstruo
 * - Toca el bombo: un carrusel gira (menos de 4 s) y se para en una figura que aún no ha salido.
 * - A la derecha están las 36 figuras; las que salen se tachan.
 * - La partida se guarda en el propio dispositivo (localStorage). No usa red ni datos personales.
 */
'use strict';

(function () {
  const CLAVE_PARTIDA = 'bingo-monstruos-partida-v1';
  const CLAVE_SONIDO = 'bingo-monstruos-sonido-v1';
  const DURACION_GIRO = 3300;       // ms de carrusel (máximo pedido: 5 s)
  const PAUSA_FINAL = 250;          // ms con el carrusel parado antes de mostrar la figura
  const MANTENER_REINICIO = 1500;   // ms que hay que mantener pulsado el botón de reiniciar
  const ITEMS_TIRA = 28;

  const $ = (id) => document.getElementById(id);
  const escenario = $('escenario');
  const vistas = { bolsa: $('vistaBolsa'), carrusel: $('vistaCarrusel'), actual: $('vistaActual'), fin: $('vistaFin') };
  const tira = $('tira');
  const actual = $('actual');
  const rejilla = $('rejilla');
  const contSalidas = $('contSalidas');
  const contFaltan = $('contFaltan');
  const botonSonido = $('botonSonido');
  const botonReiniciar = $('botonReiniciar');

  /* ---------- Iconos (constantes, sin texto) ---------- */
  const T = '#232030';
  const ICONOS = {
    bolsa: `<svg viewBox="0 0 200 200" aria-hidden="true">
      <path d="M62 62 C 52 40, 70 22, 84 34 C 92 18, 108 18, 116 34 C 130 22, 148 40, 138 62 Z" fill="#B8742E" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M58 64 C 20 100, 22 182, 100 182 C 178 182, 180 100, 142 64 Z" fill="#D9934A" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M54 66 Q 100 82 146 66" fill="none" stroke="#E53E4B" stroke-width="10" stroke-linecap="round"/>
      <path d="M54 66 Q 100 82 146 66" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 0"/>
      <path d="M100 104 c0 -12 26 -12 26 6 c0 14 -16 14 -16 30" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
      <circle cx="110" cy="158" r="7" fill="#fff"/>
      <path d="M48 120 C 46 140, 54 158, 66 166" fill="none" stroke="#F0B57A" stroke-width="6" stroke-linecap="round"/>
    </svg>`,
    dedo: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="40" cy="30" r="16" fill="none" stroke="#FFB020" stroke-width="5" opacity=".7"/>
      <path d="M38 30 L38 70 C30 64 22 64 22 72 L40 92 L72 92 C78 80 80 70 78 58 C78 50 70 48 66 54 C66 46 58 44 54 50 C54 42 46 42 46 48 L46 30 C46 24 38 24 38 30 Z" fill="#FFE1C2" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
    </svg>`,
    tachadas: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill="#E5323F" stroke="${T}" stroke-width="5"/>
      <path d="M32 32 L68 68 M68 32 L32 68" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
    </svg>`,
    faltan: `<svg viewBox="0 0 200 200" aria-hidden="true">
      <path d="M62 62 C 52 40, 70 22, 84 34 C 92 18, 108 18, 116 34 C 130 22, 148 40, 138 62 Z" fill="#B8742E" stroke="${T}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M58 64 C 20 100, 22 182, 100 182 C 178 182, 180 100, 142 64 Z" fill="#D9934A" stroke="${T}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M54 66 Q 100 82 146 66" fill="none" stroke="#E53E4B" stroke-width="14" stroke-linecap="round"/>
    </svg>`,
    sonidoSi: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M24 40 H38 L56 24 V76 L38 60 H24 Z" fill="#5B4FA3" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M66 38 Q74 50 66 62 M74 30 Q88 50 74 70" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
    </svg>`,
    sonidoNo: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M24 40 H38 L56 24 V76 L38 60 H24 Z" fill="#B9B3D6" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M66 40 L82 60 M82 40 L66 60" stroke="#E5323F" stroke-width="6" stroke-linecap="round"/>
    </svg>`,
    reiniciar: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="anillo" cx="50" cy="50" r="44" fill="none" stroke="#F57C2B" stroke-width="7" stroke-linecap="round"
        stroke-dasharray="276.5" stroke-dashoffset="276.5" transform="rotate(-90 50 50)"/>
      <path d="M68 38 A22 22 0 1 0 72 56" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/>
      <path d="M58 34 L72 34 L72 20" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    trofeo: `<svg viewBox="0 0 200 200" aria-hidden="true">
      <path d="M60 40 H140 V70 C140 104 122 122 100 122 C78 122 60 104 60 70 Z" fill="#FFC531" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M60 52 H38 C38 80 50 92 66 94 M140 52 H162 C162 80 150 92 134 94" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/>
      <path d="M90 122 H110 V148 H90 Z" fill="#F0A818" stroke="${T}" stroke-width="5"/>
      <path d="M64 150 H136 V172 H64 Z" fill="#8E5A2B" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M100 58 L106 72 L121 73 L109 82 L113 97 L100 89 L87 97 L91 82 L79 73 L94 72 Z" fill="#fff"/>
    </svg>`,
    girar: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="32" y="14" width="36" height="66" rx="7" fill="#fff" stroke="#FFB020" stroke-width="5"/>
      <circle cx="50" cy="71" r="3.5" fill="#FFB020"/>
    </svg>`
  };

  /* ---------- Estado ---------- */
  let salidas = [];            // ids en el orden en que han salido
  let girando = false;
  let sonidoActivo = true;

  function cargar() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE_PARTIDA) || 'null');
      if (datos && Array.isArray(datos.salidas) && datos.salidas.length <= TOTAL_FIGURAS) {
        const vistos = new Set();
        for (const v of datos.salidas) {
          if (Number.isInteger(v) && v >= 0 && v < TOTAL_FIGURAS && !vistos.has(v)) vistos.add(v);
          else { vistos.clear(); break; }   // datos raros: partida nueva
        }
        salidas = Array.from(vistos);
      }
    } catch (e) { salidas = []; }
    try { sonidoActivo = localStorage.getItem(CLAVE_SONIDO) !== 'no'; } catch (e) { sonidoActivo = true; }
  }

  function guardar() {
    try { localStorage.setItem(CLAVE_PARTIDA, JSON.stringify({ salidas })); } catch (e) { /* sin almacenamiento: se juega igual */ }
  }

  function quedan() {
    const s = new Set(salidas);
    const r = [];
    for (let i = 0; i < TOTAL_FIGURAS; i++) if (!s.has(i)) r.push(i);
    return r;
  }

  /* Número aleatorio justo (sin sesgo) con el generador criptográfico del navegador */
  function azar(n) {
    const buf = new Uint32Array(1);
    const limite = Math.floor(0x100000000 / n) * n;
    do { crypto.getRandomValues(buf); } while (buf[0] >= limite);
    return buf[0] % n;
  }

  /* ---------- Sonidos sintetizados (sin ficheros) ---------- */
  let audio = null;
  function ctx() {
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audio = new AC();
    }
    if (audio && audio.state === 'suspended') audio.resume();
    return audio;
  }
  function nota(freq, inicio, dur, tipo, vol) {
    if (!sonidoActivo) return;
    const a = ctx(); if (!a) return;
    const t = a.currentTime + inicio;
    const o = a.createOscillator(), g = a.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  const sonidoTic = () => nota(1300, 0, 0.04, 'square', 0.035);
  const sonidoPremio = () => { [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.09, 0.28, 'triangle', 0.18)); };
  const sonidoFin = () => { [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => nota(f, i * 0.13, 0.35, 'triangle', 0.18)); };
  const sonidoReinicio = () => { [784, 587, 392].forEach((f, i) => nota(f, i * 0.1, 0.22, 'sine', 0.16)); };

  /* ---------- Pintado ---------- */
  function mostrarVista(nombre) {
    for (const [k, el] of Object.entries(vistas)) el.classList.toggle('oculta', k !== nombre);
  }

  function pintarContadores() {
    contSalidas.querySelector('.numero').textContent = String(salidas.length);
    contFaltan.querySelector('.numero').textContent = String(TOTAL_FIGURAS - salidas.length);
  }

  function pintarRejilla(nueva) {
    const s = new Set(salidas);
    const ultima = salidas.length ? salidas[salidas.length - 1] : -1;
    rejilla.querySelectorAll('.celda').forEach((c) => {
      const id = Number(c.dataset.id);
      c.classList.toggle('salida', s.has(id));
      c.classList.toggle('ultima', id === ultima);
      c.classList.toggle('nueva', id === nueva);
    });
    pintarContadores();
  }

  function ajustarRejilla() {
    const interior = rejilla.firstElementChild;
    const r = rejilla.getBoundingClientRect();
    const lado = Math.floor(Math.min(r.width, r.height));
    interior.style.width = lado + 'px';
    interior.style.height = lado + 'px';
  }

  function construir() {
    $('bolsa').innerHTML = ICONOS.bolsa;
    $('dedo').innerHTML = ICONOS.dedo;
    $('trofeo').innerHTML = ICONOS.trofeo;
    $('girar').innerHTML = ICONOS.girar;
    contSalidas.innerHTML = ICONOS.tachadas + '<span class="numero"></span>';
    contFaltan.innerHTML = ICONOS.faltan + '<span class="numero"></span>';
    botonReiniciar.innerHTML = ICONOS.reiniciar;
    pintarBotonSonido();

    const interior = document.createElement('div');
    interior.className = 'rejilla-interior';
    let html = '';
    for (let i = 0; i < TOTAL_FIGURAS; i++) html += `<div class="celda" data-id="${i}">${monstruoSVG(i)}</div>`;
    interior.innerHTML = html;
    rejilla.appendChild(interior);
  }

  function pintarBotonSonido() {
    botonSonido.innerHTML = sonidoActivo ? ICONOS.sonidoSi : ICONOS.sonidoNo;
  }

  function estadoInicial() {
    pintarRejilla(-1);
    if (salidas.length === TOTAL_FIGURAS) mostrarVista('fin');
    else if (salidas.length) { mostrarFigura(salidas[salidas.length - 1], false); }
    else mostrarVista('bolsa');
  }

  function mostrarFigura(id, animar) {
    actual.innerHTML = monstruoSVG(id);
    actual.classList.remove('entra', 'baila');
    if (animar) { void actual.offsetWidth; actual.classList.add('entra'); }
    actual.classList.add('baila');
    mostrarVista('actual');
  }

  /* ---------- Carrusel ---------- */
  function tirar() {
    if (girando) return;
    const restantes = quedan();
    if (!restantes.length) { lanzarConfeti(); sonidoFin(); return; }
    girando = true;
    const elegido = restantes[azar(restantes.length)];

    const r = escenario.getBoundingClientRect();
    const item = Math.round(Math.min(r.width * 0.42, r.height * 0.62));
    escenario.style.setProperty('--item', item + 'px');

    // Tira de figuras al azar que termina en la elegida (con un par más detrás)
    const objetivo = ITEMS_TIRA - 3;
    const ids = [];
    for (let i = 0; i < ITEMS_TIRA; i++) {
      let v;
      do { v = azar(TOTAL_FIGURAS); } while (i > 0 && v === ids[i - 1]);
      ids.push(v);
    }
    ids[objetivo] = elegido;
    if (ids[objetivo - 1] === elegido) ids[objetivo - 1] = (elegido + 7) % TOTAL_FIGURAS;
    if (ids[objetivo + 1] === elegido) ids[objetivo + 1] = (elegido + 13) % TOTAL_FIGURAS;
    tira.innerHTML = ids.map(monstruoSVG).join('');

    const x = (i) => r.width / 2 - item * (i + 0.5);
    const desde = x(1), hasta = x(objetivo);
    mostrarVista('carrusel');

    const anim = tira.animate(
      [{ transform: `translateX(${desde}px)` }, { transform: `translateX(${hasta}px)` }],
      { duration: DURACION_GIRO, easing: 'cubic-bezier(.12,.62,.14,1)', fill: 'forwards' }
    );

    let ultimoIndice = -1;
    const tic = () => {
      if (!girando) return;
      const m = new DOMMatrixReadOnly(getComputedStyle(tira).transform);
      const indice = Math.floor((r.width / 2 - m.m41) / item);
      if (indice !== ultimoIndice) { ultimoIndice = indice; sonidoTic(); }
      if (anim.playState === 'running') requestAnimationFrame(tic);
    };
    requestAnimationFrame(tic);

    anim.onfinish = () => {
      setTimeout(() => {
        salidas.push(elegido);
        guardar();
        mostrarFigura(elegido, true);
        pintarRejilla(elegido);
        sonidoPremio();
        anim.cancel();
        girando = false;
        if (salidas.length === TOTAL_FIGURAS) {
          setTimeout(() => { if (salidas.length === TOTAL_FIGURAS) { mostrarVista('fin'); lanzarConfeti(); sonidoFin(); } }, 1800);
        }
      }, PAUSA_FINAL);
    };
  }

  /* ---------- Confeti ---------- */
  function lanzarConfeti() {
    const capa = $('confeti');
    capa.textContent = '';
    const colores = COLORES.map((c) => c.cuerpo).concat(['#FFB020', '#FFFFFF']);
    for (let i = 0; i < 90; i++) {
      const p = document.createElement('i');
      p.style.left = (azar(1000) / 10) + 'vw';
      p.style.background = colores[azar(colores.length)];
      p.style.setProperty('--x', (azar(400) - 200) / 10 + 'vw');
      p.style.setProperty('--r', (360 + azar(720)) + 'deg');
      p.style.setProperty('--t', (2 + azar(200) / 100) + 's');
      p.style.setProperty('--d', (azar(80) / 100) + 's');
      capa.appendChild(p);
    }
    setTimeout(() => { capa.textContent = ''; }, 5200);
  }

  function alternarSonido() {
    sonidoActivo = !sonidoActivo;
    try { localStorage.setItem(CLAVE_SONIDO, sonidoActivo ? 'si' : 'no'); } catch (e) { /* nada */ }
    pintarBotonSonido();
    if (sonidoActivo) sonidoPremio();
  }

  /* ---------- Reiniciar (mantener pulsado) ---------- */
  let inicioPulsado = 0, marcoPulsado = 0;
  function anillo() { return botonReiniciar.querySelector('.anillo'); }
  function pintarAnillo(p) { anillo().setAttribute('stroke-dashoffset', String(276.5 * (1 - p))); }
  function empezarPulsado(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (girando) return;
    inicioPulsado = performance.now();
    botonReiniciar.classList.add('pulsando');
    seguirPulsado();
  }
  function seguirPulsado() {
    const paso = (t) => {
      if (!inicioPulsado) return;
      const p = Math.min(1, (t - inicioPulsado) / MANTENER_REINICIO);
      if (p > 0.12) pintarAnillo(p);
      if (p >= 1) { cancelarPulsado(); reiniciar(); return; }
      marcoPulsado = requestAnimationFrame(paso);
    };
    cancelAnimationFrame(marcoPulsado);
    marcoPulsado = requestAnimationFrame(paso);
  }
  function cancelarPulsado() {
    inicioPulsado = 0;
    cancelAnimationFrame(marcoPulsado);
    botonReiniciar.classList.remove('pulsando');
    pintarAnillo(0);
  }
  function reiniciar() {
    salidas = [];
    guardar();
    $('confeti').textContent = '';
    pintarRejilla(-1);
    mostrarVista('bolsa');
    sonidoReinicio();
  }

  /* ---------- Pantalla completa y pantalla siempre encendida ---------- */
  let wakeLock = null;
  async function mantenerEncendida() {
    try {
      if ('wakeLock' in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      }
    } catch (e) { /* no disponible */ }
  }
  let pantallaPedida = false;
  async function pantallaCompleta() {
    if (pantallaPedida) return;
    pantallaPedida = true;
    const instalada = window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
    try {
      if (!instalada && document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      }
      if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
    } catch (e) { /* el navegador no lo permite: no pasa nada */ }
  }

  /* ---------- Eventos ---------- */
  // En la tele (?tv=1) no hay pantalla táctil: se juega con el mando (flechas y OK).
  // Android TV mete toques simulados al mantener OK, así que allí no se escuchan los toques.
  const modoTV = new URLSearchParams(location.search).has('tv');

  if (!modoTV) {
    escenario.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      ctx();
      pantallaCompleta();
      mantenerEncendida();
      tirar();
    });
    botonSonido.addEventListener('click', alternarSonido);
    botonReiniciar.addEventListener('pointerdown', empezarPulsado);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => botonReiniciar.addEventListener(ev, cancelarPulsado));
  } else {
    document.body.classList.add('modo-tv');
    const objetivos = [escenario, botonSonido, botonReiniciar];
    let foco = 0;
    let okPulsado = false;
    const pintarFoco = () => objetivos.forEach((el, i) => el.classList.toggle('foco-tv', i === foco));
    pintarFoco();
    document.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); if (!okPulsado) { foco = Math.min(objetivos.length - 1, foco + 1); pintarFoco(); } return; }
      if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); if (!okPulsado) { foco = Math.max(0, foco - 1); pintarFoco(); } return; }
      if (k !== 'Enter' && k !== ' ' && k !== 'MediaPlayPause') return;
      e.preventDefault();
      if (foco === 2) {
        // En la tele se reinicia con 4 pulsaciones seguidas de OK (o manteniéndolo, si el mando
        // lo permite): Android TV no siempre manda una pulsación mantenida limpia.
        if (!e.repeat && !okPulsado) {
          ctx();
          const ahora = performance.now();
          toquesReinicio = (ahora - ultimoToqueReinicio < 2500) ? toquesReinicio + 1 : 1;
          ultimoToqueReinicio = ahora;
          clearTimeout(olvidarToques);
          if (toquesReinicio >= TOQUES_REINICIO) { toquesReinicio = 0; cancelarPulsado(); reiniciar(); okPulsado = true; return; }
          pintarAnillo(toquesReinicio / TOQUES_REINICIO);
          botonReiniciar.classList.add('pulsando');
          olvidarToques = setTimeout(() => { toquesReinicio = 0; if (!inicioPulsado) { pintarAnillo(0); botonReiniciar.classList.remove('pulsando'); } }, 2500);
        }
        okPulsado = true;
        clearTimeout(soltarReinicio);
        if (!inicioPulsado && !girando) { inicioPulsado = performance.now(); seguirPulsado(); }
        return;
      }
      if (e.repeat || okPulsado) return;   // mantener OK no repite la acción
      okPulsado = true;
      ctx();
      if (foco === 0) tirar();
      else alternarSonido();
    });
    let soltarReinicio = 0, toquesReinicio = 0, ultimoToqueReinicio = 0, olvidarToques = 0;
    const TOQUES_REINICIO = 4;
    document.addEventListener('keyup', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'MediaPlayPause') return;
      okPulsado = false;
      if (foco === 2) {
        clearTimeout(soltarReinicio);
        // al soltar se para el tiempo de «mantener», pero el anillo conserva las pulsaciones contadas
        soltarReinicio = setTimeout(() => {
          inicioPulsado = 0; cancelAnimationFrame(marcoPulsado);
          pintarAnillo(toquesReinicio / TOQUES_REINICIO);
          if (!toquesReinicio) botonReiniciar.classList.remove('pulsando');
        }, 450);
      }
    });
    // «Atrás» del mando: sale de la app (la llama el envoltorio de Android TV)
    window.atrasTV = () => false;
    // Que la tele no se apague durante la partida (puente del envoltorio de Android TV)
    try { if (window.TeleTV && TeleTV.pantallaEncendida) TeleTV.pantallaEncendida(true); } catch (e) { /* nada */ }
  }
  botonReiniciar.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('resize', ajustarRejilla);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && wakeLock === null && salidas.length) mantenerEncendida(); });

  /* ---------- Arranque ---------- */
  cargar();
  construir();
  ajustarRejilla();
  estadoInicial();

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => { /* sin modo sin conexión */ });
  }
})();
