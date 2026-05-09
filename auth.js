/**
 * Eleva Digital - Sistema de Autenticação Multi-Tenant
 * Gerencia Login e Cadastro vinculando o usuário à Imobiliária correta
 */

// 1. UTILITÁRIO: Identifica a imobiliária pelo subdomínio
const getTenantFromURL = () => {
    const hostname = window.location.hostname;
    const partes = hostname.split('.');

    // Suporte para testes locais
    if (hostname === 'localhost' || hostname === '127.0.0.1') return 'presa-forte';
    
    // Se for o domínio principal, não há tenant (é o site de vendas do Pedro)
    if (partes.length < 3 || partes[0] === 'www' || partes[0] === 'elevadigital') {
        return null; 
    }

    return partes[0]; // Retorna o slug (ex: 'maya-imoveis')
};

// 2. FUNÇÃO DE CADASTRO (SIGN UP)
async function handleSignUp(e) {
    e.preventDefault();
    
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const nome = document.getElementById('reg-nome').value;
    const whatsapp = document.getElementById('reg-whatsapp').value;
    const btn = e.target.querySelector('button');

    const slug = getTenantFromURL();
    if (!slug) return alert("Erro: Você deve estar no subdomínio da imobiliária para se cadastrar.");

    btn.disabled = true;
    btn.innerText = "CRIANDO CONTA...";

    try {
        // A. Busca os dados da imobiliária para validar o e-mail do dono
        const { data: imob, error: imobError } = await _supabase
            .from('imobiliarias')
            .select('*')
            .eq('slug', slug)
            .single();

        if (imobError || !imob) throw new Error("Imobiliária não encontrada no sistema.");

        // B. Cria o usuário no Supabase Auth
        const { data: authData, error: authError } = await _supabase.auth.signUp({
            email,
            password
        });

        if (authError) throw authError;

        // C. Define o cargo: Se o e-mail bater com o 'email_dono' da tabela imobiliarias, é ADMIN
        const eO_Dono = (email.toLowerCase() === imob.email_dono.toLowerCase());
        const cargo = eO_Dono ? 'admin' : 'corretor';

        // D. Salva os dados na tabela 'equipe' vinculando ao imobiliaria_id
        const { error: dbError } = await _supabase
            .from('equipe')
            .insert([{
                id: authData.user.id,
                nome: nome,
                whatsapp: whatsapp,
                email: email,
                imobiliaria_id: imob.id,
                role: cargo,
                aprovado: eO_Dono // O dono já é aprovado automático, corretores esperam o dono aprovar
            }]);

        if (dbError) throw dbError;

        alert("Conta criada com sucesso! Se você for corretor, aguarde a aprovação do administrador.");
        window.location.href = 'login.html';

    } catch (err) {
        alert("Erro no cadastro: " + err.message);
    } finally {
        btn.disabled = false;
        btn.innerText = "CRIAR CONTA";
    }
}

// 3. FUNÇÃO DE LOGIN (SIGN IN)
async function handleSignIn(e) {
    e.preventDefault();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const btn = e.target.querySelector('button');

    btn.disabled = true;
    btn.innerText = "ENTRANDO...";

    try {
        const { data, error } = await _supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        // Após logar, buscamos os dados desse usuário na tabela equipe
        const { data: perfil, error: perfilError } = await _supabase
            .from('equipe')
            .select('*, imobiliarias(slug)')
            .eq('id', data.user.id)
            .single();

        if (perfilError || !perfil) throw new Error("Perfil não encontrado na equipe.");

        // Segurança: Verifica se ele está tentando logar no subdomínio certo
        const slugAtual = getTenantFromURL();
        if (perfil.imobiliarias.slug !== slugAtual) {
            await _supabase.auth.signOut();
            throw new Error(`Este usuário pertence à imobiliária ${perfil.imobiliarias.slug}. Faça login no link correto.`);
        }

        if (!perfil.aprovado) {
            await _supabase.auth.signOut();
            throw new Error("Sua conta ainda não foi aprovada pelo administrador.");
        }

        // Tudo certo! Vai para o painel
        window.location.href = 'painel.html';

    } catch (err) {
        alert("Erro no acesso: " + err.message);
    } finally {
        btn.disabled = false;
        btn.innerText = "ENTRAR NO SISTEMA";
    }
}

// 4. LOGOUT
async function handleLogout() {
    await _supabase.auth.signOut();
    window.location.href = 'login.html';
}

// Listener para os formulários se existirem na página
document.addEventListener('DOMContentLoaded', () => {
    const formLogin = document.getElementById('form-login');
    const formRegistro = document.getElementById('form-registro');

    if (formLogin) formLogin.addEventListener('submit', handleSignIn);
    if (formRegistro) formRegistro.addEventListener('submit', handleSignUp);
});
