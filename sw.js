const CACHE_NAME = 'eleva-digital-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/login.html',
  '/painel.html',
  '/css/style.css',
  '/css/painel.css',
  '/css/login.css',
  '/js/config.js',
  '/js/supabaseClient.js',
  '/js/utils.js',
  '/js/auth.js',
  '/js/app.js',
  '/js/dashboard.js',
  '/js/imoveis.js',
  '/js/leads.js',
  '/js/upload.js',
  '/js/equipe.js',
  '/js/pdf.js',
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/lucide@latest',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'
];

// Instalação do Service Worker e Cache de Ativos Estáticos
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Eleva Digital: Armazenando arquivos no cache.');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// Ativação e limpeza de caches antigos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Eleva Digital: Removendo cache antigo.');
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Estratégia: Network First (Tenta internet, se falhar, usa o cache)
// Ideal para imobiliárias onde o preço e disponibilidade mudam rápido
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request).catch(() => {
      return caches.match(event.request);
    })
  );
});
