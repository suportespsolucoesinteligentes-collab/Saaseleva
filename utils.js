const formatCurrency = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

function mascaraMoeda(event) {
    let valor = event.target.value.replace(/\D/g, "");
    if (valor === "") { event.target.value = ""; return; }
    valor = (parseInt(valor) / 100).toFixed(2) + "";
    valor = valor.replace(".", ",");
    valor = valor.replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");
    event.target.value = valor;
}

function mostrarToast(mensagem, tipo = 'sucesso') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    const corBg = tipo === 'sucesso' ? 'bg-green-600' : 'bg-red-600';
    const icone = tipo === 'sucesso' ? 'check-circle' : 'alert-circle';
    toast.className = `flex items-center gap-3 text-white px-6 py-4 rounded-xl shadow-2xl transform transition-all duration-500 translate-x-full opacity-0 ${corBg}`;
    toast.innerHTML = `<i data-lucide="${icone}" class="w-6 h-6"></i> <span class="font-bold">${mensagem}</span>`;
    container.appendChild(toast);
    if (typeof lucide !== 'undefined') lucide.createIcons();
    
    setTimeout(() => { toast.classList.remove('translate-x-full', 'opacity-0'); }, 10);
    setTimeout(() => {
        toast.classList.add('translate-x-full', 'opacity-0');
        setTimeout(() => toast.remove(), 500); 
    }, 3500);
}
