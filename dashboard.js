window.adminImoveisCache = [];
window.leadsCache = [];
window.equipeCache = [];
window.imovelSelecionadoParaPDF = null;

document.addEventListener('usuarioCarregado', (e) => {
    const { user, perfil } = e.detail;
    
    // CORREÇÃO: Força o e-mail a aparecer no menu lateral
    const elEmail = document.getElementById('user-email-display');
    if(elEmail && user) elEmail.innerText = user.email;
    
    const badge = document.getElementById('badge-role');
    const btnEquipe = document.getElementById('btn-aba-equipe');
    const boxCorretor = document.getElementById('box-corretor-manual');
    
    if (!perfil || perfil.role === 'admin') {
        if(badge) {
            badge.innerText = 'ADMINISTRADOR'; 
            badge.className = 'bg-purple-600 text-white text-[10px] px-2 py-0.5 rounded font-black tracking-widest uppercase mb-2';
        }
        if(btnEquipe) {
            btnEquipe.classList.remove('hidden'); 
            btnEquipe.classList.add('flex');
        }
        if(boxCorretor) boxCorretor.classList.remove('hidden');
    } else {
        if(badge) {
            badge.innerText = 'CORRETOR(A)'; 
            badge.className = 'bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded font-black tracking-widest uppercase mb-2';
        }
        // Preenche automático se for corretor
        const inputNome = document.getElementById('cad-corretor-nome');
        const inputWhats = document.getElementById('cad-corretor-whatsapp');
        if(inputNome && perfil) inputNome.value = perfil.nome; 
        if(inputWhats && perfil) inputWhats.value = perfil.whatsapp;
        if(boxCorretor) boxCorretor.classList.add('hidden');
    }

    mudarAba('dashboard');
});

window.mudarAba = function(aba) { 
    const abas = ['dashboard', 'lista', 'novo', 'cofre', 'funil', 'equipe'];
    abas.forEach(a => {
        const el = document.getElementById(`aba-${a}`);
        if(el) el.classList.add('hidden');
        const btn = document.getElementById(`btn-aba-${a}`);
        if(btn) {
            btn.className = "w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 font-medium transition-colors";
            if(['cofre', 'funil', 'equipe'].includes(a)) btn.classList.add('border', 'border-gray-700');
        }
    });

    const abaAlvo = document.getElementById(`aba-${aba}`);
    if(abaAlvo) abaAlvo.classList.remove('hidden'); 
    
    const btnAtivo = document.getElementById(`btn-aba-${aba}`);
    if(btnAtivo) btnAtivo.className = `w-full flex items-center gap-3 p-3 rounded-lg bg-blue-600 font-medium transition-colors shadow-lg`;

    if(['lista', 'dashboard', 'cofre'].includes(aba) && typeof carregarListaAdmin === 'function') carregarListaAdmin(); 
    if(aba === 'funil' && typeof carregarLeadsCRM === 'function') carregarLeadsCRM();
    if(aba === 'equipe' && typeof carregarEquipeAdmin === 'function') carregarEquipeAdmin();
}

window.atualizarDashboard = function(dados) {
    const ativos = dados.filter(i => i.ativo !== false);
    document.getElementById('dash-total-imoveis').innerText = ativos.length;
    const valor = ativos.reduce((acc, i) => acc + (parseFloat(i.preco) || 0), 0);
    document.getElementById('dash-valor-carteira').innerText = typeof formatCurrency === 'function' ? formatCurrency(valor) : valor;

    const containerUltimos = document.getElementById('dash-ultimos-cadastros');
    if(containerUltimos) {
        const ultimos = dados.slice(0, 3);
        containerUltimos.innerHTML = ultimos.length ? ultimos.map(i => `
            <div class="py-4 flex justify-between items-center border-b border-gray-50 last:border-0">
                <span class="font-bold text-gray-700">${i.titulo}</span>
                <span class="text-blue-600 font-black">${typeof formatCurrency === 'function' ? formatCurrency(i.preco) : i.preco}</span>
            </div>`).join('') : '<p class="text-gray-500 py-2 text-sm italic">Nenhum imóvel ativo.</p>';
    }
}
