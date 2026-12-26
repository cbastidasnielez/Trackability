/* Mariapnel 🐧 en pausa: mientras Carlos vuela hacia Orlando, la app muestra
   una pantalla con un avión, el trayecto y la cuenta atrás hasta que
   aterriza. Se quita sola `FIN` (un rato después de aterrizar). Debajo hay
   un enlace para entrar igualmente (solo para esa visita).

   Las horas van en UTC y se enseñan en la hora de Orlando. Para otro viaje
   basta con cambiar VUELOS y FIN. Sin localizadores ni datos de la reserva:
   esto lo ve cualquiera que abra la web. */
(function () {
  var VUELOS = [
    { num: 'NI1031', de: 'Barcelona', a: 'Lisboa', sale: '2026-12-26T10:00:00Z', llega: '2026-12-26T12:01:00Z' },
    { num: 'TP267', de: 'Lisboa', a: 'Orlando', sale: '2026-12-26T14:20:00Z', llega: '2026-12-27T00:10:00Z' }
  ];
  var FIN = '2026-12-27T02:30:00Z';
  var LLEGADA = 'Terminal C · puerta prevista C238 · solo lleva maleta de cabina';
  var VUELTA = 'Juntos hasta el jueves 7 de enero 🐧';
  var FOTO = { src: '/foto-castillo.jpg', alt: 'Carlos y Mari delante del castillo', pie: 'Toca renovar esta foto 📸', sub: 'Nos vemos en el castillo 🏰' };
  var CLAVE = 'pausa-vuelo-entrar';

  var t = function (iso) { return new Date(iso).getTime(); };
  if (Date.now() >= t(FIN)) return;
  try { if (sessionStorage.getItem(CLAVE)) return; } catch (e) {}

  var hora = (function () {
    try {
      var f = new Intl.DateTimeFormat('es-ES', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false });
      return function (iso) { return f.format(new Date(iso)); };
    } catch (e) {
      return function (iso) { var d = new Date(t(iso) - 5 * 3600e3); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
    }
  })();
  function pad(n) { return String(n).padStart(2, '0'); }
  function dura(ms) {
    var m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60);
    return h ? h + ' h ' + pad(m % 60) + ' min' : m + ' min';
  }

  // en qué punto del viaje va: fase y posición del avión (0–1) en la ruta.
  // Lisboa queda al 22 %: el primer vuelo es corto y el segundo cruza el Atlántico.
  var LIS = 0.22;
  function estado(ahora) {
    var v1 = VUELOS[0], v2 = VUELOS[1];
    var p = function (v) { return Math.min(1, Math.max(0, (ahora - t(v.sale)) / (t(v.llega) - t(v.sale)))); };
    if (ahora < t(v1.sale)) return { fase: 'embarque', pos: 0, txt: 'Embarcando en Barcelona', vuelo: 0 };
    if (ahora < t(v1.llega)) return { fase: 'volando', pos: LIS * p(v1), txt: 'Volando de Barcelona a Lisboa', vuelo: 0 };
    if (ahora < t(v2.sale)) return { fase: 'escala', pos: LIS, txt: 'En Lisboa, esperando el vuelo a Orlando', vuelo: 1 };
    if (ahora < t(v2.llega)) return { fase: 'volando', pos: LIS + (1 - LIS) * p(v2), txt: 'Cruzando el Atlántico hacia ti', vuelo: 1 };
    return { fase: 'aterrizado', pos: 1, txt: 'Ha aterrizado en Orlando', vuelo: 2 };
  }

  var css = [
    '#pausa{position:fixed;inset:0;z-index:2147483000;overflow-y:auto;-webkit-overflow-scrolling:touch;',
    'background:radial-gradient(ellipse 120% 70% at 50% 18%,#14120d 0%,#050505 62%);color:#f5f2ea;',
    'font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;font-weight:300;-webkit-font-smoothing:antialiased}',
    '#pausa *{box-sizing:border-box;margin:0;padding:0}',
    '#pausa h1,#pausa p,#pausa b,#pausa span,#pausa small,#pausa em{text-transform:none;letter-spacing:normal;text-indent:0;white-space:normal;text-shadow:none}',
    '#pausa .pz{min-height:100%;max-width:520px;margin:0 auto;display:flex;flex-direction:column;align-items:center;',
    'text-align:center;padding:calc(34px + env(safe-area-inset-top,0px)) 22px calc(28px + env(safe-area-inset-bottom,0px))}',
    '#pausa .pz-et{font-size:10.5px;letter-spacing:.34em;text-indent:.34em;text-transform:uppercase;color:#e3c07a}',
    '#pausa .pz-ico{position:relative;width:118px;height:118px;margin:26px 0 22px;border-radius:50%;display:grid;place-items:center;',
    'border:1px solid rgba(227,192,122,.35);background:radial-gradient(circle,rgba(227,192,122,.12),rgba(227,192,122,0) 70%)}',
    '#pausa .pz-ico::after{content:"";position:absolute;inset:-9px;border-radius:50%;border:1px solid rgba(227,192,122,.12);animation:pzOnda 3.2s ease-out infinite}',
    '#pausa .pz-ico svg{width:54px;height:54px;color:#e3c07a;transform:rotate(45deg);animation:pzFlota 4s ease-in-out infinite}',
    '#pausa h1{font-family:Georgia,"Times New Roman",serif;font-weight:400;font-size:clamp(1.7rem,7.4vw,2.3rem);line-height:1.15;color:#f5f2ea}',
    '#pausa .pz-fase{margin-top:10px;font-size:14px;color:rgba(245,242,234,.62)}',
    '#pausa .pz-ruta{width:100%;margin:34px 0 8px;position:relative;height:64px}',
    '#pausa .pz-linea{position:absolute;left:8px;right:8px;top:22px;height:0;border-top:1px dashed rgba(245,242,234,.25)}',
    '#pausa .pz-hecho{position:absolute;left:8px;top:21px;height:2px;background:linear-gradient(90deg,rgba(227,192,122,.4),#e3c07a);border-radius:2px}',
    '#pausa .pz-pt{position:absolute;top:17px;width:11px;height:11px;margin-left:-5.5px;border-radius:50%;background:#050505;border:1.5px solid rgba(245,242,234,.4)}',
    '#pausa .pz-pt.ok{border-color:#e3c07a;background:#e3c07a}',
    '#pausa .pz-pt:first-of-type span{left:0;transform:none}',
    '#pausa .pz-pt:last-of-type span{left:auto;right:0;transform:none}',
    '#pausa .pz-pt:nth-of-type(2) span{top:-19px}',
    '#pausa .pz-pt span{position:absolute;top:20px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(245,242,234,.6)}',
    '#pausa .pz-avion{position:absolute;top:9px;width:28px;height:28px;margin-left:-14px;color:#f5f2ea;transition:left .6s ease;filter:drop-shadow(0 0 8px rgba(227,192,122,.6))}',
    '#pausa .pz-avion svg{width:100%;height:100%;transform:rotate(90deg)}',
    '#pausa .pz-cuenta{margin-top:22px}',
    '#pausa .pz-cuenta small{display:block;font-size:10px;letter-spacing:.28em;text-transform:uppercase;color:rgba(245,242,234,.45)}',
    '#pausa .pz-cuenta b{display:block;margin-top:8px;font-weight:200;font-size:clamp(2rem,10vw,2.8rem);letter-spacing:.02em;font-variant-numeric:tabular-nums}',
    '#pausa .pz-cuenta em{display:block;margin-top:6px;font-style:normal;font-size:13.5px;color:#e3c07a}',
    '#pausa .pz-foto{width:100%;margin-top:30px}',
    '#pausa .pz-foto img{display:block;width:100%;height:auto;aspect-ratio:820/886;object-fit:cover;border-radius:20px;',
    'border:1px solid rgba(227,192,122,.35);box-shadow:0 20px 60px rgba(0,0,0,.55),0 0 40px rgba(227,192,122,.06)}',
    '#pausa .pz-foto figcaption{margin-top:14px}',
    '#pausa .pz-foto b{display:block;font-family:Georgia,"Times New Roman",serif;font-weight:400;font-style:italic;font-size:19px;color:#e3c07a}',
    '#pausa .pz-foto span{display:block;margin-top:4px;font-size:13px;color:rgba(245,242,234,.6)}',
    '#pausa .pz-vuelos{width:100%;margin-top:30px;display:grid;gap:10px;text-align:left}',
    '#pausa .pz-v{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;border:1px solid rgba(245,242,234,.12);',
    'background:linear-gradient(170deg,rgba(255,255,255,.035),rgba(255,255,255,.008)),#0a0a0b}',
    '#pausa .pz-v.ahora{border-color:rgba(227,192,122,.55);box-shadow:0 0 30px rgba(227,192,122,.07)}',
    '#pausa .pz-v.hecho{opacity:.55}',
    '#pausa .pz-num{flex:none;width:58px;font-size:11px;letter-spacing:.12em;color:#e3c07a}',
    '#pausa .pz-tr{flex:1;min-width:0}',
    '#pausa .pz-tr b{display:block;font-weight:400;font-size:15px}',
    '#pausa .pz-tr span{display:block;margin-top:3px;font-size:12.5px;color:rgba(245,242,234,.6);font-variant-numeric:tabular-nums}',
    '#pausa .pz-ok{flex:none;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:rgba(245,242,234,.45)}',
    '#pausa .pz-v.ahora .pz-ok{color:#e3c07a}',
    '#pausa .pz-nota{margin-top:14px;font-size:11.5px;color:rgba(245,242,234,.45)}',
    '#pausa .pz-llega{margin-top:22px;font-size:13px;line-height:1.6;color:rgba(245,242,234,.62)}',
    '#pausa .pz-vuelta{margin-top:20px;font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:15px;color:#f5f2ea}',
    '#pausa .pz-entrar{margin-top:auto;padding-top:34px}',
    '#pausa .pz-entrar button{appearance:none;background:none;border:none;border-bottom:1px solid rgba(245,242,234,.2);',
    'padding:6px 2px;color:rgba(245,242,234,.45);font:inherit;font-size:11px;letter-spacing:.2em;text-transform:uppercase;cursor:pointer}',
    '#pausa .pz-entrar button:hover{color:#f5f2ea}',
    '@keyframes pzFlota{50%{transform:rotate(45deg) translate(0,-6px)}}',
    '@keyframes pzOnda{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.35)}}',
    '@media (prefers-reduced-motion:reduce){#pausa *{animation:none!important;transition:none!important}}'
  ].join('');

  // un avión de perfil, mirando hacia arriba
  var AVION = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>';

  function montar() {
    if (document.getElementById('pausa')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var raiz = document.createElement('div');
    raiz.id = 'pausa';
    raiz.setAttribute('role', 'dialog');
    raiz.setAttribute('aria-modal', 'true');
    raiz.setAttribute('aria-label', 'App en pausa: Carlos va en el avión');
    document.body.appendChild(raiz);
    var antes = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    function pintar() {
      var ahora = Date.now();
      if (ahora >= t(FIN)) { quitar(); return; }
      var e = estado(ahora), v2 = VUELOS[1];
      var ll = t(v2.llega) - ahora;
      var cuenta = e.fase === 'aterrizado'
        ? '<small>Aterrizó a las ' + hora(v2.llega) + '</small><b>Ya está aquí</b><em>' + LLEGADA.split(' · ')[0] + '</em>'
        : '<small>Aterriza en Orlando en</small><b>' + dura(ll) + '</b><em>a las ' + hora(v2.llega) + ', tu hora</em>';

      var pts = [['Barcelona', 0], ['Lisboa', LIS * 100], ['Orlando', 100]].map(function (p, i) {
        var ok = e.pos >= p[1] / 100 && (i > 0 || e.fase !== 'embarque');
        return '<i class="pz-pt' + (ok ? ' ok' : '') + '" style="left:calc(8px + (100% - 16px) * ' + p[1] / 100 + ')"><span>' + p[0] + '</span></i>';
      }).join('');

      var vuelos = VUELOS.map(function (v, i) {
        var clase = i < e.vuelo ? ' hecho' : (i === e.vuelo ? ' ahora' : '');
        var marca = i < e.vuelo ? 'Hecho'
          : i === e.vuelo ? (e.fase === 'volando' ? 'En el aire' : e.fase === 'escala' ? 'Siguiente' : 'Ahora') : '';
        return '<div class="pz-v' + clase + '"><span class="pz-num">' + v.num + '</span>' +
          '<span class="pz-tr"><b>' + v.de + ' → ' + v.a + '</b><span>Sale ' + hora(v.sale) + ' · llega ' + hora(v.llega) + '</span></span>' +
          '<span class="pz-ok">' + marca + '</span></div>';
      }).join('');

      raiz.innerHTML =
        '<div class="pz">' +
          '<div class="pz-et">✈︎ &nbsp;App en pausa</div>' +
          '<div class="pz-ico">' + AVION + '</div>' +
          '<h1>' + (e.fase === 'aterrizado' ? 'Carlos ya está en Orlando' : 'Carlos vuela hacia ti') + '</h1>' +
          '<p class="pz-fase">' + e.txt + '</p>' +
          '<div class="pz-ruta" aria-hidden="true"><div class="pz-linea"></div>' +
            '<div class="pz-hecho" style="width:calc((100% - 16px) * ' + e.pos + ')"></div>' + pts +
            '<div class="pz-avion" style="left:calc(8px + (100% - 16px) * ' + e.pos + ')">' + AVION + '</div></div>' +
          '<div class="pz-cuenta" aria-live="polite">' + cuenta + '</div>' +
          '<figure class="pz-foto"><img src="' + FOTO.src + '" alt="' + FOTO.alt + '" width="820" height="886">' +
            '<figcaption><b>' + FOTO.pie + '</b><span>' + FOTO.sub + '</span></figcaption></figure>' +
          '<div class="pz-vuelos">' + vuelos + '</div>' +
          '<p class="pz-nota">Horas de Orlando · llegada estimada</p>' +
          '<p class="pz-llega">' + LLEGADA + '</p>' +
          '<p class="pz-vuelta">' + VUELTA + '</p>' +
          '<div class="pz-entrar"><button type="button">Entrar a la app igualmente</button></div>' +
        '</div>';
      raiz.querySelector('.pz-entrar button').addEventListener('click', function () {
        try { sessionStorage.setItem(CLAVE, '1'); } catch (e) {}
        quitar();
      });
    }

    var reloj = setInterval(pintar, 30000);
    function quitar() {
      clearInterval(reloj);
      raiz.remove();
      document.documentElement.style.overflow = antes;
    }
    pintar();
  }

  if (document.body) montar();
  else document.addEventListener('DOMContentLoaded', montar);
})();
