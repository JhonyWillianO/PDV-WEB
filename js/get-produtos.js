

// ==========================================
// CAIXA SEMPRE ABERTO
// ==========================================

localStorage.setItem("caixaAberto", "true");

function abrirCaixa(){
    localStorage.setItem("caixaAberto", "true");
    return true;
}

function fecharCaixa(){
    localStorage.setItem("caixaAberto", "true");
    return true;
}

function verificarCaixa(){
    return true;
}

console.log("Sistema configurado com caixa sempre aberto.");


import { neon } from '@netlify/neon';

export default async () => {
  const sql = neon();
  const produtos = await sql`SELECT * FROM produtos WHERE ativo = true ORDER BY nome`;
  
  return new Response(JSON.stringify(produtos), {
    headers: { 'Content-Type': 'application/json' }
  });
};