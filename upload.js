window.atualizarContagemFotos = function() {
    const input = document.getElementById('cad-arquivo-foto');
    const preview = document.getElementById('preview-fotos');
    const texto = document.getElementById('texto-preview-fotos');
    const boxVisual = document.getElementById('box-visual-foto');
    const textoPrincipal = document.getElementById('texto-principal-foto');

    if (input.files && input.files.length > 0) {
        console.log(`${input.files.length} fotos selecionadas.`);
        texto.innerText = `${input.files.length} foto(s) detectadas!`;
        preview.classList.remove('hidden');
        boxVisual.classList.add('border-green-400', 'bg-green-50');
        boxVisual.classList.remove('border-blue-400', 'border-dashed');
        textoPrincipal.innerText = "Fotos Carregadas";
        textoPrincipal.classList.replace('text-blue-800', 'text-green-800');
    } else {
        preview.classList.add('hidden');
        boxVisual.classList.remove('border-green-400', 'bg-green-50');
        boxVisual.classList.add('border-blue-400', 'border-dashed');
        textoPrincipal.innerText = "Toque para selecionar Fotos";
        textoPrincipal.classList.replace('text-green-800', 'text-blue-800');
    }
    if(typeof lucide !== 'undefined') lucide.createIcons();
}

window.converterParaWebP = function(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader(); 
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image(); 
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                const MAX_WIDTH = 1280; // Reduzi de 1920 para 1280 para ser mais leve no mobile

                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // Marca d'água centralizada e inclinada
                ctx.save();
                ctx.translate(width / 2, height / 2);
                ctx.rotate(-45 * Math.PI / 180);
                ctx.globalAlpha = 0.15;
                ctx.fillStyle = "#ffffff";
                ctx.font = `bold ${Math.floor(width / 8)}px Arial`;
                ctx.textAlign = "center";
                ctx.fillText("ELEVA DIGITAL", 0, 0);
                ctx.restore();

                canvas.toBlob((blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error("Falha ao gerar Blob da imagem."));
                    }
                }, 'image/webp', 0.7); // Qualidade 0.7 para ser mais rápido
            };
            img.onerror = () => reject(new Error("Erro ao carregar imagem."));
        };
        reader.onerror = () => reject(new Error("Erro ao ler arquivo."));
    });
}

window.gerarDescricaoMágica = function() {
    const b = document.getElementById('cad-bairro').value;
    const t = document.getElementById('cad-titulo').value;
    if(!b) { 
        alert("Preencha o bairro primeiro!");
        return; 
    }
    const desc = `📍 OPORTUNIDADE EM ${b.toUpperCase()}!\n\n${t}\n\nImóvel selecionado com exclusividade. Excelente localização e acabamento diferenciado.\n\n🚀 AGENDE SUA VISITA AGORA!`;
    document.getElementById('cad-descricao').value = desc;
}

window.salvarNoSupabase = async function(event) {
    event.preventDefault(); 
    const btn = document.getElementById('btn-salvar');
    const files = document.getElementById('cad-arquivo-foto').files;
    
    if (!files || files.length === 0) { 
        mostrarToast("Selecione as fotos!", "erro");
        return; 
    }

    btn.innerHTML = '<i data-lucide="loader-2" class="w-6 h-6 animate-spin"></i> Processando...';
    btn.disabled = true;
    if(typeof lucide !== 'undefined') lucide.createIcons();

    try {
        let fotosUrls = []; 
        for (let i = 0; i < files.length; i++) {
            btn.innerHTML = `<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> Foto ${i+1} de ${files.length}...`;
            if(typeof lucide !== 'undefined') lucide.createIcons();

            const webpBlob = await converterParaWebP(files[i]);
            const nomeArquivo = `imovel_${Date.now()}_${i}.webp`;
            
            const { data, error: uploadError } = await _supabase.storage
                .from('imoveis_fotos')
                .upload(nomeArquivo, webpBlob, { contentType: 'image/webp' });

            if (uploadError) throw uploadError;

            const { data: publicUrlData } = _supabase.storage.from('imoveis_fotos').getPublicUrl(nomeArquivo);
            fotosUrls.push(publicUrlData.publicUrl);
        }

        const precoFinal = parseFloat(document.getElementById('cad-preco').value.replace(/\./g, '').replace(',', '.'));
        
        const novoImovel = {
            titulo: document.getElementById('cad-titulo').value,
            tipo: document.getElementById('cad-tipo').value,
            preco: precoFinal,
            cidade: document.getElementById('cad-cidade').value,
            bairro: document.getElementById('cad-bairro').value,
            quartos: parseInt(document.getElementById('cad-quartos').value) || 0,
            banheiros: parseInt(document.getElementById('cad-banheiros').value) || 0,
            vagas: parseInt(document.getElementById('cad-vagas').value) || 0,
            area_total: parseInt(document.getElementById('cad-area').value) || 0,
            descricao: document.getElementById('cad-descricao').value, 
            video_url: document.getElementById('cad-video').value,
            foto: JSON.stringify(fotosUrls),
            ativo: true,
            prop_nome: document.getElementById('cad-prop-nome').value,
            prop_telefone: document.getElementById('cad-prop-telefone').value,
            prop_observacoes: document.getElementById('cad-prop-obs').value,
            corretor_nome: document.getElementById('cad-corretor-nome').value,
            corretor_whatsapp: document.getElementById('cad-corretor-whatsapp').value,
            criado_por: currentUser ? currentUser.id : null
        };

        const { error: insertError } = await _supabase.from('imoveis').insert([novoImovel]);
        if (insertError) throw insertError;

        mostrarToast("Imóvel Cadastrado!", "sucesso");
        document.getElementById('form-cadastro').reset(); 
        atualizarContagemFotos();
        mudarAba('dashboard'); 
    } catch (error) { 
        console.error(error);
        alert("Erro ao subir fotos: " + error.message);
    } finally { 
        btn.innerHTML = 'Lançar Imóvel no Sistema'; 
        btn.disabled = false; 
        if(typeof lucide !== 'undefined') lucide.createIcons(); 
    }
}
