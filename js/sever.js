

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


const express = require('express');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Rotas para a API
app.get('/api/produtos', async (req, res) => {
    try {
        const data = await fs.readFile(path.join(__dirname, 'data/produtos.json'), 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        res.status(500).json({ error: 'Erro ao carregar produtos' });
    }
});

app.get('/api/vendas', async (req, res) => {
    try {
        const data = await fs.readFile(path.join(__dirname, 'data/vendas.json'), 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        res.status(500).json({ error: 'Erro ao carregar vendas' });
    }
});

app.get('/api/estoque', async (req, res) => {
    try {
        const data = await fs.readFile(path.join(__dirname, 'data/estoque.json'), 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        res.status(500).json({ error: 'Erro ao carregar estoque' });
    }
});

app.post('/api/venda', async (req, res) => {
    try {
        const novaVenda = req.body;
        
        // Ler vendas existentes
        const vendasData = await fs.readFile(path.join(__dirname, 'data/vendas.json'), 'utf8');
        const vendas = JSON.parse(vendasData);
        
        // Adicionar nova venda
        vendas.push(novaVenda);
        
        // Atualizar arquivo
        await fs.writeFile(path.join(__dirname, 'data/vendas.json'), JSON.stringify(vendas, null, 2));
        
        // Atualizar estoque
        const estoqueData = await fs.readFile(path.join(__dirname, 'data/estoque.json'), 'utf8');
        const estoque = JSON.parse(estoqueData);
        
        novaVenda.itens.forEach(item => {
            const produtoEstoque = estoque.find(p => p.id === item.id);
            if (produtoEstoque) {
                produtoEstoque.estoque -= item.quantidade;
            }
        });
        
        await fs.writeFile(path.join(__dirname, 'data/estoque.json'), JSON.stringify(estoque, null, 2));
        
        res.json({ success: true, message: 'Venda registrada com sucesso' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao registrar venda' });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor PDV rodando em http://localhost:${PORT}`);
});