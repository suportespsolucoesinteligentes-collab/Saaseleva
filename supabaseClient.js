// Configurações do Supabase - Eleva Digital
const SUPABASE_URL = "https://iyfgqiemsplouwezwzdx.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml5ZmdxaWVtc3Bsb3V3ZXp3emR4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyNzA4OTMsImV4cCI6MjA5Mzg0Njg5M30._Y-9Z64lgXsSgrE_lGvX5RWPs_VBl2PGDnZbDH8BK-k";

// Inicialização do Cliente
// O uso do underline (_supabase) é para garantir que não haja conflito com a biblioteca interna
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

console.log("Conexão Supabase Inicializada com Sucesso.");
