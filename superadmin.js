/**
 * Eleva Control - Lógica do Super Administrador
 * Gerenciamento de Tenants (Imobiliárias)
 */

// Inicialização ao carregar a página
document.addEventListener('DOMContentLoaded', async () => {
    // 1. Verificar se o desenvolvedor está logado
    const { data: { session }, error: sessionError } = await _supabase.auth.getSession();
    
    if (sessionError || !session) {
        console.warn("Acesso não autorizado. Redirecionando...");
        window.location.href = 'super-login.html';
        return;
    }

    // 2. Carregar lista de clientes
    carregarImobiliarias();
});

// FUNÇÃO PARA SAIR DO SISTEMA (VINCULADA AO BOTÃO NO HTML)
window.logout = async function() {
    try {
        const { error } = await _supabase.auth.signOut();
        if (error) throw error;
        window.location.href = 'super-login.html';
    } catch (err) {
        alert("Erro ao sair: " + err.message);
    }
};

// CADASTRAR NOVA IMOBILIÁRIA
window.cadastrarImobiliaria = async function(e) {
    e.preventDefault();
    
    const btn = document.getElementById('btn-ten-save');
    const originalText = btn.innerText;
    
    btn.disabled = true;
    btn.innerText = "ATIVANDO...";

    const dados = {
        nome_fantasia: document.getElementById('ten-nome').value,
        slug: document.getElementById('ten-slug').value.toLowerCase().trim().replace(/\s+/g, '-'),
        email_dono: document.getElementById('ten-email-dono').value,
        whatsapp_central: document.getElementById('ten-whats').value,
        cor_principal: document.getElementById('ten-cor').value,
        ativa: true
    };

    try {
        const { error } = await _supabase
            .from('imobiliarias')
            .insert([dados]);

        if (error) throw error;

        alert("Imobiliária ativada com sucesso!");
        document.getElementById('form-tenant').reset();
        carregarImobiliarias();

    } catch (err) {
        console.error("Erro no cadastro:", err);
        alert("Erro ao cadastrar: " + err.message);
    } finally {
        btn.disabled = false;
        btn.innerText = originalText;
    }
};

// CARREGAR LISTA DE CLIENTES ATIVOS
async function carregarImobiliarias() {
    const container = document.getElementById('lista-tenants');
    
    try {
        const { data, error } = await _supabase
            .from('imobiliarias')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        if (!data || data.length === 0) {
            container.innerHTML = '<p class="text-gray-500 italic p-4 text-center">Nenhum cliente cadastrado.</p>';
            return;
        }

        container.innerHTML = data.map(item => `
            <div class="flex items-center justify-between p-5 bg-gray-900 rounded-3xl border border-gray-700 shadow-sm hover:border-blue-500/50 transition-all">
                <div class="flex items-center gap-4">
                    <div class="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-white" style="background: ${item.cor_principal}">
                        ${item.nome_fantasia.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h4 class="font-bold text-white leading-tight">${item.nome_fantasia}</h4>
                        <p class="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">
                            ${item.slug}.elevadigital.site
                        </p>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="excluirImobiliaria('${item.id}')" class="p-2 text-gray-500 hover:text-red-500 transition-colors">
                        <i data-lucide="trash-2" class="w-5 h-5"></i>
                    </button>
                </div>
            </div>
        `).join('');

        // Recarregar ícones do Lucide
        if (typeof lucide !== 'undefined') lucide.createIcons();

    } catch (err) {
        container.innerHTML = `<p class="text-red-500 p-4">Erro técnico: ${err.message}</p>`;
    }
}

// EXCLUIR IMOBILIÁRIA
window.excluirImobiliaria = async function(id) {
    if (confirm("Deseja realmente remover este cliente? Todos os imóveis e dados vinculados poderão ser afetados.")) {
        try {
            const { error } = await _supabase.from('imobiliarias').delete().eq('id', id);
            if (error) throw error;
            carregarImobiliarias();
        } catch (err) {
            alert("Erro ao excluir: " + err.message);
        }
    }
};
