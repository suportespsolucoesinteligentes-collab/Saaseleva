/**
 * ELEVA DIGITAL - SaaS Multi-Tenant (Versão Subdomínios)
 * Lógica: Identifica a imobiliária pelo que vem antes de .elevadigital.site
 */

window.imoveisPublicosCache = [];
window.tenantData = null; // Armazena os dados da imobiliária atual
const WHATSAPP_CENTRAL = "13997526707";

// 1. IDENTIFICAR SUBDOMÍNIO
const getTenantFromURL = () => {
    const hostname = window.location.hostname;
    const partes = hostname.split('.');

    // Se for localhost ou o domínio principal, retorna null (ou um slug de teste)
    if (hostname === 'localhost' || hostname === '127.0.0.1') return 'presa-forte'; // Para seus testes locais
    
    if (partes.length < 3 || partes[0] === 'www' || partes[0] === 'elevadigital') {
        return null; // Site principal de vendas
    }

    return partes[0]; // Retorna 'imobiliaria-a' de 'imobiliaria-a.elevadigital.site'
};

// 2. INICIALIZAÇÃO
window.addEventListener('DOMContentLoaded', async () => {
    const slug = getTenantFromURL();
    
    if (!slug) {
        // Se cair aqui, é o seu site de vendas. Você pode redirecionar ou mostrar outra coisa.
        console.log("Página principal da Eleva Digital");
        return;
    }

    await carregarDadosImobiliaria(slug);
});

// 3. BUSCAR DADOS DA IMOBILIÁRIA (BRANDING)
async function carregarDadosImobiliaria(slug) {
    try {
        const { data, error } = await _supabase
            .from('imobiliarias')
            .select('*')
            .eq('slug', slug)
            .single();

        if (error || !data) throw new Error("Imobiliária não encontrada");

        window.tenantData = data;
        
        // Aplicar Branding (Cor e Título)
        document.title = `${data.nome_fantasia} | Eleva Digital`;
        document.documentElement.style.setProperty('--blue-600', data.cor_principal);
        
        carregarCatalogo();
    } catch (e) {
        document.body.innerHTML = `<div class="h-screen flex items-center justify-center font-bold text-gray-500">Imobiliária não encontrada ou inativa.</div>`;
    }
}

// 4. CARREGAR CATÁLOGO FILTRADO POR IMOBILIÁRIA
async function carregarCatalogo() {
    const container = document.getElementById('lista-imoveis');
    try {
        const { data, error } = await _supabase
            .from('imoveis')
            .select('*')
            .eq('ativo', true) 
            .eq('imobiliaria_id', window.tenantData.id) // FILTRO CRUCIAL
            .order('created_at', { ascending: false });

        if (error) throw error;

        window.imoveisPublicosCache = data || [];
        renderizarVitrine(window.imoveisPublicosCache);
    } catch (e) {
        console.error("Erro na vitrine:", e);
        if (container) container.innerHTML = '<p class="col-span-full text-center py-20 text-red-500 font-bold">Erro ao carregar imóveis.</p>';
    }
}

// 5. RENDERIZAR VITRINE
window.renderizarVitrine = function(lista) {
    const container = document.getElementById('lista-imoveis');
    if (!container) return;

    if (lista.length === 0) {
        container.innerHTML = '<p class="col-span-full text-center py-20 text-gray-500 font-bold">Nenhum imóvel disponível no momento.</p>';
        return;
    }

    container.innerHTML = lista.map(imovel => {
        let fotos = [];
        try { fotos = JSON.parse(imovel.foto); } catch(e) { fotos = [imovel.foto]; }
        const fotoPrincipal = fotos[0] || 'https://via.placeholder.com/400x300';
        const precoFormatado = typeof formatCurrency === 'function' ? formatCurrency(imovel.preco) : 'R$ ' + imovel.preco;
        const refCode = String(imovel.id).substring(0, 6).toUpperCase();

        return `
            <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group cursor-pointer" onclick="abrirDetalhesVitrine('${imovel.id}')">
                <div class="relative h-64 overflow-hidden">
                    <img src="${fotoPrincipal}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                    <div class="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">REF: ${refCode}</div>
                    <div class="absolute bottom-4 left-4 bg-blue-600 text-white px-4 py-1 rounded-full text-xs font-bold shadow-lg">${imovel.tipo}</div>
                </div>
                <div class="p-6">
                    <h3 class="font-black text-gray-800 text-xl mb-1 line-clamp-1">${imovel.titulo}</h3>
                    <p class="text-gray-500 text-sm mb-4 flex items-center gap-1"><i data-lucide="map-pin" class="w-3 h-3"></i> ${imovel.bairro}, ${imovel.cidade}</p>
                    <div class="flex items-center justify-between mb-4 bg-gray-50 p-3 rounded-2xl">
                        <div class="text-center"><span class="block text-[10px] text-gray-400 font-bold uppercase">Quartos</span><span class="font-bold text-gray-700">${imovel.quartos}</span></div>
                        <div class="text-center border-x border-gray-200 px-4"><span class="block text-[10px] text-gray-400 font-bold uppercase">Vagas</span><span class="font-bold text-gray-700">${imovel.vagas}</span></div>
                        <div class="text-center"><span class="block text-[10px] text-gray-400 font-bold uppercase">Área</span><span class="font-bold text-gray-700">${imovel.area_total}m²</span></div>
                    </div>
                    <div class="flex items-center justify-between">
                        <span class="text-2xl font-black text-blue-600">${precoFormatado}</span>
                        <div class="bg-blue-50 text-blue-600 p-2 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors"><i data-lucide="arrow-up-right" class="w-5 h-5"></i></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    if(typeof lucide !== 'undefined') lucide.createIcons();
}

// 6. FILTRAR
window.filtrarImoveis = function() {
    const busca = document.getElementById('busca-topo')?.value.toLowerCase() || "";
    const tipo = document.getElementById('filtro-tipo')?.value || "";

    const filtrados = window.imoveisPublicosCache.filter(imovel => {
        const matchBusca = imovel.titulo.toLowerCase().includes(busca) || imovel.bairro.toLowerCase().includes(busca);
        const matchTipo = tipo === "" || imovel.tipo === tipo;
        return matchBusca && matchTipo;
    });

    renderizarVitrine(filtrados);
}

// 7. ABRIR DETALHES COM GALERIA
window.abrirDetalhesVitrine = function(id) {
    const imovel = window.imoveisPublicosCache.find(i => String(i.id) === String(id));
    if (!imovel) return;

    let fotos = [];
    try { fotos = JSON.parse(imovel.foto); } catch(e) { fotos = [imovel.foto]; }
    const precoFormatado = typeof formatCurrency === 'function' ? formatCurrency(imovel.preco) : 'R$ ' + imovel.preco;
    const refCode = String(imovel.id).substring(0, 6).toUpperCase();
    const fotosString = JSON.stringify(fotos).replace(/"/g, '&quot;');

    // WHATSAPP DO CORRETOR OU DA IMOBILIÁRIA
    const numeroWhats = imovel.corretor_whatsapp || window.tenantData.whatsapp_central || WHATSAPP_CENTRAL;
    const nomeCorretor = imovel.corretor_nome || window.tenantData.nome_fantasia;
    const linkWhats = `https://wa.me/55${numeroWhats.replace(/\D/g, '')}?text=Olá! Vi o imóvel ${imovel.titulo} (REF: ${refCode}) no site.`;

    // VÍDEO
    let areaVideo = '';
    if (imovel.video_url) {
        let embedUrl = imovel.video_url;
        if (embedUrl.includes('instagram.com')) {
            embedUrl = embedUrl.split('?')[0];
            if (!embedUrl.endsWith('/')) embedUrl += '/';
            embedUrl += 'embed';
        } else {
            embedUrl = embedUrl.replace('watch?v=', 'embed/');
        }
        
        areaVideo = `
            <div class="mt-8">
                <h3 class="font-bold text-gray-800 mb-4 flex items-center gap-2"><i data-lucide="play-circle" class="text-red-500"></i> Tour Virtual em Vídeo</h3>
                <div class="relative w-full pb-[177.78%] md:pb-[56.25%] h-0 rounded-2xl overflow-hidden bg-black">
                    <iframe class="absolute top-0 left-0 w-full h-full" src="${embedUrl}" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>`;
    }

    const modalHtml = `
        <div id="modal-imovel-vitrine" class="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
            <div class="bg-white w-full max-w-4xl max-h-[95vh] rounded-3xl overflow-y-auto relative">
                <button onclick="document.getElementById('modal-imovel-vitrine').remove()" class="absolute top-4 right-4 z-10 bg-white/90 p-2 rounded-full hover:bg-red-500 hover:text-white transition-all"><i data-lucide="x"></i></button>
                <div class="grid grid-cols-1 md:grid-cols-2">
                    <div class="h-80 md:h-full bg-gray-100 cursor-zoom-in" onclick="abrirGaleria('${fotosString}', 0)">
                        <img src="${fotos[0]}" class="w-full h-full object-cover">
                    </div>
                    <div class="p-8">
                        <span class="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-[10px] font-black uppercase">REF: ${refCode}</span>
                        <h2 class="text-3xl font-black text-gray-900 my-2">${imovel.titulo}</h2>
                        <div class="text-4xl font-black text-blue-600 mb-8">${precoFormatado}</div>
                        <a href="${linkWhats}" target="_blank" class="w-full bg-green-600 text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-xl hover:bg-green-700 transition-all">
                            <i data-lucide="message-circle"></i> Chamar no WhatsApp
                        </a>
                    </div>
                </div>
                <div class="p-8 border-t border-gray-100">
                    <h3 class="font-black text-gray-800 text-xl mb-4">Sobre o Imóvel</h3>
                    <p class="text-gray-600 whitespace-pre-wrap">${imovel.descricao}</p>
                    ${areaVideo}
                    <div class="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
                        ${fotos.map((f, i) => `<img src="${f}" class="w-full h-40 object-cover rounded-2xl cursor-zoom-in" onclick="abrirGaleria('${fotosString}', ${i})">`).join('')}
                    </div>
                </div>
            </div>
        </div>`;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    if(typeof lucide !== 'undefined') lucide.createIcons();
}

// 8. GALERIA FULLSCREEN
window.abrirGaleria = function(fotosRaw, indexInicial) {
    const fotos = JSON.parse(fotosRaw.replace(/&quot;/g, '"'));
    const galeriaHtml = `
        <div id="galeria-fullscreen" class="fixed inset-0 z-[300] bg-black flex flex-col items-center justify-center animate-in fade-in">
            <button onclick="document.getElementById('galeria-fullscreen').remove()" class="absolute top-6 right-6 text-white p-2 z-[310]"><i data-lucide="x" class="w-8 h-8"></i></button>
            <div id="scroll-galeria" class="w-full h-full flex overflow-x-auto snap-x snap-mandatory hide-scroll scroll-smooth">
                ${fotos.map((f, i) => `<div id="foto-galeria-${i}" class="min-w-full h-full flex items-center justify-center snap-center p-4"><img src="${f}" class="max-w-full max-h-full object-contain shadow-2xl"></div>`).join('')}
            </div>
        </div>`;
    document.body.insertAdjacentHTML('beforeend', galeriaHtml);
    if(typeof lucide !== 'undefined') lucide.createIcons();
    setTimeout(() => {
        const el = document.getElementById(`foto-galeria-${indexInicial}`);
        if(el) el.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'center' });
    }, 50);
};
