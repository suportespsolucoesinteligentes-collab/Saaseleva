const CONFIG = {
    SUPABASE_URL: 'https://ccuyynldsshvguauitqn.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjdXl5bmxkc3Nodmd1YXVpdHFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc1ODY0NDgsImV4cCI6MjA5MzE2MjQ0OH0.GBoQqqQzfyvnIOTSyhLSGimuUqJZJ86FtfjcFqsedV4'
};
<script>
    // TRAVA DE SEGURANÇA: Só carrega os dados se você estiver logado
    async function verificarAcessoSuper() {
        // Verifica se existe uma sessão ativa no Supabase
        const { data: { session } } = await _supabase.auth.getSession();
        
        if (!session) {
            // Se não estiver logado, manda de volta pro login
            window.location.href = 'super-login.html';
        } else {
            // Se estiver logado, inicializa as funções do painel
            console.log("Acesso autorizado!");
        }
    }
    verificarAcessoSuper();
</script>

<script src="js/config.js"></script>
<script src="js/supabaseClient.js"></script>
<script src="js/superadmin.js"></script>
