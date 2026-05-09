/**
 * Eleva Digital - Gestão de Imóveis (Painel Admin)
 * Versão: 2.0 Multi-Tenant (Isolamento por Imobiliária)
 */

// 1. FUNÇÃO PARA CARREGAR A LISTA (COM FILTRO DE SEGURANÇA)
window.carregarListaAdmin = async function() {
    try {
        // A. Identificamos a imobiliária pelo subdomínio (Usando a função do auth.js/app.js)
        const slug = getTenantFromURL();
        if (!slug) return console.error("Acesso negado: Subdomínio não identificado.");

        // B. Buscamos o ID da imobiliária
        const { data: imob } = await _supabase
            .from('imobiliarias')
            .select('id')
            .eq('slug', slug)
            .single();

        if (!imob) throw new Error("Imobiliária não encontrada.");

        // C. Buscamos imóveis filtrando APENAS pela imobiliária logada
        const { data, error } = await _supabase
            .from('imoveis')
            .select('*')
            .eq('imobiliaria_id', imob.id) // O CADEADO DE SEGURANÇA
            .order('created_at', { ascending: false });

        if (error) throw error;

        window.adminImoveisCache = data || [];
        renderizarListaAdmin();
        
        if(typeof renderizarCofreGeral === 'function') renderizarCofreGeral();
        if(typeof atualizarDashboard === 'function') atualizarDashboard(window.adminImoveisCache); 

    } catch(e) { 
        console.error("Erro ao carregar lista admin:", e); 
        mostrarToast("Erro ao carregar seus imóveis.", "error");
    }
}

// 2. RENDERIZAÇÃO DA LISTA NO PAINEL
window.renderizarListaAdmin = function() {
    const container = document.getElementById('admin-lista-container');
    if(!container || document.getElementById('aba-lista').classList.contains('hidden')) return;

    let busca = document.getElementById('admin-busca')?.value.toLowerCase() || '';
    const filtrados = window.adminImoveisCache.filter(i => 
        i.titulo.toLowerCase().includes(busca) || 
        String(i.id).substring(0,6).toLowerCase().includes(busca)
    );

    if (filtrados.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12">
                <p class="text-gray-400 font-medium italic">Nenhum imóvel encontrado.</p>
            </div>`;
        return;
    }

    container.innerHTML = filtrados.map(i => {
        let foto = 'https://via.placeholder.com/150?text=Sem+Foto';
        try { 
            const fotos = JSON.parse(i.foto);
            foto = Array.isArray(fotos) ? fotos[0] : i.foto; 
        } catch(e) { foto = i.foto; }
        
        const ref = String(i.id).substring(0,6).toUpperCase();
        
        return `
        <div class="p-4 flex flex-col md:flex-row items-center justify-between border-b border-gray-50 gap-4 transition-all ${i.ativo?'':'opacity-50 grayscale bg-gray-50/50'}">
            <div class="flex items-center gap-4 flex-1 w-full">
                <img src="${foto}" class="w-16 h-16 rounded-2xl object-cover shadow-sm border border-white">
                <div>
                    <p class="font-black text-gray-800 leading-tight">${i.titulo}</p>
                    <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        REF: ${ref} • <span class="text-blue-500">${i.corretor_nome || 'Central'}</span>
                    </p>
                </div>
            </div>
            <div class="flex gap-2 w-full md:w-auto">
                <button title="Gerar Post" onclick="gerarPostInstagram('${i.id}')" class="flex-1 md:flex-none p-3 bg-purple-50 text-purple-600 rounded-xl border border-purple-100 hover:bg-purple-600 hover:text-white transition-all">
                    <i data-lucide="camera" class="w-5 h-5 mx-auto"></i>
                </button>
                
                <button title="${i.ativo?'Pausar':'Ativar'}" onclick="alternarStatus('${i.id}', ${i.ativo})" class="flex-1 md:flex-none p-3 border border-gray-200 rounded-xl hover:bg-gray-100 transition-all">
                    <i data-lucide="${i.ativo?'pause':'play'}" class="w-5 h-5 mx-auto text-gray-600"></i>
                </button>
                
                <button title="Ficha PDF" onclick="abrirModalPDF('${i.id}')" class="flex-1 md:flex-none p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100 hover:bg-blue-600 hover:text-white transition-all">
                    <i data-lucide="file-text" class="w-5 h-5 mx-auto"></i>
                </button>
                
                <button title="Excluir" onclick="deletarImovel('${i.id}')" class="flex-1 md:flex-none p-3 text-red-500 bg-red-50 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-red-100">
                    <i data-lucide="trash-2" class="w-5 h-5 mx-auto"></i>
                </button>
            </div>
        </div>`;
    }).join('');
    if(typeof lucide !== 'undefined') lucide.createIcons();
}

// 3. ALTERNAR STATUS (COM VALIDAÇÃO DE ID)
window.alternarStatus = async function(id, statusAtual) { 
    try {
        const { error } = await _supabase
            .from('imoveis')
            .update({ ativo: !statusAtual })
            .eq('id', id); 
        
        if (error) throw error;
        carregarListaAdmin(); 
    } catch (e) {
        alert("Erro ao alterar status.");
    }
}

// 4. DELETAR IMÓVEL
window.deletarImovel = async function(id) { 
    if(confirm("Deseja apagar permanentemente este imóvel? Esta ação não pode ser desfeita.")) { 
        try {
            const { error } = await _supabase
                .from('imoveis')
                .delete()
                .eq('id', id); 

            if (error) throw error;
            carregarListaAdmin(); 
            mostrarToast("Imóvel removido com sucesso!");
        } catch (e) {
            alert("Erro ao deletar imóvel.");
        }
    } 
}

// 5. GERADOR DE POST (MARCA D'ÁGUA DINÂMICA)
window.gerarPostInstagram = function(id) {
    const i = window.adminImoveisCache.find(x => x.id === id);
    if(!i) return;

    mostrarToast("Preparando arte...");
    
    const canvas = document.createElement('canvas'); 
    canvas.width = 1080; 
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    
    let fotoUrl = ''; 
    try { 
        const fotos = JSON.parse(i.foto);
        fotoUrl = Array.isArray(fotos) ? fotos[0] : i.foto; 
    } catch(e){ fotoUrl = i.foto; }

    const img = new Image(); 
    img.crossOrigin = "Anonymous"; 
    img.src = fotoUrl;

    img.onload = () => {
        // Fundo (A foto do imóvel)
        ctx.drawImage(img, 0, 0, 1080, 1080);
        
        // Marca d'água inclinada
        ctx.save();
        ctx.translate(540, 540); 
        ctx.rotate(-45 * Math.PI / 180);
        ctx.globalAlpha = 0.20; 
        ctx.fillStyle = "#fff"; 
        ctx.font = "bold 120px Arial"; 
        ctx.textAlign = "center";
        // Usa o nome da imobiliária logada se disponível, ou o padrão
        const nomeMarca = window.tenantData?.nome_fantasia || "ELEVA DIGITAL";
        ctx.fillText(nomeMarca, 0, 0);
        ctx.restore();

        // Rodapé escuro
        ctx.fillStyle = "rgba(0,0,0,0.85)"; 
        ctx.fillRect(0, 850, 1080, 230);

        // Preço e Informações
        ctx.fillStyle = "#fff"; 
        ctx.font = "bold 90px Arial";
        const preco = typeof formatCurrency === 'function' ? formatCurrency(i.preco) : `R$ ${i.preco}`;
        ctx.fillText(preco, 60, 960);
        
        ctx.font = "45px Arial"; 
        ctx.fillStyle = "#cbd5e1"; // Cor um pouco mais suave
        ctx.fillText(`${i.tipo} • ${i.bairro}, ${i.cidade}`, 60, 1030);

        // Download
        const link = document.createElement('a'); 
        link.download = `ElevaPost_${refCode(i.id)}.png`; 
        link.href = canvas.toDataURL(); 
        link.click();
        
        mostrarToast("Arte pronta!");
    };
}

// Auxiliar para gerar REF curta
function refCode(id) {
    return String(id).substring(0,6).toUpperCase();
}
