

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


document.addEventListener('DOMContentLoaded', function() {
    // Elementos da interface
    const dataHoraElement = document.getElementById('data-hora');
    const statusCaixaElement = document.getElementById('status-caixa');
    const abrirCaixaBtn = document.getElementById('abrir-caixa');
    const fecharCaixaBtn = document.getElementById('fechar-caixa');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const produtosContainer = document.getElementById('produtos-container');
    const itensVendaContainer = document.getElementById('itens-venda');
    const subtotalElement = document.getElementById('subtotal');
    const totalVendaElement = document.getElementById('total-venda');
    const totalItensElement = document.getElementById('total-itens');
    const formasPagamentoBtns = document.querySelectorAll('.pagamento-btn');
    const btnFinalizar = document.getElementById('btn-finalizar');
    const btnCancelar = document.getElementById('btn-cancelar');
    const valorRecebidoInput = document.getElementById('valor-recebido');
    const trocoInfo = document.getElementById('troco-info');

    // Estado da aplicação
    let estado = {
        caixaAberto: true,
        vendaAtual: {
            id: gerarIdVenda(),
            itens: [],
            subtotal: 0,
            desconto: 0,
            total: 0,
            formaPagamento: null,
            valorRecebido: 0,
            troco: 0
        },
        produtos: [],
        formaPagamentoSelecionada: null
    };

    // ==================== FUNÇÕES AUXILIARES ====================

    // Função para obter funcionário atual
    function obterFuncionarioAtual() {
        const funcionarioAtualId = localStorage.getItem('lanchonete-funcionario-atual');
        if (!funcionarioAtualId) return null;
        
        const funcionariosSalvos = localStorage.getItem('lanchonete-funcionarios');
        if (funcionariosSalvos) {
            const funcionarios = JSON.parse(funcionariosSalvos);
            return funcionarios.find(f => f.id.toString() === funcionarioAtualId);
        }
        return null;
    }

    // Função para gerar ID de venda compatível com gestao.js
    function gerarNumeroVendaCompativel() {
        const agora = new Date();
        const ano = agora.getFullYear();
        const mes = String(agora.getMonth() + 1).padStart(2, '0');
        const dia = String(agora.getDate()).padStart(2, '0');
        const hora = String(agora.getHours()).padStart(2, '0');
        const minuto = String(agora.getMinutes()).padStart(2, '0');
        const segundo = String(agora.getSeconds()).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        
        return `${ano}${mes}${dia}${hora}${minuto}${segundo}${random}`;
    }

    // ==================== FUNÇÕES DE ESTADO DO CAIXA ====================

    // Salvar estado do caixa no localStorage
    function salvarEstadoCaixa(aberto) {
        localStorage.setItem('lanchonete-caixa-status', aberto ? 'aberto' : 'fechado');
        localStorage.setItem('lanchonete-caixa-data', new Date().toISOString());
        console.log(`Caixa ${aberto ? 'aberto' : 'fechado'} - Estado salvo`);
    }

    // Carregar estado do caixa do localStorage
    function carregarEstadoCaixa() {
        const statusSalvo = localStorage.getItem('lanchonete-caixa-status');
        const dataSalva = localStorage.getItem('lanchonete-caixa-data');
        
        if (statusSalvo === 'aberto') {
            if (dataSalva) {
                const dataAbertura = new Date(dataSalva);
                const agora = new Date();
                const diferencaHoras = (agora - dataAbertura) / (1000 * 60 * 60);
                
                if (diferencaHoras < 24) {
                    return true;
                } else {
                    salvarEstadoCaixa(false);
                    return false;
                }
            }
            return true;
        }
        return false;
    }

    // Atualizar interface do caixa
    function atualizarInterfaceCaixa(aberto) {
        if (aberto) {
            estado.caixaAberto = true;
            if (statusCaixaElement) {
                statusCaixaElement.textContent = 'ABERTO';
                statusCaixaElement.classList.add('aberto');
            }
        } else {
            estado.caixaAberto = false;
            if (statusCaixaElement) {
                statusCaixaElement.textContent = 'FECHADO';
                statusCaixaElement.classList.remove('aberto');
            }
        }
    }

    // ==================== FUNÇÕES DE UTILIDADE ====================

    // Atualizar data e hora em tempo real
    function atualizarDataHora() {
        const agora = new Date();
        const dataFormatada = agora.toLocaleDateString('pt-BR');
        const horaFormatada = agora.toLocaleTimeString('pt-BR');
        if (dataHoraElement) {
            dataHoraElement.textContent = `${dataFormatada} ${horaFormatada}`;
        }
    }
    
    setInterval(atualizarDataHora, 1000);
    atualizarDataHora();

    // Gerar ID único para venda
    function gerarIdVenda() {
        const agora = new Date();
        const dia = String(agora.getDate()).padStart(2, '0');
        const mes = String(agora.getMonth() + 1).padStart(2, '0');
        const ano = agora.getFullYear();
        const hora = String(agora.getHours()).padStart(2, '0');
        const minuto = String(agora.getMinutes()).padStart(2, '0');
        const segundo = String(agora.getSeconds()).padStart(2, '0');
        
        return `${dia}${mes}${ano}${hora}${minuto}${segundo}`;
    }

    // Função para obter configurações
    function obterConfiguracao() {
        const configSalva = localStorage.getItem('lanchonete-config');
        if (configSalva) {
            return JSON.parse(configSalva);
        }
        return {
            nome: 'Lanchonete Espaço Jasmim',
            endereco: 'Rua Principal, 123 - Centro',
            telefone: '(11) 9999-9999',
            taxaCartao: 2.5,
            imprimirAuto: 'nao'
        };
    }

    // ==================== FUNÇÕES DE PRODUTOS ====================

    // Função para formatar nome da categoria
    function formatarCategoria(categoriaId) {
        const categoriasSalvas = localStorage.getItem('lanchonete-categorias');
        if (categoriasSalvas) {
            const categorias = JSON.parse(categoriasSalvas);
            const categoria = categorias.find(c => c.id === categoriaId);
            if (categoria) return categoria.nome;
        }
        
        const categoriasPadrao = {
            'lanches': 'Lanches',
            'bebidas': 'Bebidas', 
            'sobremesas': 'Sobremesas',
            'outros': 'Outros'
        };
        
        return categoriasPadrao[categoriaId] || 'Outros';
    }

    // Modifique a função renderizarProdutos para aceitar filtro
    function renderizarProdutos(produtos, categoria = 'todos') {
        produtosContainer.innerHTML = '';
        
        let produtosParaMostrar = produtos;
        
        // Filtrar por categoria
        if (categoria !== 'todos') {
            produtosParaMostrar = produtos.filter(produto => {
                if (categoria === 'outros') {
                    return !produto.categoria || 
                           !['lanches', 'bebidas', 'sobremesas'].includes(produto.categoria);
                }
                return produto.categoria === categoria;
            });
        }
        
        if (produtosParaMostrar.length === 0) {
            produtosContainer.innerHTML = `
                <div class="vazio-produtos">
                    <i class="fas fa-box-open"></i>
                    <p>Nenhum produto encontrado</p>
                </div>
            `;
            return;
        }
        
        produtosParaMostrar.forEach(produto => {
            const produtoCard = document.createElement('div');
            produtoCard.className = `produto-card ${produto.estoque <= 0 ? 'sem-estoque' : ''}`;
            produtoCard.dataset.id = produto.id;
            produtoCard.dataset.categoria = produto.categoria || 'outros';
            
            produtoCard.innerHTML = `
                <div class="produto-codigo">Cód: ${produto.codigo}</div>
                <div class="produto-nome">${produto.nome}</div>
                <div class="produto-preco">R$ ${produto.preco.toFixed(2)}</div>
                <div class="produto-estoque">Estoque: ${produto.estoque}</div>
                <div class="produto-categoria">${formatarCategoria(produto.categoria)}</div>
            `;
            
            if (produto.estoque > 0) {
                produtoCard.addEventListener('click', () => adicionarItemVenda(produto));
            }
            
            produtosContainer.appendChild(produtoCard);
        });
    }

    // Carregar produtos do localStorage
    function carregarProdutos() {
        const dadosSalvos = localStorage.getItem('lanchonete-produtos');
        
        if (dadosSalvos) {
            estado.produtos = JSON.parse(dadosSalvos);
            console.log('Produtos carregados do localStorage:', estado.produtos.length);
            
            const produtosOutros = estado.produtos.filter(p => 
                !p.categoria || !['lanches', 'bebidas', 'sobremesas'].includes(p.categoria)
            );
            if (produtosOutros.length > 0) {
                console.log(`${produtosOutros.length} produtos na categoria "Outros"`);
            }
        } else {
            estado.produtos = [
                { id: 1, codigo: '001', nome: 'X-Burger', preco: 12.50, categoria: 'lanches', estoque: 15 },
                { id: 2, codigo: '002', nome: 'X-Salada', preco: 14.00, categoria: 'lanches', estoque: 10 },
                { id: 3, codigo: '003', nome: 'X-Bacon', preco: 16.00, categoria: 'lanches', estoque: 8 },
                { id: 4, codigo: '004', nome: 'X-Tudo', preco: 22.00, categoria: 'lanches', estoque: 5 },
                { id: 5, codigo: '005', nome: 'Refrigerante Lata', preco: 5.00, categoria: 'bebidas', estoque: 30 },
                { id: 6, codigo: '006', nome: 'Suco Natural', preco: 7.00, categoria: 'bebidas', estoque: 20 },
                { id: 7, codigo: '007', nome: 'Água Mineral', preco: 3.00, categoria: 'bebidas', estoque: 25 },
                { id: 8, codigo: '008', nome: 'Sorvete', preco: 8.00, categoria: 'sobremesas', estoque: 12 },
                { id: 9, codigo: '009', nome: 'Brownie', preco: 6.50, categoria: 'sobremesas', estoque: 10 },
                { id: 10, codigo: '010', nome: 'Milk Shake', preco: 10.00, categoria: 'sobremesas', estoque: 8 }
            ];
            
            localStorage.setItem('lanchonete-produtos', JSON.stringify(estado.produtos));
        }
        
        renderizarProdutos(estado.produtos, 'todos');
    }

    // ==================== FILTRO POR CATEGORIA ====================

    // Adicione esta função para criar botões de filtro
    function criarFiltroCategorias() {
        const filtroContainer = document.querySelector('.categorias-container') || 
                               document.querySelector('.filtro-categorias');
        
        if (!filtroContainer) return;
        
        const categoriasSalvas = localStorage.getItem('lanchonete-categorias');
        let categorias = [];
        
        if (categoriasSalvas) {
            categorias = JSON.parse(categoriasSalvas);
        } else {
            categorias = [
                { id: 'todos', nome: 'Todos' },
                { id: 'lanches', nome: 'Lanches' },
                { id: 'bebidas', nome: 'Bebidas' },
                { id: 'sobremesas', nome: 'Sobremesas' },
                { id: 'outros', nome: 'Outros' }
            ];
        }
        
        if (!categorias.some(c => c.id === 'todos')) {
            categorias.unshift({ id: 'todos', nome: 'Todos' });
        }
        
        filtroContainer.innerHTML = '';
        categorias.forEach(categoria => {
            const btn = document.createElement('button');
            btn.className = `categoria-btn ${categoria.id === 'todos' ? 'active' : ''}`;
            btn.dataset.categoria = categoria.id;
            btn.textContent = categoria.nome;
            
            btn.addEventListener('click', function() {
                document.querySelectorAll('.categoria-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                if (categoria.id === 'todos') {
                    renderizarProdutos(estado.produtos);
                } else {
                    const filtrados = estado.produtos.filter(produto => 
                        produto.categoria === categoria.id || 
                        (categoria.id === 'outros' && (!produto.categoria || !['lanches', 'bebidas', 'sobremesas'].includes(produto.categoria)))
                    );
                    renderizarProdutos(filtrados);
                }
            });
            
            filtroContainer.appendChild(btn);
        });
    }

    // Atualize os eventos dos botões de categoria
    document.querySelectorAll('.categoria-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.categoria-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const categoria = this.dataset.categoria;
            renderizarProdutos(estado.produtos, categoria);
        });
    });

    // ==================== FUNÇÕES DE VENDA ====================

    // Adicionar item à venda atual
    function adicionarItemVenda(produto) {
        
        
        const itemExistente = estado.vendaAtual.itens.find(item => item.id === produto.id);
        
        if (itemExistente) {
            if (itemExistente.quantidade < produto.estoque) {
                itemExistente.quantidade++;
                itemExistente.subtotal = itemExistente.quantidade * itemExistente.preco;
            } else {
                mostrarMensagemStatus('Estoque insuficiente!', 'erro');
                return;
            }
        } else {
            if (produto.estoque > 0) {
                estado.vendaAtual.itens.push({
                    id: produto.id,
                    codigo: produto.codigo,
                    nome: produto.nome,
                    preco: produto.preco,
                    quantidade: 1,
                    subtotal: produto.preco
                });
            } else {
                mostrarMensagemStatus('Produto sem estoque!', 'erro');
                return;
            }
        }
        
        atualizarVenda();
    }

    // Atualizar visualização da venda
    function atualizarVenda() {
        estado.vendaAtual.subtotal = estado.vendaAtual.itens.reduce((total, item) => total + item.subtotal, 0);
        estado.vendaAtual.total = estado.vendaAtual.subtotal - estado.vendaAtual.desconto;
        
        if (subtotalElement) subtotalElement.textContent = `R$ ${estado.vendaAtual.subtotal.toFixed(2)}`;
        if (totalVendaElement) totalVendaElement.textContent = `R$ ${estado.vendaAtual.total.toFixed(2)}`;
        if (totalItensElement) totalItensElement.textContent = estado.vendaAtual.itens.reduce((total, item) => total + item.quantidade, 0);
        
        renderizarItensVenda();
        
        if (estado.formaPagamentoSelecionada === 'dinheiro' && valorRecebidoInput && valorRecebidoInput.value) {
            calcularTroco();
        }
    }

    // Renderizar itens da venda com scroll automático
    function renderizarItensVenda() {
        itensVendaContainer.innerHTML = '';
        
        if (estado.vendaAtual.itens.length === 0) {
            itensVendaContainer.innerHTML = '<div class="vazio">Nenhum produto adicionado</div>';
            return;
        }
        
        estado.vendaAtual.itens.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'item-venda';
            itemElement.dataset.id = item.id;
            
            itemElement.innerHTML = `
                <div class="item-info">
                    <div class="item-nome">${item.nome}</div>
                    <div class="item-detalhes">
                        <span>Cód: ${item.codigo}</span>
                        <span>R$ ${item.preco.toFixed(2)}</span>
                    </div>
                </div>
                <div class="item-controles">
                    <div class="item-quantidade">
                        <button class="quantidade-btn diminuir">-</button>
                        <span>${item.quantidade}</span>
                        <button class="quantidade-btn aumentar">+</button>
                    </div>
                    <div class="item-valor">R$ ${item.subtotal.toFixed(2)}</div>
                    <button class="quantidade-btn remover">×</button>
                </div>
            `;
            
            const aumentarBtn = itemElement.querySelector('.aumentar');
            const diminuirBtn = itemElement.querySelector('.diminuir');
            const removerBtn = itemElement.querySelector('.remover');
            
            aumentarBtn.addEventListener('click', () => alterarQuantidade(item.id, 1));
            diminuirBtn.addEventListener('click', () => alterarQuantidade(item.id, -1));
            removerBtn.addEventListener('click', () => removerItem(item.id));
            
            itensVendaContainer.appendChild(itemElement);
        });
        
        // Scroll automático para o último item
        itensVendaContainer.scrollTop = itensVendaContainer.scrollHeight;
    }

    // Alterar quantidade de um item
    function alterarQuantidade(itemId, alteracao) {
        const item = estado.vendaAtual.itens.find(item => item.id === itemId);
        const produto = estado.produtos.find(p => p.id === itemId);
        
        if (!item || !produto) return;
        
        const novaQuantidade = item.quantidade + alteracao;
        
        if (novaQuantidade < 1) {
            removerItem(itemId);
            return;
        }
        
        if (novaQuantidade > produto.estoque) {
            mostrarMensagemStatus('Estoque insuficiente!', 'erro');
            return;
        }
        
        item.quantidade = novaQuantidade;
        item.subtotal = item.quantidade * item.preco;
        
        atualizarVenda();
    }

    // Remover item da venda
    function removerItem(itemId) {
        estado.vendaAtual.itens = estado.vendaAtual.itens.filter(item => item.id !== itemId);
        atualizarVenda();
    }

    // ==================== FUNÇÕES DE PAGAMENTO ====================

    // Selecionar forma de pagamento
    formasPagamentoBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            formasPagamentoBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            estado.formaPagamentoSelecionada = this.dataset.forma;
            estado.vendaAtual.formaPagamento = estado.formaPagamentoSelecionada;
            
            const detalhesPagamento = document.getElementById('pagamento-detalhes');
            const dinheiroDetalhes = document.getElementById('dinheiro-detalhes');
            
            if (estado.formaPagamentoSelecionada === 'dinheiro') {
                if (detalhesPagamento) detalhesPagamento.classList.remove('hidden');
                if (dinheiroDetalhes) dinheiroDetalhes.classList.remove('hidden');
                if (valorRecebidoInput) valorRecebidoInput.focus();
            } else {
                if (detalhesPagamento) detalhesPagamento.classList.add('hidden');
                if (dinheiroDetalhes) dinheiroDetalhes.classList.add('hidden');
                estado.vendaAtual.valorRecebido = 0;
                estado.vendaAtual.troco = 0;
                if (trocoInfo) trocoInfo.textContent = 'Troco: R$ 0,00';
            }
        });
    });

    // Calcular troco
    function calcularTroco() {
        if (!valorRecebidoInput) return;
        
        const valorRecebido = parseFloat(valorRecebidoInput.value) || 0;
        estado.vendaAtual.valorRecebido = valorRecebido;
        estado.vendaAtual.troco = Math.max(0, valorRecebido - estado.vendaAtual.total);
        if (trocoInfo) trocoInfo.textContent = `Troco: R$ ${estado.vendaAtual.troco.toFixed(2)}`;
    }

    if (valorRecebidoInput) {
        valorRecebidoInput.addEventListener('input', calcularTroco);
    }

    // ==================== FUNÇÃO PRINCIPAL DE FINALIZAR VENDA ====================

    function finalizarVenda() {
        // Validar se há itens na venda
        if (estado.vendaAtual.itens.length === 0) {
            mostrarMensagemStatus('Adicione itens à venda primeiro!', 'erro');
            return;
        }
        
        // Validar forma de pagamento selecionada
        if (!estado.formaPagamentoSelecionada) {
            mostrarMensagemStatus('Selecione uma forma de pagamento!', 'erro');
            return;
        }
        
        // Se for pagamento em dinheiro, validar valor recebido
        if (estado.formaPagamentoSelecionada === 'dinheiro') {
            const valorRecebido = valorRecebidoInput ? parseFloat(valorRecebidoInput.value) : 0;
            
            if (!valorRecebido || valorRecebido < estado.vendaAtual.total) {
                mostrarMensagemStatus(`Valor insuficiente! Total: R$ ${estado.vendaAtual.total.toFixed(2)}`, 'erro');
                return;
            }
            
            estado.vendaAtual.valorRecebido = valorRecebido;
            estado.vendaAtual.troco = valorRecebido - estado.vendaAtual.total;
        } else {
            estado.vendaAtual.valorRecebido = estado.vendaAtual.total;
            estado.vendaAtual.troco = 0;
        }
        
        // Salvar venda no formato compatível com gestao.js
        salvarVendaCompleta();
        
        // Atualizar estoque
        atualizarEstoqueProdutos(estado.vendaAtual.itens);
        
        // Resetar venda atual
        resetarVenda();
        
        // Atualizar produtos na tela
        carregarProdutos();
        
        mostrarMensagemStatus('Venda finalizada com sucesso!', 'sucesso');
    }

    // ==================== SALVAR VENDA COMPLETA ====================

   function salvarVendaCompleta() {
    try {
        const agora = new Date();
        const funcionario = obterFuncionarioAtual();
        
        // GERAR ID COMPATÍVEL - FORMATO: AAAAMMDDHHMMSSRRR
        const ano = agora.getFullYear();
        const mes = String(agora.getMonth() + 1).padStart(2, '0');
        const dia = String(agora.getDate()).padStart(2, '0');
        const hora = String(agora.getHours()).padStart(2, '0');
        const minuto = String(agora.getMinutes()).padStart(2, '0');
        const segundo = String(agora.getSeconds()).padStart(2, '0');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        const numeroVenda = `${ano}${mes}${dia}${hora}${minuto}${segundo}${random}`;
        
        // Criar objeto de venda no formato EXATO que o gestao.js espera
        const vendaCompleta = {
            id: numeroVenda, // MESMO que o número
            numero: numeroVenda, // Número da venda
            data: agora.toISOString(), // Data como STRING ISO
            itens: estado.vendaAtual.itens.map(item => ({
                nome: item.nome,
                quantidade: item.quantidade,
                preco: item.preco,
                subtotal: item.subtotal
            })),
            total: estado.vendaAtual.total,
            formaPagamento: estado.formaPagamentoSelecionada,
            pagamento: estado.formaPagamentoSelecionada, // Adicionar campo 'pagamento' também
            valorRecebido: estado.vendaAtual.valorRecebido,
            troco: estado.vendaAtual.troco,
            funcionario: funcionario ? funcionario.nome : 'Operador'
        };
        
        console.log('Salvando venda:', vendaCompleta);
        console.log('Data formatada:', vendaCompleta.data);
        
        // Carregar vendas existentes
        let historicoVendas = [];
        const vendasSalvas = localStorage.getItem('lanchonete-vendas');
        
        if (vendasSalvas) {
            try {
                historicoVendas = JSON.parse(vendasSalvas);
                console.log('Vendas existentes:', historicoVendas.length);
            } catch (e) {
                console.error('Erro ao parsear vendas:', e);
                historicoVendas = [];
            }
        }
        
        // Adicionar nova venda no INÍCIO do array
        historicoVendas.unshift(vendaCompleta);
        
        // Salvar no localStorage
        localStorage.setItem('lanchonete-vendas', JSON.stringify(historicoVendas));
        
        // Verificar se salvou corretamente
        const verificar = localStorage.getItem('lanchonete-vendas');
        console.log('Verificando salvamento:', JSON.parse(verificar).length);
        
        // Notificar sincronizador se existir
        if (window.Sincronizador) {
            window.Sincronizador.notificarNovaVenda(vendaCompleta);
        }
        
        mostrarMensagemStatus(`Venda #${numeroVenda} finalizada com sucesso!`, 'sucesso');
        
        // IMPRIMIR AUTOMATICAMENTE A NOTA DO CLIENTE
        setTimeout(() => {
            gerarNotaCliente(vendaCompleta);
        }, 300);
        
        return vendaCompleta;
        
    } catch (error) {
        console.error('Erro completo ao salvar venda:', error);
        mostrarMensagemStatus('Erro ao salvar venda!', 'erro');
        return null;
    }
}

    // ==================== IMPRIMIR NOTA FISCAL ====================

function gerarNotaCliente(venda) {
    const config = obterConfiguracao();
    let dataVenda;
    
    try {
        dataVenda = new Date(venda.data);
        if (isNaN(dataVenda.getTime())) {
            dataVenda = new Date();
        }
    } catch (e) {
        dataVenda = new Date();
    }
    
    const formasPagamento = {
        'dinheiro': 'DINHEIRO',
        'cartao': 'CARTAO',
        'pix': 'PIX',
        'debito': 'DEBITO',
        'credito': 'CREDITO'
    };
    
    const pagamento = formasPagamento[venda.formaPagamento] || 
                     (venda.formaPagamento || 'dinheiro').toUpperCase();
    
    const conteudo = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Nota #${venda.numero}</title>
            <meta charset="UTF-8">
            <style>
                @page { size: 80mm auto; margin: 0; }
                body {
                    font-family: 'Courier New', monospace;
                    font-size: 12px;
                    width: 80mm;
                    margin: 0;
                    padding: 2mm;
                    line-height: 1.1;
                }
                .texto-centralizado { text-align: center; }
                .negrito { font-weight: bold; }
                .linha { display: flex; justify-content: space-between; margin: 1mm 0; }
                .separador { border-top: 1px dashed #000; margin: 3mm 0; }
                .tabela { width: 100%; border-collapse: collapse; margin: 2mm 0; }
                .tabela th { text-align: left; padding: 1mm 0; border-bottom: 1px solid #000; }
                .tabela td { padding: 0.5mm 0; border-bottom: 1px dashed #ccc; }
                .total { text-align: right; margin-top: 3mm; padding-top: 2mm; border-top: 2px solid #000; }
                .mensagem-final { text-align: center; margin-top: 5mm; font-size: 11px; font-style: italic; }
            </style>
        </head>
        <body>
            <div class="texto-centralizado negrito">
                ${config.nome || 'Lanchonete Espaço Jasmim'}
            </div>
            
            <div class="separador"></div>
            
            <div class="texto-centralizado">
                <div class="negrito">COMPROVANTE DE VENDA</div>
                <div>Nº: ${venda.numero}</div>
            </div>
            
            <div class="linha">
                <div>Data:</div>
                <div>${dataVenda.toLocaleDateString('pt-BR')}</div>
            </div>
            <div class="linha">
                <div>Hora:</div>
                <div>${dataVenda.toLocaleTimeString('pt-BR')}</div>
            </div>
            
            <div class="linha">
                <div>Atendente:</div>
                <div>${venda.funcionario}</div>
            </div>
            
            <div class="separador"></div>
            
            <table class="tabela">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Qtd</th>
                        <th>Unit.</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${venda.itens.map(item => `
                        <tr>
                            <td>${item.nome}</td>
                            <td>${item.quantidade}</td>
                            <td>R$ ${item.preco.toFixed(2)}</td>
                            <td>R$ ${item.subtotal.toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            
            <div class="total">
                <div class="linha negrito">
                    <div>TOTAL:</div>
                    <div>R$ ${venda.total.toFixed(2)}</div>
                </div>
            </div>
            
            <div class="separador"></div>
            
            <div class="linha negrito">
                <div>Pagamento:</div>
                <div>${pagamento}</div>
            </div>
            
            ${venda.formaPagamento === 'dinheiro' && venda.valorRecebido ? `
                <div class="linha">
                    <div>Recebido:</div>
                    <div>R$ ${venda.valorRecebido.toFixed(2)}</div>
                </div>
                <div class="linha">
                    <div>Troco:</div>
                    <div>R$ ${venda.troco.toFixed(2)}</div>
                </div>
            ` : ''}
            
            <div class="separador"></div>
            
            <div class="mensagem-final">
                ${config.mensagemNota || 'Obrigado pela preferência! Volte sempre!'}
            </div>
            
            <div class="texto-centralizado" style="font-size: 10px; margin-top: 3mm;">
                ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR').slice(0,5)}
            </div>
        </body>
        </html>
    `;
    
    // Imprimir
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:none;visibility:hidden;';
    document.body.appendChild(iframe);
    
    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
    iframeDoc.open();
    iframeDoc.write(conteudo);
    iframeDoc.close();

    setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => document.body.removeChild(iframe), 1000);
    }, 500);
}

    // Atualizar estoque dos produtos vendidos
    function atualizarEstoqueProdutos(itensVendidos) {
        try {
            const produtosSalvos = localStorage.getItem('lanchonete-produtos');
            if (!produtosSalvos) return;
            
            let produtos = JSON.parse(produtosSalvos);
            
            itensVendidos.forEach(itemVendido => {
                const produtoIndex = produtos.findIndex(p => p.id === itemVendido.id);
                
                if (produtoIndex !== -1) {
                    produtos[produtoIndex].estoque -= itemVendido.quantidade;
                    
                    if (produtos[produtoIndex].estoque < 0) {
                        produtos[produtoIndex].estoque = 0;
                    }
                }
            });
            
            localStorage.setItem('lanchonete-produtos', JSON.stringify(produtos));
            
            if (window.Sincronizador) {
                window.Sincronizador.notificarProdutosAtualizados(produtos);
            }
            
        } catch (error) {
            console.error('Erro ao atualizar estoque:', error);
        }
    }

    // ==================== FUNÇÕES DE CONTROLE DE CAIXA ====================

    if (abrirCaixaBtn) {
        abrirCaixaBtn.addEventListener('click', function() {
            estado.caixaAberto = true;
            salvarEstadoCaixa(true);
            atualizarInterfaceCaixa(true);
            mostrarMensagemStatus('Caixa aberto com sucesso!', 'sucesso');
            
            if (window.Sincronizador) {
                window.Sincronizador.notificarCaixaAberto();
            }
        });
    }

    if (fecharCaixaBtn) {
        fecharCaixaBtn.addEventListener('click', async function() {
            if (estado.vendaAtual.itens.length > 0) {
                const confirmado = await confirmarAcao('Existe uma venda em andamento. Fechar o caixa?');
                if (!confirmado) return;
            }
            
            fecharCaixa();
        });
    }

    function fecharCaixa() {
        estado.caixaAberto = false;
        salvarEstadoCaixa(false);
        atualizarInterfaceCaixa(false);
        mostrarMensagemStatus('Caixa fechado com sucesso!', 'sucesso');
        
        if (window.Sincronizador) {
            window.Sincronizador.notificarCaixaFechado();
        }
    }

    // ==================== FUNÇÕES DE BUSCA E FILTRO ====================

    // Buscar produto
    if (searchBtn) {
        searchBtn.addEventListener('click', buscarProduto);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') buscarProduto();
        });
    }

    function buscarProduto() {
        if (!searchInput) return;
        
        const termo = searchInput.value.toLowerCase().trim();
        
        if (!termo) {
            renderizarProdutos(estado.produtos);
            return;
        }
        
        const resultados = estado.produtos.filter(produto => 
            produto.codigo.includes(termo) || 
            produto.nome.toLowerCase().includes(termo)
        );
        
        renderizarProdutos(resultados);
        
        if (resultados.length === 0) {
            mostrarMensagemStatus('Nenhum produto encontrado', 'info');
        }
    }

    // Limpar busca
    function limparBusca() {
        if (searchInput) {
            searchInput.value = '';
            renderizarProdutos(estado.produtos);
            searchInput.focus();
        }
    }

    // Limpar valor recebido
    function limparValorRecebido() {
        if (valorRecebidoInput) {
            valorRecebidoInput.value = '';
            calcularTroco();
            valorRecebidoInput.focus();
        }
    }

    // ==================== FUNÇÕES DE ATALHOS DE TECLADO ====================

document.addEventListener('keydown', function(e) {
    // F8 para abrir gaveta do caixa (com impressão falsa)
    if (e.key === 'F8') {
        e.preventDefault();
        abrirGaveta();
    }
    
    // F2 para cancelar venda
    if (e.key === 'F2') {
        e.preventDefault();
        if (btnCancelar) btnCancelar.click();
    }
    
    // F1 para focar na busca
    if (e.key === 'F1') {
        e.preventDefault();
        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
    }
    
    // ESC para limpar campo
    if (e.key === 'Escape') {
        e.preventDefault();
        if (searchInput && document.activeElement === searchInput) {
            limparBusca();
        } else if (valorRecebidoInput && document.activeElement === valorRecebidoInput) {
            limparValorRecebido();
        } else if (searchInput) {
            searchInput.focus();
        }
    }
    
    // Enter para buscar quando na busca
    if (e.key === 'Enter' && searchInput && document.activeElement === searchInput && searchInput.value) {
        buscarProduto();
    }
    
    // Enter para finalizar venda quando no campo de valor
    if (e.key === 'Enter' && valorRecebidoInput && document.activeElement === valorRecebidoInput) {
        if (btnFinalizar) btnFinalizar.click();
    }
});

// Função para abrir gaveta do caixa (impressão falsa que abre o caixa)
function abrirGaveta() {
    // Criar um documento HTML simples para "impressão" falsa
    const conteudoImpressao = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Abrir Gaveta</title>
            <meta charset="UTF-8">
            <style>
                @page { size: 80mm auto; margin: 0; }
                body {
                    font-family: 'Courier New', monospace;
                    font-size: 12px;
                    width: 80mm;
                    margin: 0;
                    padding: 2mm;
                    line-height: 1.1;
                }
                .texto-centralizado { text-align: center; }
                .negrito { font-weight: bold; }
                .separador {
                    border-top: 1px dashed #000;
                    margin: 3mm 0;
                }
            </style>
        </head>
        <body>
            <div class="texto-centralizado negrito">
                LANCHONETE ESPAÇO JASMIM
            </div>
            
            <div class="separador"></div>
            
            <div class="texto-centralizado">
                <div class="negrito">COMANDO PARA ABRIR GAVETA</div>
                <div>${new Date().toLocaleString('pt-BR')}</div>
            </div>
            
            <div class="separador"></div>
            
            <div class="texto-centralizado" style="margin-top: 10mm;">
                <div>⸻⸻⸻⸻⸻⸻⸻⸻</div>
                <div style="font-size: 14px; margin: 5mm 0;">ABRINDO GAVETA...</div>
                <div>⸻⸻⸻⸻⸻⸻⸻⸻</div>
            </div>
            
            <div class="texto-centralizado" style="margin-top: 10mm; font-size: 10px;">
                Comando enviado para o caixa registrador
            </div>
        </body>
        </html>
    `;
    
    // Criar iframe para a "impressão" falsa
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:none;visibility:hidden;';
    document.body.appendChild(iframe);
    
    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
    iframeDoc.open();
    iframeDoc.write(conteudoImpressao);
    iframeDoc.close();

    // Simular impressão (mas não imprimir realmente)
    setTimeout(() => {
        // Em vez de realmente imprimir, apenas mostramos mensagem
        iframe.remove();
        
        // Mostrar mensagem de sucesso
        mostrarMensagemStatus('Comando para abrir gaveta enviado!', 'sucesso');
        
        // Som de caixa registradora (opcional)
        if (typeof window !== 'undefined') {
            try {
                // Tentar tocar um som de caixa registradora
                const audio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==');
                audio.volume = 0.3;
                audio.play().catch(() => {});
            } catch (e) {
                // Ignorar erros de áudio
            }
        }
        
        // Efeito visual para simular abertura da gaveta
        const efeitoGaveta = document.createElement('div');
        efeitoGaveta.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 100px;
            height: 100px;
            background: rgba(39, 174, 96, 0.9);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 40px;
            z-index: 10000;
            animation: pulseGaveta 1s ease-out;
        `;
        efeitoGaveta.innerHTML = '<i class="fas fa-cash-register"></i>';
        document.body.appendChild(efeitoGaveta);
        
        // Remover efeito após animação
        setTimeout(() => {
            efeitoGaveta.remove();
        }, 1000);
        
    }, 300);
}

// Adicionar animação CSS para o efeito da gaveta
if (!document.querySelector('#gaveta-styles')) {
    const style = document.createElement('style');
    style.id = 'gaveta-styles';
    style.textContent = `
        @keyframes pulseGaveta {
            0% {
                transform: translate(-50%, -50%) scale(0.5);
                opacity: 0;
            }
            50% {
                transform: translate(-50%, -50%) scale(1.2);
                opacity: 1;
            }
            100% {
                transform: translate(-50%, -50%) scale(1);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}
    // ==================== FUNÇÕES DE funcionário ====================

    // Carregar funcionários no seletor do PDV
    function carregarFuncionariosPDV() {
        const selectFuncionario = document.getElementById('funcionario-operador');
        if (!selectFuncionario) return;
        
        const funcionariosSalvos = localStorage.getItem('lanchonete-funcionarios');
        if (!funcionariosSalvos) return;
        
        const funcionarios = JSON.parse(funcionariosSalvos);
        const funcionarioAtualId = localStorage.getItem('lanchonete-funcionario-atual');
        
        selectFuncionario.innerHTML = '<option value="">Selecione o operador</option>';
        
        funcionarios.forEach(funcionario => {
            if (funcionario.ativo) {
                selectFuncionario.innerHTML += `
                    <option value="${funcionario.id}" ${funcionario.id.toString() === funcionarioAtualId ? 'selected' : ''}>
                        ${funcionario.nome} - ${funcionario.cargo}
                    </option>
                `;
            }
        });
        
        // Atualizar funcionário atual quando mudar
        selectFuncionario.addEventListener('change', function() {
            if (this.value) {
                localStorage.setItem('lanchonete-funcionario-atual', this.value);
                mostrarMensagemStatus('Funcionário definido com sucesso!', 'sucesso');
            }
        });
    }

    // ==================== FUNÇÕES DE MENSAGENS SEM POPUPS ====================

    // Mostrar mensagem de status (sem alert)
    function mostrarMensagemStatus(mensagem, tipo = 'info') {
        const mensagemAnterior = document.querySelector('.status-message');
        if (mensagemAnterior) {
            mensagemAnterior.remove();
        }
        
        const mensagemElement = document.createElement('div');
        mensagemElement.className = `status-message status-${tipo}`;
        mensagemElement.textContent = mensagem;
        
        mensagemElement.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideIn 0.3s ease-out;
            max-width: 300px;
        `;
        
        if (tipo === 'sucesso') {
            mensagemElement.style.backgroundColor = '#27ae60';
        } else if (tipo === 'erro') {
            mensagemElement.style.backgroundColor = '#e74c3c';
        } else {
            mensagemElement.style.backgroundColor = '#3498db';
        }
        
        document.body.appendChild(mensagemElement);
        
        setTimeout(() => {
            mensagemElement.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                if (mensagemElement.parentNode) {
                    mensagemElement.remove();
                }
            }, 300);
        }, 3000);
    }

    // Confirmar ação sem alert
    function confirmarAcao(mensagem) {
        return new Promise((resolve) => {
            const confirmacaoAnterior = document.querySelector('.confirmacao-overlay');
            if (confirmacaoAnterior) {
                confirmacaoAnterior.remove();
            }
            
            const overlay = document.createElement('div');
            overlay.className = 'confirmacao-overlay';
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0,0,0,0.5);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 10001;
            `;
            
            const caixa = document.createElement('div');
            caixa.style.cssText = `
                background-color: white;
                padding: 30px;
                border-radius: 10px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                text-align: center;
                max-width: 400px;
                width: 90%;
            `;
            
            caixa.innerHTML = `
                <h3 style="margin-bottom: 20px; color: #2c3e50;">${mensagem}</h3>
                <div style="display: flex; gap: 15px; justify-content: center;">
                    <button id="confirmar-sim" style="padding: 10px 25px; background-color: #27ae60; color: white; border: none; border-radius: 5px; font-weight: bold; cursor: pointer;">
                        Sim
                    </button>
                    <button id="confirmar-nao" style="padding: 10px 25px; background-color: #e74c3c; color: white; border: none; border-radius: 5px; font-weight: bold; cursor: pointer;">
                        Não
                    </button>
                </div>
            `;
            
            overlay.appendChild(caixa);
            document.body.appendChild(overlay);
            
            document.getElementById('confirmar-sim').addEventListener('click', function() {
                overlay.remove();
                resolve(true);
            });
            
            document.getElementById('confirmar-nao').addEventListener('click', function() {
                overlay.remove();
                resolve(false);
            });
            
            overlay.addEventListener('click', function(e) {
                if (e.target === overlay) {
                    overlay.remove();
                    resolve(false);
                }
            });
        });
    }

    // Resetar venda atual
    function resetarVenda() {
        estado.vendaAtual = {
            id: gerarIdVenda(),
            itens: [],
            subtotal: 0,
            desconto: 0,
            total: 0,
            formaPagamento: null,
            valorRecebido: 0,
            troco: 0
        };
        
        estado.formaPagamentoSelecionada = null;
        if (formasPagamentoBtns) {
            formasPagamentoBtns.forEach(btn => btn.classList.remove('active'));
        }
        
        const detalhesPagamento = document.getElementById('pagamento-detalhes');
        const dinheiroDetalhes = document.getElementById('dinheiro-detalhes');
        
        if (detalhesPagamento) detalhesPagamento.classList.add('hidden');
        if (dinheiroDetalhes) dinheiroDetalhes.classList.add('hidden');
        if (valorRecebidoInput) valorRecebidoInput.value = '';
        
        atualizarVenda();
    }

    // ==================== EVENTOS DOS BOTÕES ====================

    // Cancelar venda
    if (btnCancelar) {
        btnCancelar.addEventListener('click', async function() {
            if (estado.vendaAtual.itens.length === 0) return;
            
            const confirmado = await confirmarAcao('Deseja cancelar esta venda?');
            
            if (confirmado) {
                resetarVenda();
                mostrarMensagemStatus('Venda cancelada', 'info');
            }
        });
    }

    // Finalizar venda
    if (btnFinalizar) {
        btnFinalizar.addEventListener('click', finalizarVenda);
    }

    // ==================== SCROLL DO MOUSE ====================

    // Configurar scroll do mouse na área de venda atual
    if (itensVendaContainer) {
        itensVendaContainer.addEventListener('wheel', function(e) {
            this.scrollTop += e.deltaY * 0.5;
            
            if (this.scrollHeight > this.clientHeight) {
                e.preventDefault();
            }
        }, { passive: false });
    }

    // Também permitir scroll na área de produtos
    if (produtosContainer) {
        produtosContainer.addEventListener('wheel', function(e) {
            this.scrollTop += e.deltaY * 0.5;
            
            if (this.scrollHeight > this.clientHeight) {
                e.preventDefault();
            }
        }, { passive: false });
    }

    // ==================== SINCORNIZAÇÃO ====================

    // Configurar sincronização se disponível
    function configurarSincronizacao() {
        if (typeof window !== 'undefined' && window.Sincronizador) {
            window.Sincronizador.escutar(function(mensagem) {
                console.log('Mensagem recebida no PDV:', mensagem);
                
                if (mensagem.type === 'produtos-atualizados') {
                    estado.produtos = mensagem.data;
                    renderizarProdutos(estado.produtos);
                    mostrarMensagemStatus('Produtos atualizados!', 'info');
                }
            });
        }
    }

    // ==================== INICIALIZAÇÃO ====================

    function inicializarAplicacao() {
        // Primeiro: carregar estado do caixa
        const caixaAberto = carregarEstadoCaixa();
        atualizarInterfaceCaixa(caixaAberto);
        
        // Carregar funcionários no seletor
        carregarFuncionariosPDV();
        
        // Depois: carregar produtos
        carregarProdutos();
        
        // Criar filtro de categorias
        criarFiltroCategorias();
        
        configurarSincronizacao();
        
        // Focar na busca ao iniciar
        setTimeout(() => {
            if (searchInput) searchInput.focus();
        }, 500);
        
        // Adicionar botão de limpar na busca se não existir
        const searchContainer = searchInput ? searchInput.parentElement : null;
        if (searchContainer && !document.getElementById('clear-search')) {
            const clearBtn = document.createElement('button');
            clearBtn.id = 'clear-search';
            clearBtn.className = 'clear-btn';
            clearBtn.innerHTML = '<i class="fas fa-times"></i>';
            clearBtn.title = 'Limpar busca';
            clearBtn.addEventListener('click', limparBusca);
            
            clearBtn.style.cssText = `
                position: absolute;
                right: 10px;
                top: 50%;
                transform: translateY(-50%);
                background: none;
                border: none;
                color: #999;
                cursor: pointer;
                padding: 5px;
                font-size: 1.2rem;
            `;
            
            searchContainer.style.position = 'relative';
            searchInput.style.paddingRight = '35px';
            
            searchContainer.appendChild(clearBtn);
        }
    }

    inicializarAplicacao();
});