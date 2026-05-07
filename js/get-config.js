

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
  const configs = await sql`SELECT * FROM config`;
  
  // Transforma em objeto como seu JSON
  const configObj = {};
  configs.forEach(row => {
    // Converte valores
    if (row.valor === 'true' || row.valor === 'false') {
      configObj[row.chave] = row.valor === 'true';
    } else if (!isNaN(row.valor) && row.valor !== '') {
      configObj[row.chave] = parseFloat(row.valor);
    } else {
      configObj[row.chave] = row.valor;
    }
  });
  
  return new Response(JSON.stringify(configObj), {
    headers: { 'Content-Type': 'application/json' }
  });
};