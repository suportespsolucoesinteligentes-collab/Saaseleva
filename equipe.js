/**
 * Eleva Digital - Gestão de Equipe e Permissões
 * Versão: 2.0 Multi-Tenant (Isolamento de Colaboradores)
 */

// 1. CARREGAR EQUIPE (COM FILTRO DE IMOBILIÁRIA)
window.carregarEquipeAdmin = async function() {
    try {
        const slug = getTenantFromURL();
        if (!slug) return;

        // A. Buscamos o ID da imobiliária pelo subdomínio
        const { data: imob } = await _supabase
            .from('imobiliarias')
            .select('id')
            .eq('slug', slug)
            .single();

        if (!imob) throw new Error("Imobiliária não identificada.");

        // B. Buscamos apenas os membros desta imobiliária
        const { data, error } = await _supabase
            .from('equipe')
            .select('*')
            .eq('imobiliaria_id', imob.id) // CADEADO DE SEGURANÇA
            .order('created_at', { ascending: false });

        if (error) throw error;

        window.equipeCache = data || [];
        renderizarListasEquipe();

    } catch (err) {
        console.error("Erro ao carregar equipe:", err);
        if(typeof mostrarToast === 'function') mostrarToast("Erro ao carregar lista de colaboradores.", "erro");
    }
}

// 2. RENDERIZAR LISTAS (PENDENTES E ATIVOS)
window.renderizarListasEquipe = function() {
    const pendentes = window.equipeCache.filter(c => !c.aprovado);
    const ativos = window.equipeCache.filter(c => c.aprovado);
    
    // Renderiza Pendentes
    const containerPendentes = document.getElementById('equipe-pendentes-container');
    if (containerPendentes) {
        containerPendentes.innerHTML = pendentes.map(p => `
            <div class="p-4 flex flex-col md:flex-row justify-between items-center bg-orange-50 border border-orange-100 rounded-2xl mb-3 gap-4">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-orange-200 text-orange-700 rounded-full flex items-center justify-center font-black">
                        ${p.nome.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <b class="text-gray-800">${p.nome}</b>
                        <p class="text-[10px] text-gray-500 font-bold uppercase tracking-widest">${p.email}</p>
                    </div>
                </div>
                <button onclick="aprovarCorretor('${p.id}')" class="w-full md:w-auto bg-green-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-green-700 transition-all shadow-sm">
                    Aprovar Acesso
                </button>
            </div>`).join('') || '<p class="p-8 text-center text-gray-400 italic text-sm">Nenhuma solicitação pendente.</p>';
    }

    // Renderiza Ativos
    const containerAtivos = document.getElementById('equipe-ativos-container');
    if (containerAtivos) {
        containerAtivos.innerHTML = ativos.map(a => `
            <div class="p-4 flex justify-between items-center bg-white border border-gray-100 rounded-2xl mb-3 hover:shadow-sm transition-all">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-black">
                        ${a.nome.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <b class="text-gray-800">${a.nome}</b>
                        <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                            ${a.role === 'admin' ? '⭐ Administrador' : 'Corretor'} • ${a.whatsapp || 'Sem Whats'}
                        </p>
                    </div>
                </div>
                <button onclick="revogarCorretor('${a.id}')" class="p-2 text-gray-300 hover:text-red-500 transition-colors" title="Suspender Acesso">
                    <i data-lucide="user-minus" class="w-5 h-5"></i>
                </button>
            </div>`).join('') || '<p class="p-8 text-center text-gray-400 italic text-sm">Nenhum corretor ativo no momento.</p>';
    }
    
    if(typeof lucide !== 'undefined') lucide.createIcons();
}

// 3. APROVAR CORRETOR
window.aprovarCorretor = async function(id) { 
    try {
        const { error } = await _supabase.from('equipe').update({ aprovado: true }).eq('id', id); 
        if (error) throw error;
        
        if(typeof mostrarToast === 'function') mostrarToast("Corretor aprovado com sucesso!", "sucesso");
        carregarEquipeAdmin(); 
    } catch (e) {
        alert("Erro ao aprovar.");
    }
}

// 4. SUSPENDER CORRETOR
window.revogarCorretor = async function(id) { 
    if(confirm("Deseja realmente suspender o acesso deste corretor? Ele não conseguirá mais logar no painel.")) { 
        try {
            const { error } = await _supabase.from('equipe').update({ aprovado: false }).eq('id', id); 
            if (error) throw error;
            
            if(typeof mostrarToast === 'function') mostrarToast("Acesso suspenso.", "sucesso");
            carregarEquipeAdmin(); 
        } catch (e) {
            alert("Erro ao suspender.");
        }
    } 
}
