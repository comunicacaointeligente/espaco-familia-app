/* Espaço da Família · aplicativo instalável · service worker
   VERSAO e trocada pelo build_app.py a cada montagem (apaga o cache antigo). */
var VERSAO = '6c8e3f2d92';
var CASCA = 'familia-casca-' + VERSAO;
var IMAGENS = 'familia-imagens-v1';
var TETO_IMAGENS = 400;
var ARQUIVOS_CASCA = ['./', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png'];
var HOSTS_GUARDAR = ['static.wixstatic.com', 'i.ytimg.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CASCA).then(function (c) { return c.addAll(ARQUIVOS_CASCA); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) {
      if (k.indexOf('familia-casca-') === 0 && k !== CASCA) return caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

function aparar(nome, teto) {
  caches.open(nome).then(function (c) {
    c.keys().then(function (ks) {
      for (var i = 0; i < ks.length - teto; i++) c.delete(ks[i]);
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;            // servidor (POST) passa direto, sempre pela rede
  var url = new URL(req.url);

  // A tela: rede primeiro (versao nova chega na hora); sem internet, a ultima guardada.
  if (req.mode === 'navigate' && url.origin === self.location.origin) {
    e.respondWith(fetch(req).then(function (r) {
      var copia = r.clone();
      // So a tela do aplicativo e guardada; jogo e pagina de divulgacao nao (25/12/2026).
      if (r.ok && url.pathname.replace(/index\.html$/, '') === new URL(self.registration.scope).pathname) caches.open(CASCA).then(function (c) { c.put('./', copia); });
      return r;
    }).catch(function () { return caches.match('./'); }));
    return;
  }

  // Arquivos do proprio aplicativo (icones, manifesto): guardado primeiro.
  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then(function (g) { return g || fetch(req); }));
    return;
  }

  // Imagens, capas e fontes: guardado primeiro, renova por tras.
  if (HOSTS_GUARDAR.indexOf(url.hostname) !== -1) {
    e.respondWith(caches.open(IMAGENS).then(function (c) {
      return c.match(req).then(function (g) {
        var rede = fetch(req).then(function (r) {
          if (r && (r.ok || r.type === 'opaque')) { c.put(req, r.clone()); aparar(IMAGENS, TETO_IMAGENS); }
          return r;
        }).catch(function () { return g; });
        return g || rede;
      });
    }));
  }
  // Todo o resto (Hotmart, YouTube, Meta, PDFs): rede, sem guardar.
});
