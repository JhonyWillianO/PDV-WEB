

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


class Database {
  constructor() {
    this.baseURL = '/data';
  }

  // Carrega configurações
  async getConfig() {
    const response = await fetch(`${this.baseURL}/config.json`);
    return await response.json();
  }

  // Carrega produtos
  async getProdutos() {
    const response = await fetch(`${this.baseURL}/produtos.json`);
    return await response.json();
  }

  // Salva produtos (usando LocalStorage como backup)
  async saveProdutos(produtos) {
    // 1. Tenta salvar via API (se tiver)
    try {
      const response = await fetch('/.netlify/functions/save-produtos', {
        method: 'POST',
        body: JSON.stringify(produtos)
      });
      return await response.json();
    } catch (error) {
      // 2. Fallback: salva no LocalStorage
      localStorage.setItem('produtos_backup', JSON.stringify(produtos));
      return { success: true, message: 'Salvo localmente' };
    }
  }

  // Atualiza estoque
  async updateEstoque(id, novaQuantidade) {
    const produtos = await this.getProdutos();
    const produtoIndex = produtos.findIndex(p => p.id === id);
    
    if (produtoIndex !== -1) {
      produtos[produtoIndex].estoque = novaQuantidade;
      return await this.saveProdutos(produtos);
    }
    return { success: false, message: 'Produto não encontrado' };
  }
}

// Exporta instância global
window.db = new Database();