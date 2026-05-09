if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('PWA Eleva Digital registrado com sucesso:', registration.scope);
            })
            .catch((error) => {
                console.log('Falha ao registrar PWA:', error);
            });
    });
}

// Lógica para capturar o evento de instalação e mostrar um botão personalizado (opcional)
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    console.log('O App da Eleva Digital está pronto para ser instalado.');
});
