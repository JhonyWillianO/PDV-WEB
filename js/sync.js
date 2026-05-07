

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


// public/js/sync.js - Sistema de Sincronização

class SincronizadorLanchonete {
    constructor() {
        this.canal = null;
        this.inicializar();
    }
    
    inicializar() {
        if (typeof BroadcastChannel !== 'undefined') {
            try {
                this.canal = new BroadcastChannel('lanchonete-updates');
                console.log('Sincronizador inicializado com sucesso');
            } catch (error) {
                console.error('Erro ao inicializar sincronizador:', error);
            }
        } else {
            console.warn('BroadcastChannel não suportado pelo navegador');
        }
    }
    
// Adicione estas funções na classe SincronizadorLanchonete:

// Notificar que o caixa foi aberto
notificarCaixaAberto() {
    if (this.canal) {
        try {
            this.canal.postMessage({
                type: 'caixa-aberto',
                timestamp: new Date().toISOString()
            });
            console.log('Caixa aberto notificado');
        } catch (error) {
            console.error('Erro ao notificar caixa aberto:', error);
        }
    }
}

// Notificar que o caixa foi fechado
notificarCaixaFechado() {
    if (this.canal) {
        try {
            this.canal.postMessage({
                type: 'caixa-fechado',
                timestamp: new Date().toISOString()
            });
            console.log('Caixa fechado notificado');
        } catch (error) {
            console.error('Erro ao notificar caixa fechado:', error);
        }
    }
}

    // Notificar sobre nova venda
    notificarNovaVenda(venda) {
        if (this.canal) {
            try {
                this.canal.postMessage({
                    type: 'venda-realizada',
                    data: venda,
                    timestamp: new Date().toISOString()
                });
                console.log('Nova venda notificada:', venda.id);
            } catch (error) {
                console.error('Erro ao notificar nova venda:', error);
            }
        }
    }
    
    // Notificar sobre atualização de produtos
    notificarProdutosAtualizados(produtos) {
        if (this.canal) {
            try {
                this.canal.postMessage({
                    type: 'produtos-atualizados',
                    data: produtos,
                    timestamp: new Date().toISOString()
                });
                console.log('Produtos atualizados notificados:', produtos.length);
            } catch (error) {
                console.error('Erro ao notificar produtos atualizados:', error);
            }
        }
    }
    
    // Notificar sobre atualização de configurações
    notificarConfigAtualizada(config) {
        if (this.canal) {
            try {
                this.canal.postMessage({
                    type: 'config-atualizada',
                    data: config,
                    timestamp: new Date().toISOString()
                });
                console.log('Configurações atualizadas notificadas');
            } catch (error) {
                console.error('Erro ao notificar configurações atualizadas:', error);
            }
        }
    }
    
    // Escutar por atualizações
    escutar(callback) {
        if (this.canal) {
            this.canal.onmessage = function(event) {
                try {
                    callback(event.data);
                } catch (error) {
                    console.error('Erro ao processar mensagem:', error);
                }
            };
            console.log('Escutando por atualizações...');
        } else {
            console.warn('Não é possível escutar atualizações (canal não disponível)');
        }
    }
    
    // Fechar canal
    fechar() {
        if (this.canal) {
            this.canal.close();
            this.canal = null;
        }
    }
}

// Criar instância global se não existir
if (typeof window !== 'undefined' && !window.Sincronizador) {
    window.Sincronizador = new SincronizadorLanchonete();
}



// ================================
// CONFIGURAÇÃO INDIVIDUAL POR USUÁRIO
// ================================

function obterUsuarioAtualSistema() {
    return JSON.parse(localStorage.getItem("usuarioLogado"));
}

function chaveConfiguracaoUsuario() {
    const usuario = obterUsuarioAtualSistema();

    if (!usuario || !usuario.usuario) {
        return "config_padrao";
    }

    return "config_usuario_" + usuario.usuario;
}

document.addEventListener("DOMContentLoaded", () => {

    carregarConfiguracoesUsuario();

    const btnSalvar = document.getElementById("salvar-config");

    if(btnSalvar){
        btnSalvar.addEventListener("click", () => {
            salvarConfiguracoesUsuario();
        });
    }
});

function salvarConfiguracoesUsuario(){

    const config = {
        nome: document.getElementById("nome-lanchonete")?.value || "",
        cnpj: document.getElementById("cnpj-lanchonete")?.value || "",
        endereco: document.getElementById("endereco-lanchonete")?.value || "",
        telefone: document.getElementById("telefone-lanchonete")?.value || "",
        email: document.getElementById("email-lanchonete")?.value || "",
        taxa: document.getElementById("taxa-cartao")?.value || "",
        imprimir: document.getElementById("imprimir-auto")?.value || "",
        horario: document.getElementById("horario-funcionamento")?.value || "",
        mensagem: document.getElementById("mensagem-nota")?.value || ""
    };

    localStorage.setItem(
        chaveConfiguracaoUsuario(),
        JSON.stringify(config)
    );

    alert("Configurações salvas apenas para este usuário.");
}

function carregarConfiguracoesUsuario(){

    const usuario = obterUsuarioAtualSistema();

    if(!usuario) return;

    const dados = localStorage.getItem(chaveConfiguracaoUsuario());

    if(dados){

        const config = JSON.parse(dados);

        if(document.getElementById("nome-lanchonete"))
            document.getElementById("nome-lanchonete").value = config.nome || "";

        if(document.getElementById("cnpj-lanchonete"))
            document.getElementById("cnpj-lanchonete").value = config.cnpj || "";

        if(document.getElementById("endereco-lanchonete"))
            document.getElementById("endereco-lanchonete").value = config.endereco || "";

        if(document.getElementById("telefone-lanchonete"))
            document.getElementById("telefone-lanchonete").value = config.telefone || "";

        if(document.getElementById("email-lanchonete"))
            document.getElementById("email-lanchonete").value = config.email || "";

        if(document.getElementById("taxa-cartao"))
            document.getElementById("taxa-cartao").value = config.taxa || "";

        if(document.getElementById("imprimir-auto"))
            document.getElementById("imprimir-auto").value = config.imprimir || "nao";

        if(document.getElementById("horario-funcionamento"))
            document.getElementById("horario-funcionamento").value = config.horario || "";

        if(document.getElementById("mensagem-nota"))
            document.getElementById("mensagem-nota").value = config.mensagem || "";

    } else {

        // Primeiro acesso usa dados do cadastro

        if(document.getElementById("nome-lanchonete"))
            document.getElementById("nome-lanchonete").value = usuario.comercio || "";

        if(document.getElementById("cnpj-lanchonete"))
            document.getElementById("cnpj-lanchonete").value = usuario.cnpj || "";

        if(document.getElementById("telefone-lanchonete"))
            document.getElementById("telefone-lanchonete").value = usuario.telefone || "";

        if(document.getElementById("email-lanchonete"))
            document.getElementById("email-lanchonete").value = usuario.gmail || "";
    }
}

