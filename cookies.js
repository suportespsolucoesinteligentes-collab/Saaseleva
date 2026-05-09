/**
 * Lógica de Consentimento de Cookies - Eleva Digital
 */

window.addEventListener('DOMContentLoaded', () => {
    // 1. Verifica se o usuário já aceitou anteriormente
    const consentimento = localStorage.getItem('eleva_cookies_consent');
    
    if (!consentimento) {
        renderizarBannerCookies();
    }
});

function renderizarBannerCookies() {
    const bannerHtml = `
        <div id="cookie-banner" class="p-6 md:p-8">
            <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                <div class="flex-1">
                    <h4 class="font-black text-gray-900 text-lg mb-1">Privacidade e Cookies 🍪</h4>
                    <p class="text-sm text-gray-500 leading-relaxed">
                        Usamos cookies para melhorar sua experiência e analisar o tráfego. Ao continuar navegando, você concorda com nossa 
                        <a href="privacidade.html" class="text-blue-600 font-bold hover:underline">Política de Privacidade</a>.
                    </p>
                </div>
                <div class="flex gap-4 w-full md:w-auto">
                    <button onclick="aceitarCookies()" class="flex-1 md:flex-none bg-blue-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all">
                        Aceitar e Continuar
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', bannerHtml);

    // Pequeno delay para a animação de subida funcionar
    setTimeout(() => {
        document.getElementById('cookie-banner').classList.add('show');
    }, 500);
}

function aceitarCookies() {
    // Salva no navegador que o usuário aceitou
    localStorage.setItem('eleva_cookies_consent', 'true');
    
    const banner = document.getElementById('cookie-banner');
    banner.classList.remove('show');
    
    // Remove do HTML após a animação de saída
    setTimeout(() => {
        banner.remove();
    }, 500);
}
