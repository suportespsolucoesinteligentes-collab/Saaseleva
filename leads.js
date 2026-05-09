/**
 * Eleva Digital - CRM Kanban de Leads
 * Versão: 2.0 Multi-Tenant (Privacidade de Dados)
 */

// 1. CARREGAR LEADS DO FUNIL (COM FILTRO POR IMOBILIÁRIA)
window.carregarLeadsCRM = async function() {
    try {
        const slug = getTenantFromURL();
        if (!slug) return;

        // A. Buscamos a imobiliária atual
        const { data: imob } = await _supabase
            .from('imobiliarias')
            .select('id')
            .eq('slug', slug)
            .single();

        if (!imob) throw new Error("Imobiliária não identificada.");

        // B. Buscamos os leads vinculados a esta imobiliária
        const { data, error } = await _supabase
            .from('leads')
            .select('*')
            .eq('imobiliaria_id', imob.id) // O CADEADO DE SEGURANÇA
            .order('created_at', { ascending: false });

        if (error) throw error;
        
        window.leadsCache = data || [];
        renderizarKanban();

    } catch (e) { 
        console.error("Erro ao carregar leads no CRM:", e); 
        if(typeof mostrarToast === 'function') mostrarToast("Erro ao carregar funil de vendas.", "erro");
    }
}

// 2. RENDERIZAR O QUADRO KANBAN
window.renderizarKanban = function() {
    const colunas = { novo: 'col-novo', visita: 'col-visita', proposta: 'col-proposta', fechado: 'col-fechado' };
    const contadores = { novo: 'count-novo', visita: 'count-visita', proposta: 'count-proposta', fechado: 'count-fechado' };
    
    // Limpa as colunas antes de renderizar
    Object.values(colunas).forEach(id => {
        const el = document.getElementById(id);
        if(el) el.innerHTML = '';
    });
    
    window.leadsCache.forEach(lead => {
        const colId = colunas[lead.status];
        const containerColuna = document.getElementById(colId);
        if(!containerColuna) return;

        const card = document.createElement('div');
        card.className = "card-lead bg-white p-4 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer relative group mb-3";
        
        card.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <p class="font-black text-gray-800 leading-tight">${lead.nome_cliente}</p>
                <div class="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                     <button onclick="proximaFase('${lead.id}', '${lead.status}')" title="Avançar" class="p-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition-all">
                        <i data-lucide="chevron-right" class="w-4 h-4"></i>
                     </button>
                </div>
            </div>
            <p class="text-xs text-gray-500 mb-3 flex items-center gap-1 font-bold">
                <i data-lucide="phone" class="w-3.5 h-3.5 text-green-500"></i> ${lead.telefone}
            </p>
            
            ${lead.observacoes ? `
                <div class="mb-3 p-3 bg-blue-50/50 border border-blue-100 rounded-xl text-[11px] text-blue-800 italic flex gap-2 items-start">
                    <i data-lucide="message-square" class="w-3.5 h-3.5 mt-0.5 text-blue-400 shrink-0"></i> 
                    <span>${lead.observacoes}</span>
                </div>` : ''}
            
            <div class="flex items-center justify-between border-t border-gray-50 pt-3 mt-1">
                 <span class="text-[9px] text-gray-400 font-black uppercase tracking-wider italic">
                    Entrou em: ${new Date(lead.created_at).toLocaleDateString('pt-BR')}
                 </span>
                 <button onclick="excluirLead('${lead.id}')" class="text-gray-300 hover:text-red-500 transition-colors">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                 </button>
            </div>
        `;
        containerColuna.appendChild(card);
    });

    // Atualiza os contadores das colunas
    Object.keys(colunas).forEach(status => {
        const contador = document.getElementById(contadores[status]);
        if(contador) contador.innerText = window.leadsCache.filter(l => l.status === status).length;
    });
    
    if(typeof lucide !== 'undefined') lucide.createIcons();
}

// 3. MOVER LEAD PARA PRÓXIMA FASE
window.proximaFase = async function(id, statusAtual) {
    const fases = ['novo', 'visita', 'proposta', 'fechado'];
    const index = fases.indexOf(statusAtual);
    if(index === -1 || index === fases.length - 1) return;
    
    const novoStatus = fases[index + 1];
    try {
        const { error } = await _supabase.from('leads').update({ status: novoStatus }).eq('id', id);
        if(error) throw error;
        
        if(typeof mostrarToast === 'function') mostrarToast("Status do cliente atualizado!", "sucesso");
        carregarLeadsCRM();
    } catch(e) { 
        if(typeof mostrarToast === 'function') mostrarToast("Erro ao mover cliente.", "erro"); 
    }
}

// 4. EXCLUIR LEAD
window.excluirLead = async function(id) {
    if(!confirm("Tem certeza que deseja remover este cliente do seu CRM permanentemente?")) return;
    try {
        const { error } = await _supabase.from('leads').delete().eq('id', id);
        if(error) throw error;
        
        if(typeof mostrarToast === 'function') mostrarToast("Lead removido com sucesso.", "sucesso");
        carregarLeadsCRM();
    } catch(e) { 
        if(typeof mostrarToast === 'function') mostrarToast("Erro ao excluir lead.", "erro"); 
    }
}

// 5. MODAL DE NOVO LEAD (COM FILTRO DE IMÓVEIS DA MESMA IMOBILIÁRIA)
window.abrirModalNovoLead = function() {
    const selectImovel = document.getElementById('lead-imovel');
    if(selectImovel && window.adminImoveisCache) {
        selectImovel.innerHTML = '<option value="">Imóvel de Interesse (Opcional)</option>';
        window.adminImoveisCache.forEach(i => {
            const ref = String(i.id).substring(0,6).toUpperCase();
            selectImovel.innerHTML += `<option value="${i.id}">${ref} - ${i.titulo}</option>`;
        });
    }
    
    const modal = document.getElementById('modal-novo-lead');
    if(modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

window.fecharModalNovoLead = function() {
    const modal = document.getElementById('modal-novo-lead');
    if(modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

// 6. SALVAR NOVO LEAD (CARIMBANDO A IMOBILIÁRIA)
window.salvarLead = async function(event) {
    event.preventDefault();
    const btn = document.getElementById('btn-salvar-lead');
    btn.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> Lançando...'; 
    btn.disabled = true;

    try {
        const slug = getTenantFromURL();
        const { data: imob } = await _supabase.from('imobiliarias').select('id').eq('slug', slug).single();

        const novoLead = {
            nome_cliente: document.getElementById('lead-nome').value,
            telefone: document.getElementById('lead-telefone').value,
            imovel_id: document.getElementById('lead-imovel').value || null,
            observacoes: document.getElementById('lead-obs').value,
            status: 'novo',
            corretor_id: window.currentUser ? window.currentUser.id : null,
            imobiliaria_id: imob.id // CARIMBO DA IMOBILIÁRIA NO LEAD
        };

        const { error } = await _supabase.from('leads').insert([novoLead]);
        if (error) throw error;
        
        if(typeof mostrarToast === 'function') mostrarToast("Novo cliente lançado no funil!", "sucesso");
        fecharModalNovoLead();
        
        // Limpa Campos
        document.getElementById('lead-nome').value = '';
        document.getElementById('lead-telefone').value = '';
        document.getElementById('lead-obs').value = '';
        if(document.getElementById('lead-imovel')) document.getElementById('lead-imovel').value = '';
        
        carregarLeadsCRM();

    } catch(e) { 
        console.error("Erro ao salvar lead:", e);
        alert("Erro ao salvar lead: " + (e.message || "Tente novamente."));
    } finally { 
        btn.innerHTML = 'Lançar no Funil'; 
        btn.disabled = false; 
    }
}
