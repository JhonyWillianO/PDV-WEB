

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




// ==========================================
// SISTEMA GLOBAL MULTIUSUÁRIO
// ==========================================

function usuarioAtualPDV() {
    return JSON.parse(localStorage.getItem("usuarioLogado"));
}

function chaveUsuarioPDV(chave) {
    const user = usuarioAtualPDV();

    if (!user || !user.usuario) {
        return chave + "_default";
    }

    return chave + "_" + user.usuario;
}

const _setItemOriginal = localStorage.setItem.bind(localStorage);
const _getItemOriginal = localStorage.getItem.bind(localStorage);

// Chaves que precisam ser separadas por usuário
const chavesSeparadas = [
    "produtos",
    "categorias",
    "vendas",
    "estoque",
    "funcionarios",
    "configuracoes",
    "historico_vendas",
    "pdv_produtos",
    "pdv_vendas",
    "pdv_estoque",
    "pdv_config"
];

// Intercepta salvamento
localStorage.setItem = function(chave, valor) {

    const precisaSeparar = chavesSeparadas.some(c =>
        chave.toLowerCase().includes(c.toLowerCase())
    );

    if (precisaSeparar) {
        chave = chaveUsuarioPDV(chave);
    }

    _setItemOriginal(chave, valor);
};

// Intercepta leitura
localStorage.getItem = function(chave) {

    const precisaSeparar = chavesSeparadas.some(c =>
        chave.toLowerCase().includes(c.toLowerCase())
    );

    if (precisaSeparar) {
        chave = chaveUsuarioPDV(chave);
    }

    return _getItemOriginal(chave);
};

console.log("Sistema multiusuário carregado.");

// public/js/init.js - Inicialização de Dados

function inicializarDadosLanchonete() {
    console.log('Inicializando dados da lanchonete...');
    
    // ========== VERIFICAR E INICIALIZAR PRODUTOS ==========
    if (!localStorage.getItem('lanchonete-produtos')) {
        const produtosPadrao = [
            { 
                id: 1, 
                codigo: '001', 
                nome: 'X-Burger', 
                categoria: 'lanches', 
                preco: 12.50, 
                estoque: 15, 
                descricao: '' 
            },
            { 
                id: 2, 
                codigo: '002', 
                nome: 'X-Salada', 
                categoria: 'lanches', 
                preco: 14.00, 
                estoque: 10, 
                descricao: '' 
            },
            { 
                id: 3, 
                codigo: '003', 
                nome: 'X-Bacon', 
                categoria: 'lanches', 
                preco: 16.00, 
                estoque: 8, 
                descricao: '' 
            },
            { 
                id: 4, 
                codigo: '004', 
                nome: 'X-Tudo', 
                categoria: 'lanches', 
                preco: 22.00, 
                estoque: 5, 
                descricao: '' 
            },
            { 
                id: 5, 
                codigo: '005', 
                nome: 'Refrigerante Lata', 
                categoria: 'bebidas', 
                preco: 5.00, 
                estoque: 30, 
                descricao: '' 
            },
            { 
                id: 6, 
                codigo: '006', 
                nome: 'Suco Natural', 
                categoria: 'bebidas', 
                preco: 7.00, 
                estoque: 20, 
                descricao: '' 
            },
            { 
                id: 7, 
                codigo: '007', 
                nome: 'Água Mineral', 
                categoria: 'bebidas', 
                preco: 3.00, 
                estoque: 25, 
                descricao: '' 
            },
            { 
                id: 8, 
                codigo: '008', 
                nome: 'Sorvete', 
                categoria: 'sobremesas', 
                preco: 8.00, 
                estoque: 12, 
                descricao: '' 
            },
            { 
                id: 9, 
                codigo: '009', 
                nome: 'Brownie', 
                categoria: 'sobremesas', 
                preco: 6.50, 
                estoque: 10, 
                descricao: '' 
            },
            { 
                id: 10, 
                codigo: '010', 
                nome: 'Milk Shake', 
                categoria: 'sobremesas', 
                preco: 10.00, 
                estoque: 8, 
                descricao: '' 
            }
        ];
        
        localStorage.setItem('lanchonete-produtos', JSON.stringify(produtosPadrao));
        console.log('✅ Produtos padrão criados:', produtosPadrao.length);
    }
    
    // ========== VERIFICAR E INICIALIZAR CATEGORIAS ==========
    if (!localStorage.getItem('lanchonete-categorias')) {
        const categoriasPadrao = [
            { id: 'lanches', nome: 'Lanches', descricao: 'Sanduíches e lanches' },
            { id: 'bebidas', nome: 'Bebidas', descricao: 'Bebidas em geral' },
            { id: 'sobremesas', nome: 'Sobremesas', descricao: 'Doces e sobremesas' },
            { id: 'outros', nome: 'Outros', descricao: 'Outros produtos' }
        ];
        
        localStorage.setItem('lanchonete-categorias', JSON.stringify(categoriasPadrao));
        console.log('✅ Categorias padrão criadas:', categoriasPadrao.length);
    }
    
    // ========== VERIFICAR E INICIALIZAR FUNCIONÁRIOS ==========
    if (!localStorage.getItem('lanchonete-funcionarios')) {
        const funcionariosPadrao = [
            {
                id: 1,
                nome: 'João Silva',
                cargo: 'Atendente',
                telefone: '(11) 99999-9999',
                email: 'joao@lanchonete.com',
                ativo: true,
                usuario: 'joao',
                senha: '123456'
            },
            {
                id: 2,
                nome: 'Maria Santos',
                cargo: 'Gerente',
                telefone: '(11) 98888-8888',
                email: 'maria@lanchonete.com',
                ativo: true,
                usuario: 'maria',
                senha: '123456'
            }
        ];
        
        localStorage.setItem('lanchonete-funcionarios', JSON.stringify(funcionariosPadrao));
        console.log('✅ Funcionários padrão criados:', funcionariosPadrao.length);
    }
    
    // ========== VERIFICAR E INICIALIZAR VENDAS ==========
    if (!localStorage.getItem('lanchonete-vendas')) {
        localStorage.setItem('lanchonete-vendas', JSON.stringify([]));
        console.log('✅ Histórico de vendas inicializado');
    }
    
    // ========== VERIFICAR E INICIALIZAR CONFIGURAÇÕES ==========
    if (!localStorage.getItem('lanchonete-config')) {
        const configPadrao = {
            nome: 'Lanchonete Espaço Jasmim',
            cnpj: '12.345.678/0001-99',
            endereco: 'Rua Principal, 123 - Centro',
            telefone: '(11) 9999-9999',
            email: 'contato@lanchoneteespacojasmim.com',
            taxaCartao: 2.5,
            imprimirAuto: 'nao',
            horarioFuncionamento: 'Segunda a Sábado: 10h às 22h | Domingo: 11h às 20h',
            mensagemNota: 'Obrigado pela preferência! Volte sempre!'
        };
        
        localStorage.setItem('lanchonete-config', JSON.stringify(configPadrao));
        console.log('✅ Configurações padrão criadas');
    }
    
    // ========== VERIFICAR E INICIALIZAR CAIXA ==========
    if (!localStorage.getItem('lanchonete-caixa-status')) {
        localStorage.setItem('lanchonete-caixa-status', 'aberto');
        console.log('✅ Status do caixa inicializado');
    }
    
    // ========== VERIFICAR E INICIALIZAR BACKUP ==========
    if (!localStorage.getItem('lanchonete-backup')) {
        const backupInicial = {
            produtos: JSON.parse(localStorage.getItem('lanchonete-produtos') || '[]'),
            categorias: JSON.parse(localStorage.getItem('lanchonete-categorias') || '[]'),
            funcionarios: JSON.parse(localStorage.getItem('lanchonete-funcionarios') || '[]'),
            vendas: JSON.parse(localStorage.getItem('lanchonete-vendas') || '[]'),
            config: JSON.parse(localStorage.getItem('lanchonete-config') || '{}'),
            caixaStatus: localStorage.getItem('lanchonete-caixa-status'),
            dataBackup: new Date().toISOString()
        };
        
        localStorage.setItem('lanchonete-backup', JSON.stringify(backupInicial));
        console.log('✅ Backup inicial criado');
    }
    
    console.log('✅ Dados da lanchonete inicializados com sucesso!');
    
    // Verificar dados
    const produtos = JSON.parse(localStorage.getItem('lanchonete-produtos') || '[]');
    const categorias = JSON.parse(localStorage.getItem('lanchonete-categorias') || '[]');
    const funcionarios = JSON.parse(localStorage.getItem('lanchonete-funcionarios') || '[]');
    const vendas = JSON.parse(localStorage.getItem('lanchonete-vendas') || '[]');
    const config = JSON.parse(localStorage.getItem('lanchonete-config') || '{}');
    
    console.log('📊 Resumo dos dados:');
    console.log(`   Produtos: ${produtos.length}`);
    console.log(`   Categorias: ${categorias.length}`);
    console.log(`   Funcionários: ${funcionarios.length}`);
    console.log(`   Vendas: ${vendas.length}`);
    console.log(`   Configurações: ${Object.keys(config).length} itens`);
}

// ========== VERIFICAR E INICIALIZAR CONFIGURAÇÕES DE LIMPEZA ==========
if (!localStorage.getItem('lanchonete-config-limpeza')) {
    const configLimpezaPadrao = {
        limparAutomatico: true,
        diasManter: 90, // 3 meses
        limiteVendas: 1000,
        manterBackup: true,
        ultimaLimpeza: null
    };
    
    localStorage.setItem('lanchonete-config-limpeza', JSON.stringify(configLimpezaPadrao));
    console.log('✅ Configurações de limpeza padrão criadas');
}

console.log('✅ Dados da lanchonete inicializados com sucesso!');

// Executar verificação de limpeza automática ao iniciar
setTimeout(() => {
    const configSalva = localStorage.getItem('lanchonete-config-limpeza');
    if (configSalva) {
        const config = JSON.parse(configSalva);
        if (config.limparAutomatico) {
            console.log('🔄 Verificando limpeza automática...');
            // A limpeza será executada pela gestao.js
        }
    }
}, 2000);

// Executar quando a página carregar
document.addEventListener('DOMContentLoaded', function() {
    try {
        inicializarDadosLanchonete();
    } catch (error) {
        console.error('❌ Erro ao inicializar dados:', error);
        alert('Erro ao inicializar dados do sistema. Por favor, recarregue a página.');
    }
});