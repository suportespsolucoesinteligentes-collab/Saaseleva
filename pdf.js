window.renderizarCofreGeral = function() {
    const container = document.getElementById('cofre-geral-container');
    if(!container || document.getElementById('aba-cofre').classList.contains('hidden')) return;
    
    const contratos = window.adminImoveisCache.filter(i => i.contrato_url);
    
    if (contratos.length === 0) {
        container.innerHTML = '<div class="p-12 text-center text-gray-500"><i data-lucide="folder-open" class="w-16 h-16 mx-auto mb-4 opacity-30"></i><p class="text-lg font-bold">Nenhum contrato assinado armazenado ainda.</p></div>';
        if(typeof lucide !== 'undefined') lucide.createIcons(); 
        return;
    }
    
    container.innerHTML = contratos.map(imovel => {
        const refCode = imovel.id ? String(imovel.id).substring(0, 6).toUpperCase() : '000000';
        return `
        <div class="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b hover:bg-gray-50 transition-all">
            <div class="flex items-center gap-4">
                <div class="bg-green-100 text-green-600 p-3 rounded-xl hidden sm:block"><i data-lucide="file-check-2" class="w-6 h-6"></i></div>
                <div>
                    <div class="flex items-center gap-2 mb-1">
                        <span class="bg-gray-800 text-white px-2 py-1 rounded text-xs font-bold uppercase tracking-widest">REF: ${refCode}</span>
                        <span class="text-xs font-black text-gray-400 uppercase tracking-tighter">${new Date(imovel.created_at).toLocaleDateString('pt-BR')}</span>
                    </div>
                    <p class="font-bold text-lg text-gray-800">${imovel.titulo}</p>
                </div>
            </div>
            <a href="${imovel.contrato_url}" target="_blank" class="w-full sm:w-auto bg-blue-50 text-blue-600 font-bold hover:bg-blue-100 border border-blue-200 px-6 py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm">
                <i data-lucide="external-link" class="w-5 h-5"></i> Acessar Contrato
            </a>
        </div>`;
    }).join('');
    
    if(typeof lucide !== 'undefined') lucide.createIcons();
}

window.abrirModalPDF = function(id) {
    window.imovelSelecionadoParaPDF = window.adminImoveisCache.find(i => String(i.id) === String(id));
    if(!window.imovelSelecionadoParaPDF) return;
    
    const boxProp = document.getElementById('modal-info-proprietario');
    if(window.imovelSelecionadoParaPDF.prop_nome || window.imovelSelecionadoParaPDF.prop_telefone || window.imovelSelecionadoParaPDF.prop_observacoes){
        boxProp.classList.remove('hidden');
        document.getElementById('view-prop-nome').innerText = window.imovelSelecionadoParaPDF.prop_nome || "Não informado";
        document.getElementById('view-prop-fone').innerText = window.imovelSelecionadoParaPDF.prop_telefone || "Não informado";
        document.getElementById('view-prop-obs').innerText = window.imovelSelecionadoParaPDF.prop_observacoes || "Sem observações.";
    } else { 
        boxProp.classList.add('hidden'); 
    }
    
    renderizarCofreDigital(); 
    document.getElementById('modal-pdf').classList.remove('hidden');
    document.getElementById('modal-pdf').classList.add('flex');
    if(typeof lucide !== 'undefined') lucide.createIcons();
}

window.fecharModalPDF = function() {
    document.getElementById('modal-pdf').classList.add('hidden');
    document.getElementById('modal-pdf').classList.remove('flex');
    window.imovelSelecionadoParaPDF = null;
}

window.renderizarCofreDigital = function() {
    const container = document.getElementById('modal-cofre-digital');
    const imovel = window.imovelSelecionadoParaPDF;
    if(!container || !imovel) return;

    let html = `<h3 class="font-bold text-gray-800 mb-4 flex items-center gap-2 uppercase text-xs tracking-widest"><i data-lucide="shield-check" class="text-green-600 w-5 h-5"></i> Cofre Digital (Documento Assinado)</h3>`;
    
    if (imovel.contrato_url) {
        html += `
            <div class="bg-green-50 border border-green-200 p-4 rounded-xl flex items-center justify-between shadow-sm">
                <div class="flex items-center gap-3">
                    <div class="bg-green-100 text-green-700 p-2 rounded-lg"><i data-lucide="check-circle" class="w-5 h-5"></i></div>
                    <div><p class="text-sm font-black text-green-800">Contrato Armazenado</p><a href="${imovel.contrato_url}" target="_blank" class="text-xs text-green-600 font-bold hover:underline">Abrir PDF</a></div>
                </div>
                <button onclick="excluirContratoAssinado()" class="text-red-500 hover:text-red-700 p-2 transition-colors"><i data-lucide="trash-2" class="w-5 h-5"></i></button>
            </div>`;
    } else {
        html += `
            <div class="space-y-3">
                <input type="file" id="upload-contrato-pdf" accept="application/pdf" class="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100 transition-colors outline-none cursor-pointer">
                <button onclick="salvarContratoAssinado(event)" id="btn-upload-contrato" class="w-full bg-green-600 text-white hover:bg-green-700 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-95">
                    <i data-lucide="upload-cloud" class="w-5 h-5"></i> Anexar PDF Assinado
                </button>
            </div>`;
    }
    
    container.innerHTML = html;
    if(typeof lucide !== 'undefined') lucide.createIcons();
}

window.salvarContratoAssinado = async function(event) {
    const btn = document.getElementById('btn-upload-contrato');
    const fileInput = document.getElementById('upload-contrato-pdf');
    if (!fileInput.files || fileInput.files.length === 0) { 
        if(typeof mostrarToast === 'function') mostrarToast("Selecione o arquivo PDF primeiro!", "erro"); 
        return; 
    }
    
    btn.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> Enviando...'; 
    btn.disabled = true;
    
    try {
        const imovel = window.imovelSelecionadoParaPDF;
        const refCode = imovel.id ? String(imovel.id).substring(0, 6).toUpperCase() : '000000';
        const nomeArquivo = `contrato_${refCode}_${Date.now()}.pdf`;
        
        await _supabase.storage.from('contratos').upload(nomeArquivo, fileInput.files[0]);
        const { data: publicUrlData } = _supabase.storage.from('contratos').getPublicUrl(nomeArquivo);
        
        await _supabase.from('imoveis').update({ contrato_url: publicUrlData.publicUrl }).eq('id', imovel.id);
        
        imovel.contrato_url = publicUrlData.publicUrl;
        
        if(typeof mostrarToast === 'function') mostrarToast("Documento Protegido no Cofre!", "sucesso");
        renderizarCofreDigital(); 
        if(typeof renderizarCofreGeral === 'function') renderizarCofreGeral();
    } catch (error) { 
        if(typeof mostrarToast === 'function') mostrarToast("Erro no upload do contrato.", "erro"); 
    } finally { 
        if(typeof lucide !== 'undefined') lucide.createIcons(); 
    }
}

window.excluirContratoAssinado = async function() {
    if(!confirm("Remover permanentemente este contrato do cofre digital?")) return;
    try {
        const imovel = window.imovelSelecionadoParaPDF;
        
        if(imovel.contrato_url && imovel.contrato_url.includes('supabase.co')) {
            const nomePDF = imovel.contrato_url.split('/').pop();
            await _supabase.storage.from('contratos').remove([nomePDF]);
        }

        await _supabase.from('imoveis').update({ contrato_url: null }).eq('id', imovel.id);
        imovel.contrato_url = null;
        
        if(typeof mostrarToast === 'function') mostrarToast("Contrato Removido!", "sucesso");
        renderizarCofreDigital(); 
        if(typeof renderizarCofreGeral === 'function') renderizarCofreGeral();
    } catch (error) { 
        if(typeof mostrarToast === 'function') mostrarToast("Erro ao excluir contrato.", "erro"); 
    }
}

window.gerarFichaPDF = async function() {
    const imovel = window.imovelSelecionadoParaPDF;
    if(!imovel) return;

    if(typeof mostrarToast === 'function') mostrarToast("Gerando PDF, aguarde...", "sucesso");

    const refCode = String(imovel.id).substring(0, 6).toUpperCase();
    let fotoCapa = ''; 
    try { fotoCapa = JSON.parse(imovel.foto)[0]; } catch(e) { fotoCapa = imovel.foto; }
    
    const conteudo = `
        <div style="padding: 40px; font-family: Arial, sans-serif; color: #333;">
            <div style="text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 20px;">
                <h1 style="color: #1e3a8a; margin: 0; font-size: 28px;">ELEVA DIGITAL IMÓVEIS</h1>
                <p style="margin: 5px 0 0 0; color: #666;">Ficha Técnica de Apresentação</p>
            </div>
            <h2 style="font-size: 24px; color: #111; margin-top: 30px;">${imovel.titulo}</h2>
            <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                <span style="background: #e0f2fe; color: #0369a1; padding: 5px 10px; border-radius: 5px; font-weight: bold;">REF: ${refCode}</span>
                <span style="background: #dcfce7; color: #15803d; padding: 5px 10px; border-radius: 5px; font-weight: bold;">${imovel.tipo}</span>
            </div>
            ${fotoCapa ? `<img src="${fotoCapa}" style="width: 100%; max-height: 400px; object-fit: cover; border-radius: 10px; margin-bottom: 20px;">` : ''}
            <h3 style="color: #2563eb; font-size: 28px; margin: 0 0 20px 0;">${typeof formatCurrency === 'function' ? formatCurrency(imovel.preco) : imovel.preco}</h3>
            
            <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <p style="margin: 0 0 10px 0;"><strong>Localização:</strong> ${imovel.bairro}, ${imovel.cidade}</p>
                <p style="margin: 0 0 5px 0;"><strong>Estrutura:</strong> ${imovel.quartos} Quartos | ${imovel.banheiros} Banheiros | ${imovel.vagas} Vagas | ${imovel.area_total}m²</p>
            </div>
            
            <h4 style="font-size: 18px; margin-bottom: 10px;">Descrição do Imóvel:</h4>
            <p style="line-height: 1.6; color: #444; white-space: pre-wrap;">${imovel.descricao || 'Sem descrição cadastrada.'}</p>
            
            <div style="margin-top: 50px; text-align: center; color: #888; font-size: 12px; border-top: 1px solid #eee; padding-top: 20px;">
                Documento gerado eletronicamente.<br>
                Para agendar uma visita, entre em contato via WhatsApp.
            </div>
        </div>`;
    
    const opt = { 
        margin: 0, 
        filename: `Ficha_Imovel_${refCode}.pdf`, 
        image: { type: 'jpeg', quality: 0.98 }, 
        html2canvas: { scale: 2, useCORS: true }, 
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' } 
    };
    
    html2pdf().set(opt).from(conteudo).save();
}

window.gerarContratoPDF = async function() {
    const nomeCli = document.getElementById('pdf-cliente-nome').value.trim();
    const cpfCli = document.getElementById('pdf-cliente-cpf').value.trim();
    
    if(!nomeCli || !cpfCli) { 
        if(typeof mostrarToast === 'function') mostrarToast("Preencha o Nome e CPF do Comprador!", "erro"); 
        return; 
    }
    
    const imovel = window.imovelSelecionadoParaPDF;
    const refCode = imovel.id ? String(imovel.id).substring(0, 6).toUpperCase() : '000000';
    const dataAtual = new Date().toLocaleDateString('pt-BR');

    if(typeof mostrarToast === 'function') mostrarToast("Gerando Contrato PDF...", "sucesso");
    
    const conteudo = `
        <div style="padding: 50px; font-family: 'Times New Roman', Times, serif; color: #000; line-height: 1.6; text-align: justify;">
            <h2 style="text-align: center; text-transform: uppercase; margin-bottom: 40px; font-size: 20px;">INSTRUMENTO PARTICULAR DE PROMESSA DE COMPRA E VENDA DE IMÓVEL</h2>
            
            <p><strong>PROMITENTE VENDEDOR:</strong> ELEVA DIGITAL IMÓVEIS, com sede em Mongaguá/SP, doravante denominada simplesmente VENDEDORA.</p>
            
            <p><strong>PROMISSÁRIO COMPRADOR:</strong> ${nomeCli.toUpperCase()}, portador(a) do CPF nº ${cpfCli}, doravante denominado(a) simplesmente COMPRADOR(A).</p>

            <h3 style="margin-top: 30px; font-size: 16px;">CLÁUSULA PRIMEIRA - DO OBJETO</h3>
            <p>O presente contrato tem como objeto o imóvel com referência <strong>${refCode}</strong>, caracterizado como ${imovel.tipo}, localizado no bairro ${imovel.bairro}, na cidade de ${imovel.cidade}, com área total de ${imovel.area_total}m², contendo ${imovel.quartos} quarto(s), ${imovel.banheiros} banheiro(s) e ${imovel.vagas} vaga(s) de garagem.</p>

            <h3 style="margin-top: 30px; font-size: 16px;">CLÁUSULA SEGUNDA - DO PREÇO E FORMA DE PAGAMENTO</h3>
            <p>Pela compra do imóvel objeto deste contrato, o(a) COMPRADOR(A) pagará à VENDEDORA o valor total de <strong>${typeof formatCurrency === 'function' ? formatCurrency(imovel.preco) : imovel.preco}</strong>, a ser pago conforme as condições acordadas em proposta comercial anexa.</p>

            <h3 style="margin-top: 30px; font-size: 16px;">CLÁUSULA TERCEIRA - DA POSSE E ESCRITURA</h3>
            <p>A posse do imóvel será transferida ao(à) COMPRADOR(A) após a quitação integral do valor acordado na Cláusula Segunda.</p>

            <h3 style="margin-top: 30px; font-size: 16px;">CLÁUSULA QUARTA - DO FORO</h3>
            <p>Para dirimir quaisquer controvérsias oriundas do presente contrato, as partes elegem o foro da comarca de Mongaguá, Estado de São Paulo.</p>

            <p style="margin-top: 50px;">E, por estarem assim justos e contratados, assinam o presente instrumento digitalmente via plataforma Gov.br, para que produza seus efeitos legais.</p>

            <p style="text-align: right; margin-top: 40px;">Mongaguá/SP, ${dataAtual}.</p>

            <div style="margin-top: 80px; text-align: center;">
                <div style="width: 40%; border-top: 1px solid #000; margin: 0 auto 10px auto;"></div>
                <p style="margin:0;"><strong>ELEVA DIGITAL IMÓVEIS</strong></p>
                <p style="margin:0; font-size: 12px;">(Promitente Vendedora)</p>
            </div>

            <div style="margin-top: 60px; text-align: center;">
                <div style="width: 40%; border-top: 1px solid #000; margin: 0 auto 10px auto;"></div>
                <p style="margin:0;"><strong>${nomeCli.toUpperCase()}</strong></p>
                <p style="margin:0; font-size: 12px;">(Promissário Comprador)</p>
            </div>
        </div>
    `;

    const opt = {
        margin: 0,
        filename: `Contrato_${refCode}_${nomeCli.replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(conteudo).save();
    
    document.getElementById('pdf-cliente-nome').value = '';
    document.getElementById('pdf-cliente-cpf').value = '';
    fecharModalPDF();
}
