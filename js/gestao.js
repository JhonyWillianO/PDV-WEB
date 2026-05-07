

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


// ==================== CONFIGURAÇÃO INICIAL ====================
document.addEventListener("DOMContentLoaded", () => {
  // Cache de elementos DOM
  const DOM = {
    dataHora: document.getElementById("data-hora"),
    menuBtns: document.querySelectorAll(".menu-btn"),
    paineis: document.querySelectorAll(".painel-conteudo"),
    modals: {
      produto: document.getElementById("modal-produto"),
      categoria: document.getElementById("modal-categoria"),
      funcionario: document.getElementById("modal-funcionario"),
      limpeza: document.getElementById("modal-limpeza")
    },
    forms: {
      produto: document.getElementById("form-produto"),
      categoria: document.getElementById("form-categoria"),
      funcionario: document.getElementById("form-funcionario")
    },
    listas: {
      produtos: document.getElementById("lista-produtos"),
      funcionarios: document.getElementById("lista-funcionarios"),
      vendas: document.getElementById("lista-vendas")
    },
    elementos: {
      novoProduto: document.getElementById("novo-produto"),
      novaCategoria: document.getElementById("nova-categoria"),
      novoFuncionario: document.getElementById("novo-funcionario"),
      filtroPeriodo: document.getElementById("filtro-periodo"),
      limparVendas: document.getElementById("limpar-vendas"),
      configLimpeza: document.getElementById("config-limpeza"),
      btnSalvarTudo: document.getElementById("salvar-tudo"),
      btnSalvarConfig: document.getElementById("salvar-config"),
      btnSalvarFuncionarioAtual: document.getElementById("salvar-funcionario-atual"),
      funcionarioAtual: document.getElementById("funcionario-atual"),
      categoriasGrid: document.querySelector(".categorias-grid")
    }
  };

  // Estado da aplicação
  const estado = {
    produtos: [],
    categorias: [],
    funcionarios: [],
    vendas: [],
    editando: {
      produto: null,
      categoria: null,
      funcionario: null
    }
  };

  // ==================== INICIALIZAÇÃO ====================
  function inicializar() {
    atualizarDataHora();
    carregarDados();
    configurarEventos();
    configurarSincronizacao();
    verificarCaixaAberto();
    atualizarSelectFuncionarioAtual();

    setInterval(atualizarDataHora, 1000);
  }

  function atualizarDataHora() {
    if (!DOM.dataHora) return;
    const agora = new Date();
    DOM.dataHora.textContent = `${agora.toLocaleDateString("pt-BR")} ${agora.toLocaleTimeString("pt-BR")}`;
  }

  function carregarDados() {
    estado.produtos = carregarLocalStorage("lanchonete-produtos") || criarProdutosPadrao();
    estado.categorias = carregarLocalStorage("lanchonete-categorias") || criarCategoriasPadrao();
    estado.funcionarios = carregarLocalStorage("lanchonete-funcionarios") || criarFuncionariosPadrao();
    estado.vendas = carregarLocalStorage("lanchonete-vendas") || [];

    // CORREÇÃO CRÍTICA: Garantir que todas as vendas tenham data válida
    estado.vendas = estado.vendas.map(venda => {
      // Se não tem data ou data é inválida, usar data atual
      if (!venda.data || venda.data === "Invalid Date" || venda.data === "undefined") {
        venda.data = new Date();
      }
      // Se data é string, converter para objeto Date
      if (typeof venda.data === 'string') {
        venda.data = new Date(venda.data);
      }
      // Se ainda não for objeto Date válido, usar data atual
      if (!(venda.data instanceof Date) || isNaN(venda.data.getTime())) {
        venda.data = new Date();
      }
      
      // Garantir que tenha número válido
      if (!venda.numero || venda.numero === "undefined") {
        venda.numero = gerarNumeroVenda(venda.data);
        venda.id = venda.numero;
      }
      
      return venda;
    });

    renderizarProdutos();
    renderizarCategorias();
    renderizarFuncionarios();
    renderizarVendas();
    atualizarEstatisticas();
    atualizarTamanhoVendas();
    carregarConfiguracoes();
  }

  // ==================== FUNÇÕES DE ARMAZENAMENTO ====================
  function carregarLocalStorage(chave) {
    const dados = localStorage.getItem(chave);
    try {
      return dados ? JSON.parse(dados) : null;
    } catch (error) {
      console.error(`Erro ao carregar ${chave}:`, error);
      return null;
    }
  }

  function salvarLocalStorage(chave, dados) {
    try {
      localStorage.setItem(chave, JSON.stringify(dados));
      console.log(`${chave} salvo:`, dados.length);
      return true;
    } catch (error) {
      console.error(`Erro ao salvar ${chave}:`, error);
      mostrarMensagem("Erro ao salvar dados!", "erro");
      return false;
    }
  }

  // ==================== FUNÇÕES DE CONFIGURAÇÃO ====================
  function carregarConfiguracoes() {
    const config = carregarLocalStorage("lanchonete-config");
    if (!config) return;

    const campos = [
      "nome-lanchonete",
      "cnpj-lanchonete",
      "endereco-lanchonete",
      "telefone-lanchonete",
      "email-lanchonete",
      "taxa-cartao",
      "imprimir-auto",
      "horario-funcionamento",
      "mensagem-nota"
    ];

    campos.forEach((campoId) => {
      const elemento = document.getElementById(campoId);
      if (elemento && config[campoId.replace("-lanchonete", "")] !== undefined) {
        elemento.value = config[campoId.replace("-lanchonete", "")];
      }
    });
  }

  function obterConfiguracao() {
    return carregarLocalStorage("lanchonete-config") || {};
  }

  function salvarConfiguracoes() {
    const config = {
      nome: document.getElementById("nome-lanchonete")?.value || "",
      cnpj: document.getElementById("cnpj-lanchonete")?.value || "",
      endereco: document.getElementById("endereco-lanchonete")?.value || "",
      telefone: document.getElementById("telefone-lanchonete")?.value || "",
      email: document.getElementById("email-lanchonete")?.value || "",
      taxaCartao: parseFloat(document.getElementById("taxa-cartao")?.value) || 0,
      imprimirAuto: document.getElementById("imprimir-auto")?.value || "nao",
      horarioFuncionamento: document.getElementById("horario-funcionamento")?.value || "",
      mensagemNota: document.getElementById("mensagem-nota")?.value || ""
    };
    
    if (salvarLocalStorage("lanchonete-config", config)) {
      mostrarMensagem("Configurações salvas!", "sucesso");
    }
  }

  // ==================== FUNCIONÁRIO ATUAL ====================
  function atualizarSelectFuncionarioAtual() {
    if (!DOM.elementos.funcionarioAtual) return;

    const funcionarioAtualId = localStorage.getItem("lanchonete-funcionario-atual");

    DOM.elementos.funcionarioAtual.innerHTML = '<option value="">Selecione um funcionário</option>';

    estado.funcionarios.forEach((funcionario) => {
      if (funcionario.ativo) {
        DOM.elementos.funcionarioAtual.innerHTML += `
          <option value="${funcionario.id}" ${funcionario.id == funcionarioAtualId ? "selected" : ""}>
            ${funcionario.nome} - ${funcionario.cargo}
          </option>
        `;
      }
    });
  }

  function salvarFuncionarioAtual() {
    if (!DOM.elementos.funcionarioAtual) return;

    const funcionarioId = DOM.elementos.funcionarioAtual.value;
    if (funcionarioId) {
      localStorage.setItem("lanchonete-funcionario-atual", funcionarioId);
      mostrarMensagem("Funcionário atual definido com sucesso!", "sucesso");
    } else {
      mostrarMensagem("Selecione um funcionário!", "erro");
    }
  }

  // ==================== DADOS PADRÃO ====================
  function criarProdutosPadrao() {
    const produtos = [
      {
        id: 1,
        codigo: "001",
        nome: "X-Burger",
        categoria: "lanches",
        preco: 12.5,
        estoque: 15
      },
      {
        id: 2,
        codigo: "002",
        nome: "X-Salada",
        categoria: "lanches",
        preco: 14.0,
        estoque: 10
      },
      {
        id: 3,
        codigo: "003",
        nome: "X-Bacon",
        categoria: "lanches",
        preco: 16.0,
        estoque: 8
      },
      {
        id: 4,
        codigo: "004",
        nome: "X-Tudo",
        categoria: "lanches",
        preco: 22.0,
        estoque: 5
      },
      {
        id: 5,
        codigo: "005",
        nome: "Refrigerante Lata",
        categoria: "bebidas",
        preco: 5.0,
        estoque: 30
      }
    ];
    salvarLocalStorage("lanchonete-produtos", produtos);
    return produtos;
  }

  function criarCategoriasPadrao() {
    const categorias = [
      { id: "lanches", nome: "Lanches", descricao: "Sanduíches e lanches" },
      { id: "bebidas", nome: "Bebidas", descricao: "Bebidas em geral" },
      { id: "sobremesas", nome: "Sobremesas", descricao: "Doces e sobremesas" },
      { id: "outros", nome: "Outros", descricao: "Outros produtos" }
    ];
    salvarLocalStorage("lanchonete-categorias", categorias);
    return categorias;
  }

  function criarFuncionariosPadrao() {
    const funcionarios = [
      {
        id: 1,
        nome: "João Silva",
        cargo: "Atendente",
        telefone: "(11) 99999-9999",
        email: "joao@lanchonete.com",
        ativo: true,
        usuario: "joao",
        senha: "123456"
      },
      {
        id: 2,
        nome: "Maria Santos",
        cargo: "Gerente",
        telefone: "(11) 98888-8888",
        email: "maria@lanchonete.com",
        ativo: true,
        usuario: "maria",
        senha: "123456"
      }
    ];
    salvarLocalStorage("lanchonete-funcionarios", funcionarios);
    return funcionarios;
  }

  // ==================== GERAR NÚMERO DE VENDA ====================
  function gerarNumeroVenda(data) {
    const d = new Date(data);
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    const hora = String(d.getHours()).padStart(2, '0');
    const minuto = String(d.getMinutes()).padStart(2, '0');
    const segundo = String(d.getSeconds()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    
    return `${ano}${mes}${dia}${hora}${minuto}${segundo}${random}`;
  }

  // ==================== CONFIGURAR BOTÕES DE FECHAR MODAIS ====================
  function configurarBotoesFecharModais() {
    // Fechar modal produto
    const btnCancelarProduto = document.getElementById('btn-cancelar-produto');
    const btnFecharProduto = document.querySelector('#modal-produto .close-modal');
    
    if (btnCancelarProduto) {
      btnCancelarProduto.addEventListener('click', () => fecharModal('modal-produto'));
    }
    if (btnFecharProduto) {
      btnFecharProduto.addEventListener('click', () => fecharModal('modal-produto'));
    }
    
    // Fechar modal categoria
    const btnCancelarCategoria = document.getElementById('btn-cancelar-categoria');
    const btnFecharCategoria = document.querySelector('#modal-categoria .close-modal');
    
    if (btnCancelarCategoria) {
      btnCancelarCategoria.addEventListener('click', () => fecharModal('modal-categoria'));
    }
    if (btnFecharCategoria) {
      btnFecharCategoria.addEventListener('click', () => fecharModal('modal-categoria'));
    }
    
    // Fechar modal funcionário
    const btnCancelarFuncionario = document.getElementById('btn-cancelar-funcionario');
    const btnFecharFuncionario = document.querySelector('#modal-funcionario .close-modal');
    
    if (btnCancelarFuncionario) {
      btnCancelarFuncionario.addEventListener('click', () => fecharModal('modal-funcionario'));
    }
    if (btnFecharFuncionario) {
      btnFecharFuncionario.addEventListener('click', () => fecharModal('modal-funcionario'));
    }
    
    // Fechar modal limpeza
    const btnCancelarLimpeza = document.getElementById('btn-cancelar-limpeza');
    const btnFecharLimpeza = document.querySelector('#modal-limpeza .close-modal');
    
    if (btnCancelarLimpeza) {
      btnCancelarLimpeza.addEventListener('click', () => fecharModal('modal-limpeza'));
    }
    if (btnFecharLimpeza) {
      btnFecharLimpeza.addEventListener('click', () => fecharModal('modal-limpeza'));
    }
    
    // Fechar ao clicar fora do modal
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          fecharModal(modal.id);
        }
      });
    });
    
    // Fechar ao pressionar ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const modalAberto = document.querySelector('.modal:not(.hidden)');
        if (modalAberto) {
          fecharModal(modalAberto.id);
        }
      }
    });
  }

  // ==================== EVENTOS ====================
  function configurarEventos() {
    // Navegação
    DOM.menuBtns.forEach((btn) => {
      btn.addEventListener("click", () => mostrarPainel(btn.dataset.panel));
    });

    // Botões de novo item
    if (DOM.elementos.novoProduto) {
      DOM.elementos.novoProduto.addEventListener("click", () => abrirModalProduto());
    }
    if (DOM.elementos.novaCategoria) {
      DOM.elementos.novaCategoria.addEventListener("click", () => abrirModalCategoria());
    }
    if (DOM.elementos.novoFuncionario) {
      DOM.elementos.novoFuncionario.addEventListener("click", () => abrirModalFuncionario());
    }

    // Filtro de vendas
    if (DOM.elementos.filtroPeriodo) {
      DOM.elementos.filtroPeriodo.addEventListener("change", () => {
        renderizarVendas(DOM.elementos.filtroPeriodo.value);
        atualizarEstatisticas(DOM.elementos.filtroPeriodo.value);
      });
    }

    // Botões salvar modais
    if (document.getElementById("btn-salvar-produto")) {
      document.getElementById("btn-salvar-produto").addEventListener("click", salvarProduto);
    }
    if (document.getElementById("btn-salvar-categoria")) {
      document.getElementById("btn-salvar-categoria").addEventListener("click", salvarCategoria);
    }
    if (document.getElementById("btn-salvar-funcionario")) {
      document.getElementById("btn-salvar-funcionario").addEventListener("click", salvarFuncionario);
    }

    // Botões fechar modais dinâmicos (criados manualmente)
    document.addEventListener("click", function (e) {
      // Botões de fechar modais dinâmicos
      if (e.target.closest(".btn-fechar")) {
        const modal = e.target.closest(".modal");
        if (modal) {
          modal.classList.add("hidden");
          setTimeout(() => {
            if (modal && modal.parentNode) {
              modal.parentNode.removeChild(modal);
            }
          }, 300);
        }
      }
    });

    // Salvar tudo e configurações
    if (DOM.elementos.btnSalvarTudo) {
      DOM.elementos.btnSalvarTudo.addEventListener("click", salvarTodosDados);
    }
    if (DOM.elementos.btnSalvarConfig) {
      DOM.elementos.btnSalvarConfig.addEventListener("click", salvarConfiguracoes);
    }
    if (DOM.elementos.btnSalvarFuncionarioAtual) {
      DOM.elementos.btnSalvarFuncionarioAtual.addEventListener("click", salvarFuncionarioAtual);
    }

    // Limpeza de vendas
    if (DOM.elementos.limparVendas) {
      DOM.elementos.limparVendas.addEventListener("click", limparVendasAntigas);
    }
    if (DOM.elementos.configLimpeza) {
      DOM.elementos.configLimpeza.addEventListener("click", abrirModalLimpeza);
    }
    if (document.getElementById("btn-salvar-limpeza")) {
      document.getElementById("btn-salvar-limpeza").addEventListener("click", salvarConfiguracaoLimpeza);
    }

    // Botões do histórico de vendas
    document.addEventListener("click", function (e) {
      // Botões de visualizar no histórico
      if (e.target.closest(".btn-visualizar")) {
        const btn = e.target.closest(".btn-visualizar");
        const vendaId = btn.dataset.id;
        visualizarVendaDetalhada(vendaId);
      }

      // Botões de excluir no histórico
      if (e.target.closest(".btn-excluir-venda")) {
        const btn = e.target.closest(".btn-excluir-venda");
        const vendaId = btn.dataset.id;
        excluirVenda(vendaId);
      }

      // Botões de imprimir no histórico
      if (e.target.closest(".btn-imprimir-venda")) {
        const btn = e.target.closest(".btn-imprimir-venda");
        const vendaId = btn.dataset.id;
        imprimirNota(vendaId);
      }
    });

    // Botão imprimir relatório
    if (document.getElementById("imprimir-relatorio")) {
      document.getElementById("imprimir-relatorio").addEventListener("click", imprimirRelatorioCompleto);
    }

    // Configurar botões de fechar modais
    configurarBotoesFecharModais();
  }

  // ==================== NAVEGAÇÃO ====================
  function mostrarPainel(panelId) {
    // Atualizar botões do menu
    DOM.menuBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.panel === panelId);
    });

    // Mostrar painel correspondente
    DOM.paineis.forEach((painel) => {
      painel.classList.toggle("active", painel.id === `painel-${panelId}`);
    });
  }

  // ==================== MODAIS ====================
  function abrirModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove("hidden");
  }

  function fecharModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add("hidden");
      limparFormulario(modalId);
      estado.editando = { produto: null, categoria: null, funcionario: null };
    }
  }

  function limparFormulario(modalId) {
    const forms = {
      "modal-produto": DOM.forms.produto,
      "modal-categoria": DOM.forms.categoria,
      "modal-funcionario": DOM.forms.funcionario
    };
    if (forms[modalId]) forms[modalId].reset();
  }

  function abrirModalLimpeza() {
    // Atualizar informações
    const vendasAtuais = document.getElementById("vendas-atuais-count");
    const tamanhoAtual = document.getElementById("tamanho-atual");
    if (vendasAtuais) vendasAtuais.textContent = estado.vendas.length;
    if (tamanhoAtual) {
      const tamanho = JSON.stringify(estado.vendas).length;
      tamanhoAtual.textContent = formatarBytes(tamanho);
    }
    
    abrirModal("modal-limpeza");
  }

  function salvarConfiguracaoLimpeza() {
    const config = {
      limparAutomatico: document.getElementById("limpar-automatico")?.checked || false,
      diasManterVendas: parseInt(document.getElementById("dias-manter-vendas")?.value) || 90,
      limiteVendas: parseInt(document.getElementById("limite-vendas")?.value) || 1000,
      manterBackup: document.getElementById("manter-backup")?.checked || true
    };
    
    localStorage.setItem("lanchonete-config-limpeza", JSON.stringify(config));
    mostrarMensagem("Configurações de limpeza salvas!", "sucesso");
    fecharModal("modal-limpeza");
  }

  // ==================== PRODUTOS ====================
  function renderizarProdutos() {
    if (!DOM.listas.produtos) return;

    if (estado.produtos.length === 0) {
      DOM.listas.produtos.innerHTML = '<tr><td colspan="6" class="texto-vazio">Nenhum produto cadastrado</td></tr>';
      return;
    }

    DOM.listas.produtos.innerHTML = estado.produtos.map((produto) => `
      <tr>
        <td>${produto.codigo}</td>
        <td>${produto.nome}</td>
        <td>${formatarCategoria(produto.categoria)}</td>
        <td>R$ ${produto.preco.toFixed(2)}</td>
        <td>${produto.estoque}</td>
        <td>
          <button class="btn-acao-tabela btn-editar" data-id="${produto.id}" title="Editar">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn-acao-tabela btn-excluir" data-id="${produto.id}" title="Excluir">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>
    `).join("");

    // Eventos para botões
    DOM.listas.produtos.querySelectorAll(".btn-editar").forEach((btn) => {
      btn.addEventListener("click", () => editarProduto(parseInt(btn.dataset.id)));
    });

    DOM.listas.produtos.querySelectorAll(".btn-excluir").forEach((btn) => {
      btn.addEventListener("click", () => excluirProduto(parseInt(btn.dataset.id)));
    });
  }

  function formatarCategoria(categoriaId) {
    const categoria = estado.categorias.find((c) => c.id === categoriaId);
    return categoria ? categoria.nome : categoriaId;
  }

  function abrirModalProduto(produto = null) {
    const titulo = document.getElementById("modal-produto-titulo");
    const selectCategoria = document.getElementById("produto-categoria");

    if (selectCategoria) {
      selectCategoria.innerHTML = '<option value="">Selecione uma categoria</option>' +
        estado.categorias.map((c) => `<option value="${c.id}">${c.nome}</option>`).join("");
    }

    if (produto) {
      titulo.textContent = "Editar Produto";
      estado.editando.produto = produto;

      document.getElementById("produto-codigo").value = produto.codigo;
      document.getElementById("produto-nome").value = produto.nome;
      document.getElementById("produto-categoria").value = produto.categoria;
      document.getElementById("produto-preco").value = produto.preco;
      document.getElementById("produto-estoque").value = produto.estoque;
      document.getElementById("produto-descricao").value = produto.descricao || "";
    } else {
      titulo.textContent = "Novo Produto";
      if (DOM.forms.produto) DOM.forms.produto.reset();
    }

    abrirModal("modal-produto");
  }

  async function salvarProduto() {
    if (!validarFormulario("produto")) return;

    const produto = {
      id: estado.editando.produto ? estado.editando.produto.id : gerarNovoId(estado.produtos),
      codigo: document.getElementById("produto-codigo").value.trim(),
      nome: document.getElementById("produto-nome").value.trim(),
      categoria: document.getElementById("produto-categoria").value,
      preco: parseFloat(document.getElementById("produto-preco").value),
      estoque: parseInt(document.getElementById("produto-estoque").value) || 0,
      descricao: document.getElementById("produto-descricao")?.value || ""
    };

    // Validar código único
    if (!estado.editando.produto && estado.produtos.some((p) => p.codigo === produto.codigo)) {
      mostrarMensagem("Já existe um produto com este código!", "erro");
      return;
    }

    if (estado.editando.produto) {
      const index = estado.produtos.findIndex((p) => p.id === estado.editando.produto.id);
      if (index !== -1) estado.produtos[index] = produto;
    } else {
      estado.produtos.push(produto);
    }

    salvarLocalStorage("lanchonete-produtos", estado.produtos);
    renderizarProdutos();
    fecharModal("modal-produto");
    mostrarMensagem(estado.editando.produto ? "Produto atualizado!" : "Produto adicionado!", "sucesso");
  }

  function editarProduto(id) {
    const produto = estado.produtos.find((p) => p.id === id);
    if (produto) abrirModalProduto(produto);
  }

  async function excluirProduto(id) {
    const produto = estado.produtos.find((p) => p.id === id);
    if (!produto) return;

    const confirmado = await confirmarAcao(`Excluir produto "${produto.nome}"?`);
    if (!confirmado) return;

    estado.produtos = estado.produtos.filter((p) => p.id !== id);
    salvarLocalStorage("lanchonete-produtos", estado.produtos);
    renderizarProdutos();
    mostrarMensagem("Produto excluído!", "sucesso");
  }

  // ==================== CATEGORIAS ====================
  function renderizarCategorias() {
    const grid = document.querySelector(".categorias-grid");
    if (!grid) return;

    if (estado.categorias.length === 0) {
      grid.innerHTML = '<div class="vazio-categorias">Nenhuma categoria cadastrada</div>';
      return;
    }

    grid.innerHTML = estado.categorias.map((categoria) => `
      <div class="categoria-card">
        <div class="categoria-info">
          <h4>${categoria.nome}</h4>
          <p>${categoria.descricao || "Sem descrição"}</p>
          <div class="categoria-stats">
            <span>ID: ${categoria.id}</span>
            <span>Produtos: ${estado.produtos.filter((p) => p.categoria === categoria.id).length}</span>
          </div>
        </div>
        <div class="categoria-acoes">
          <button class="btn-acao-tabela btn-editar" data-id="${categoria.id}">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn-acao-tabela btn-excluir" data-id="${categoria.id}">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    `).join("");

    // Eventos
    grid.querySelectorAll(".btn-editar").forEach((btn) => {
      btn.addEventListener("click", () => editarCategoria(btn.dataset.id));
    });

    grid.querySelectorAll(".btn-excluir").forEach((btn) => {
      btn.addEventListener("click", () => excluirCategoria(btn.dataset.id));
    });
  }

  function abrirModalCategoria(categoria = null) {
    const titulo = document.getElementById("modal-categoria-titulo");

    if (categoria) {
      titulo.textContent = "Editar Categoria";
      estado.editando.categoria = categoria;

      document.getElementById("categoria-nome").value = categoria.nome;
      document.getElementById("categoria-id").value = categoria.id;
      document.getElementById("categoria-descricao").value = categoria.descricao || "";
    } else {
      titulo.textContent = "Nova Categoria";
      if (DOM.forms.categoria) {
        DOM.forms.categoria.reset();
        // Gerar ID automático
        const id = gerarIdCategoria();
        document.getElementById("categoria-id").value = id;
      }
    }

    abrirModal("modal-categoria");
  }

  function gerarIdCategoria() {
    const nome = document.getElementById("categoria-nome")?.value.toLowerCase() || "";
    const idBase = nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "-");
    
    let id = idBase;
    let contador = 1;
    
    while (estado.categorias.some(c => c.id === id)) {
      id = `${idBase}-${contador}`;
      contador++;
    }
    
    return id;
  }

  async function salvarCategoria() {
    if (!validarFormulario("categoria")) return;

    const categoria = {
      id: document.getElementById("categoria-id").value.trim().toLowerCase(),
      nome: document.getElementById("categoria-nome").value.trim(),
      descricao: document.getElementById("categoria-descricao").value.trim()
    };

    if (!categoria.id) {
      mostrarMensagem("ID da categoria é obrigatório!", "erro");
      return;
    }

    if (!estado.editando.categoria && estado.categorias.some((c) => c.id === categoria.id)) {
      mostrarMensagem("Já existe uma categoria com este ID!", "erro");
      return;
    }

    if (estado.editando.categoria) {
      const index = estado.categorias.findIndex((c) => c.id === estado.editando.categoria.id);
      if (index !== -1) {
        // Atualizar produtos com a nova categoria
        estado.produtos.forEach((p) => {
          if (p.categoria === estado.editando.categoria.id) {
            p.categoria = categoria.id;
          }
        });
        estado.categorias[index] = categoria;
      }
    } else {
      estado.categorias.push(categoria);
    }

    salvarLocalStorage("lanchonete-categorias", estado.categorias);
    salvarLocalStorage("lanchonete-produtos", estado.produtos);
    renderizarCategorias();
    renderizarProdutos();
    fecharModal("modal-categoria");
    mostrarMensagem(estado.editando.categoria ? "Categoria atualizada!" : "Categoria adicionada!", "sucesso");
  }

  function editarCategoria(id) {
    const categoria = estado.categorias.find((c) => c.id === id);
    if (categoria) abrirModalCategoria(categoria);
  }

  async function excluirCategoria(id) {
    const categoria = estado.categorias.find((c) => c.id === id);
    if (!categoria) return;

    // Verificar se há produtos usando esta categoria
    const produtosNaCategoria = estado.produtos.filter((p) => p.categoria === id);
    if (produtosNaCategoria.length > 0) {
      mostrarMensagem(`Há ${produtosNaCategoria.length} produto(s) usando esta categoria!`, "erro");
      return;
    }

    const confirmado = await confirmarAcao(`Excluir categoria "${categoria.nome}"?`);
    if (!confirmado) return;

    estado.categorias = estado.categorias.filter((c) => c.id !== id);
    salvarLocalStorage("lanchonete-categorias", estado.categorias);
    renderizarCategorias();
    mostrarMensagem("Categoria excluída!", "sucesso");
  }

  // ==================== FUNCIONÁRIOS ====================
  function renderizarFuncionarios() {
    if (!DOM.listas.funcionarios) return;

    if (estado.funcionarios.length === 0) {
      DOM.listas.funcionarios.innerHTML = '<tr><td colspan="6" class="texto-vazio">Nenhum funcionário</td></tr>';
      return;
    }

    DOM.listas.funcionarios.innerHTML = estado.funcionarios.map((funcionario) => `
      <tr>
        <td>${funcionario.nome}</td>
        <td>${funcionario.cargo}</td>
        <td>${funcionario.telefone}</td>
        <td>${funcionario.email}</td>
        <td><span class="status ${funcionario.ativo ? "ativo" : "inativo"}">${funcionario.ativo ? "Ativo" : "Inativo"}</span></td>
        <td>
          <button class="btn-acao-tabela btn-editar" data-id="${funcionario.id}">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn-acao-tabela ${funcionario.ativo ? "btn-desativar" : "btn-ativar"}" data-id="${funcionario.id}">
            <i class="fas ${funcionario.ativo ? "fa-user-slash" : "fa-user-check"}"></i>
          </button>
          <button class="btn-acao-tabela btn-excluir" data-id="${funcionario.id}">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>
    `).join("");

    // Eventos
    DOM.listas.funcionarios.querySelectorAll(".btn-editar").forEach((btn) => {
      btn.addEventListener("click", () => editarFuncionario(parseInt(btn.dataset.id)));
    });

    DOM.listas.funcionarios.querySelectorAll(".btn-ativar, .btn-desativar").forEach((btn) => {
      btn.addEventListener("click", () => alternarStatusFuncionario(parseInt(btn.dataset.id)));
    });

    DOM.listas.funcionarios.querySelectorAll(".btn-excluir").forEach((btn) => {
      btn.addEventListener("click", () => excluirFuncionario(parseInt(btn.dataset.id)));
    });
  }

  function abrirModalFuncionario(funcionario = null) {
    const titulo = document.getElementById("modal-funcionario-titulo");

    if (funcionario) {
      titulo.textContent = "Editar Funcionário";
      estado.editando.funcionario = funcionario;

      document.getElementById("funcionario-nome").value = funcionario.nome;
      document.getElementById("funcionario-cargo").value = funcionario.cargo;
      document.getElementById("funcionario-telefone").value = funcionario.telefone;
      document.getElementById("funcionario-email").value = funcionario.email;
      document.getElementById("funcionario-usuario").value = funcionario.usuario;
      document.getElementById("funcionario-senha").value = "";
      document.getElementById("funcionario-ativo").checked = funcionario.ativo;
    } else {
      titulo.textContent = "Novo Funcionário";
      if (DOM.forms.funcionario) {
        DOM.forms.funcionario.reset();
        document.getElementById("funcionario-ativo").checked = true;
      }
    }

    abrirModal("modal-funcionario");
  }

  async function salvarFuncionario() {
    if (!validarFormulario("funcionario")) return;

    const funcionario = {
      id: estado.editando.funcionario ? estado.editando.funcionario.id : gerarNovoId(estado.funcionarios),
      nome: document.getElementById("funcionario-nome").value.trim(),
      cargo: document.getElementById("funcionario-cargo").value,
      telefone: document.getElementById("funcionario-telefone").value.trim(),
      email: document.getElementById("funcionario-email").value.trim(),
      usuario: document.getElementById("funcionario-usuario").value.trim(),
      ativo: document.getElementById("funcionario-ativo").checked
    };

    const senha = document.getElementById("funcionario-senha").value;
    if (senha) {
      if (senha.length < 6) {
        mostrarMensagem("Senha deve ter 6+ caracteres!", "erro");
        return;
      }
      funcionario.senha = senha;
    } else if (estado.editando.funcionario) {
      funcionario.senha = estado.editando.funcionario.senha;
    } else {
      funcionario.senha = "123456";
    }

    if (estado.editando.funcionario) {
      const index = estado.funcionarios.findIndex((f) => f.id === estado.editando.funcionario.id);
      if (index !== -1) estado.funcionarios[index] = funcionario;
    } else {
      if (estado.funcionarios.some((f) => f.usuario === funcionario.usuario)) {
        mostrarMensagem("Usuário já existe!", "erro");
        return;
      }
      estado.funcionarios.push(funcionario);
    }

    salvarLocalStorage("lanchonete-funcionarios", estado.funcionarios);
    renderizarFuncionarios();
    fecharModal("modal-funcionario");
    mostrarMensagem(estado.editando.funcionario ? "Funcionário atualizado!" : "Funcionário adicionado!", "sucesso");
  }

  function editarFuncionario(id) {
    const funcionario = estado.funcionarios.find((f) => f.id === id);
    if (funcionario) abrirModalFuncionario(funcionario);
  }

  async function alternarStatusFuncionario(id) {
    const funcionario = estado.funcionarios.find((f) => f.id === id);
    if (!funcionario) return;

    const confirmado = await confirmarAcao(`${funcionario.ativo ? "Desativar" : "Ativar"} "${funcionario.nome}"?`);
    if (!confirmado) return;

    funcionario.ativo = !funcionario.ativo;
    salvarLocalStorage("lanchonete-funcionarios", estado.funcionarios);
    renderizarFuncionarios();
    mostrarMensagem(`Funcionário ${funcionario.ativo ? "ativado" : "desativado"}!`, "sucesso");
  }

  async function excluirFuncionario(id) {
    const funcionario = estado.funcionarios.find((f) => f.id === id);
    if (!funcionario) return;

    const confirmado = await confirmarAcao(`Excluir "${funcionario.nome}"?`);
    if (!confirmado) return;

    estado.funcionarios = estado.funcionarios.filter((f) => f.id !== id);
    salvarLocalStorage("lanchonete-funcionarios", estado.funcionarios);
    renderizarFuncionarios();
    mostrarMensagem("Funcionário excluído!", "sucesso");
  }

  // ==================== VENDAS ====================
  function renderizarVendas(filtro = "todos") {
    if (!DOM.listas.vendas) return;

    let vendasFiltradas = filtrarVendas(filtro);

    if (vendasFiltradas.length === 0) {
        DOM.listas.vendas.innerHTML = '<tr><td colspan="6" class="texto-vazio">Nenhuma venda encontrada</td></tr>';
        return;
    }

    DOM.listas.vendas.innerHTML = vendasFiltradas.map((venda) => {
        // CORREÇÃO CRÍTICA: Garantir que a data seja válida
        let dataVenda;
        try {
            dataVenda = new Date(venda.data);
            if (isNaN(dataVenda.getTime())) {
                dataVenda = new Date();
            }
        } catch (e) {
            dataVenda = new Date();
        }

        const totalItens = venda.itens ? venda.itens.reduce((sum, item) => sum + (item.quantidade || 0), 0) : 0;

        return `
            <tr>
                <td>${dataVenda.toLocaleDateString("pt-BR")} ${dataVenda.toLocaleTimeString("pt-BR")}</td>
                <td>${venda.numero || "N/A"}</td>
                <td>${totalItens}</td>
                <td>R$ ${(venda.total || 0).toFixed(2)}</td>
                <td><span class="badge-pagamento ${venda.formaPagamento || 'dinheiro'}">${formatarPagamento(venda.formaPagamento || venda.pagamento || 'dinheiro')}</span></td>
                <td>
                    <button class="btn-acao-tabela btn-visualizar" data-id="${venda.id || venda.numero}" title="Visualizar">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-acao-tabela btn-imprimir-venda" data-id="${venda.id || venda.numero}" title="Imprimir">
                        <i class="fas fa-print"></i>
                    </button>
                    <button class="btn-acao-tabela btn-excluir-venda" data-id="${venda.id || venda.numero}" title="Excluir">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    // ATUALIZAR OS EVENTOS DOS BOTÕES
    atualizarEventosBotoesVendas();
    
    // Atualizar contadores
    atualizarTamanhoVendas();
}

function atualizarEventosBotoesVendas() {
    // Botões de visualizar
    DOM.listas.vendas.querySelectorAll(".btn-visualizar").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const vendaId = btn.dataset.id;
            console.log("Visualizar venda:", vendaId);
            visualizarVendaDetalhada(vendaId);
        });
    });

    // Botões de imprimir
    DOM.listas.vendas.querySelectorAll(".btn-imprimir-venda").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const vendaId = btn.dataset.id;
            console.log("Imprimir venda:", vendaId);
            imprimirNota(vendaId, "cliente"); // Imprimir nota do cliente
        });
    });

    // Botões de excluir
    DOM.listas.vendas.querySelectorAll(".btn-excluir-venda").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const vendaId = btn.dataset.id;
            console.log("Excluir venda:", vendaId);
            excluirVenda(vendaId);
        });
    });
}

  function filtrarVendas(filtro) {
    const hoje = new Date();
    let vendasFiltradas = [...estado.vendas];

    // Garantir que todas as vendas tenham data válida para filtro
    vendasFiltradas = vendasFiltradas.map(venda => {
      if (!venda.data || isNaN(new Date(venda.data).getTime())) {
        venda.data = new Date();
      }
      return venda;
    });

    switch (filtro) {
      case "hoje":
        return vendasFiltradas.filter((v) => 
          new Date(v.data).toDateString() === hoje.toDateString()
        );
      case "ontem":
        const ontem = new Date(hoje);
        ontem.setDate(ontem.getDate() - 1);
        return vendasFiltradas.filter((v) => 
          new Date(v.data).toDateString() === ontem.toDateString()
        );
      case "semana":
        const semanaPassada = new Date(hoje);
        semanaPassada.setDate(semanaPassada.getDate() - 7);
        return vendasFiltradas.filter((v) => new Date(v.data) >= semanaPassada);
      case "mes":
        const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
        return vendasFiltradas.filter((v) => new Date(v.data) >= inicioMes);
      default:
        return vendasFiltradas;
    }
  }

  function formatarPagamento(forma) {
    const formas = {
      dinheiro: "Dinheiro",
      cartao: "Cartão",
      pix: "PIX",
      debito: "Débito",
      credito: "Crédito"
    };
    return formas[forma] || forma || "Não informado";
  }

  async function excluirVenda(id) {
    const venda = estado.vendas.find((v) => v.id === id || v.numero === id);
    if (!venda) return;

    const confirmado = await confirmarAcao(`Excluir venda #${venda.numero || id}?`);
    if (!confirmado) return;

    estado.vendas = estado.vendas.filter((v) => v.id !== id && v.numero !== id);
    salvarLocalStorage("lanchonete-vendas", estado.vendas);
    renderizarVendas(DOM.elementos.filtroPeriodo?.value || "todos");
    atualizarEstatisticas(DOM.elementos.filtroPeriodo?.value || "todos");
    mostrarMensagem("Venda excluída!", "sucesso");
  }

  // ==================== ESTATÍSTICAS ====================
  function atualizarEstatisticas(filtro = "todos") {
    const vendasFiltradas = filtrarVendas(filtro);
    const totalVendas = vendasFiltradas.length;
    const totalFaturamento = vendasFiltradas.reduce((sum, v) => sum + (v.total || 0), 0);
    
    // Vendas deste mês
    const hoje = new Date();
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const vendasMes = estado.vendas.filter(v => {
      const dataVenda = new Date(v.data);
      return dataVenda >= inicioMes && dataVenda <= hoje;
    });

    // Atualizar elementos
    const totalVendasCount = document.getElementById("total-vendas-count");
    const totalFaturamentoElement = document.getElementById("total-faturamento");
    const vendasMesCount = document.getElementById("vendas-mes-count");
    
    if (totalVendasCount) totalVendasCount.textContent = totalVendas;
    if (totalFaturamentoElement) totalFaturamentoElement.textContent = `R$ ${totalFaturamento.toFixed(2)}`;
    if (vendasMesCount) vendasMesCount.textContent = vendasMes.length;
  }

  function atualizarTamanhoVendas() {
    const tamanhoVendas = document.getElementById("tamanho-vendas");
    if (!tamanhoVendas) return;
    
    try {
      const dados = JSON.stringify(estado.vendas);
      tamanhoVendas.textContent = formatarBytes(dados.length);
    } catch (e) {
      tamanhoVendas.textContent = "0 KB";
    }
  }

  function formatarBytes(bytes) {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  // ==================== VISUALIZAR VENDA DETALHADA ====================
  function visualizarVendaDetalhada(vendaId) {
    const venda = estado.vendas.find((v) => v.id === vendaId || v.numero === vendaId);
    if (!venda) {
      mostrarMensagem("Venda não encontrada!", "erro");
      return;
    }

    const modal = criarModalDetalhesVenda(venda);
    document.body.appendChild(modal);
    modal.classList.remove("hidden");

    modal.querySelector(".btn-fechar").addEventListener("click", () => {
      modal.classList.add("hidden");
      setTimeout(() => modal.remove(), 300);
    });

    modal.querySelector(".btn-imprimir-modal").addEventListener("click", () => {
      imprimirNota(vendaId);
      modal.classList.add("hidden");
      setTimeout(() => modal.remove(), 300);
    });
  }

  function criarModalDetalhesVenda(venda) {
    let dataVenda;
    try {
        dataVenda = new Date(venda.data);
        if (isNaN(dataVenda.getTime())) {
            dataVenda = new Date();
        }
    } catch (e) {
        dataVenda = new Date();
    }

    const totalItens = venda.itens ? venda.itens.reduce((sum, item) => sum + (item.quantidade || 0), 0) : 0;

    const modal = document.createElement("div");
    modal.className = "modal hidden";
    modal.innerHTML = `
      <div class="modal-content" style="max-width: 600px;">
        <div class="modal-header">
          <h3><i class="fas fa-receipt"></i> Detalhes da Venda #${venda.numero || "N/A"}</h3>
          <button class="close-modal btn-fechar">&times;</button>
        </div>
        <div class="modal-body">
          <div class="info-venda">
            <div class="info-row">
              <div class="info-col">
                <p><strong>Data:</strong> ${dataVenda.toLocaleDateString("pt-BR")}</p>
                <p><strong>Hora:</strong> ${dataVenda.toLocaleTimeString("pt-BR")}</p>
                <p><strong>Número:</strong> ${venda.numero || "N/A"}</p>
              </div>
              <div class="info-col">
                <p><strong>Funcionário:</strong> ${venda.funcionario || "Não informado"}</p>
                <p><strong>Pagamento:</strong> ${formatarPagamento(venda.formaPagamento || venda.pagamento)}</p>
                <p><strong>Total Itens:</strong> ${totalItens}</p>
              </div>
            </div>
            
            ${venda.valorRecebido ? `
              <div class="info-row">
                <div class="info-col">
                  <p><strong>Valor Recebido:</strong> R$ ${venda.valorRecebido.toFixed(2)}</p>
                </div>
                ${venda.troco ? `
                  <div class="info-col">
                    <p><strong>Troco:</strong> R$ ${venda.troco.toFixed(2)}</p>
                  </div>
                ` : ""}
              </div>
            ` : ""}
          </div>
          
          <h4>Itens da Venda</h4>
          <table class="tabela-itens">
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantidade</th>
                <th>Preço Unit.</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${venda.itens ? venda.itens.map((item) => `
                <tr>
                  <td>${item.nome || ""}</td>
                  <td>${item.quantidade || 0}</td>
                  <td>R$ ${(item.preco || 0).toFixed(2)}</td>
                  <td>R$ ${(item.subtotal || 0).toFixed(2)}</td>
                </tr>
              `).join("") : ""}
            </tbody>
          </table>
          
          <div class="total-venda">
            <h4>Total: R$ ${(venda.total || 0).toFixed(2)}</h4>
          </div>
          
          <div class="acoes-modal" style="display: flex; gap: 10px; justify-content: center;">
            <button class="btn-acao btn-imprimir-cliente" style="background: #3498db;">
              <i class="fas fa-print"></i> Nota Cliente
            </button>
            <button class="btn-acao btn-imprimir-sistema" style="background: #2ecc71;">
              <i class="fas fa-file-invoice"></i> Nota Sistema
            </button>
            <button class="btn-acao btn-fechar" style="background: #e74c3c;">
              <i class="fas fa-times"></i> Fechar
            </button>
          </div>
        </div>
      </div>
    `;

    return modal;
}

  // ==================== IMPRESSÃO ====================
function imprimirNota(vendaId, tipo = "cliente") {
    const venda = estado.vendas.find((v) => v.id === vendaId || v.numero === vendaId);
    if (!venda) {
        mostrarMensagem("Venda não encontrada!", "erro");
        return;
    }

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

    const funcionario = estado.funcionarios.find((f) => f.nome === venda.funcionario) || { nome: venda.funcionario };

    // Formatação pagamento
    const formasPagamento = {
        dinheiro: "DINHEIRO",
        cartao: "CARTAO",
        pix: "PIX",
        debito: "DEBITO",
        credito: "CREDITO"
    };
    const pagamento = formasPagamento[venda.formaPagamento || venda.pagamento] || 
                      (venda.formaPagamento || venda.pagamento)?.toUpperCase() || 
                      "DINHEIRO";

    // Conteúdo da nota - DIFERENTE PARA CLIENTE E SISTEMA
    let conteudo = '';
    
    if (tipo === "cliente") {
        // NOTA DO CLIENTE - SIMPLES
        conteudo = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Nota #${venda.numero || "N/A"}</title>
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
                    .texto-direita { text-align: right; }
                    .negrito { font-weight: bold; }
                    .linha {
                        display: flex;
                        justify-content: space-between;
                        margin: 1mm 0;
                    }
                    .separador {
                        border-top: 1px dashed #000;
                        margin: 3mm 0;
                    }
                    .tabela {
                        width: 100%;
                        border-collapse: collapse;
                        margin: 2mm 0;
                    }
                    .tabela th {
                        text-align: left;
                        padding: 1mm 0;
                        border-bottom: 1px solid #000;
                    }
                    .tabela td {
                        padding: 0.5mm 0;
                        border-bottom: 1px dashed #ccc;
                    }
                    .total {
                        text-align: right;
                        margin-top: 3mm;
                        padding-top: 2mm;
                        border-top: 2px solid #000;
                    }
                    .mensagem-final {
                        text-align: center;
                        margin-top: 5mm;
                        font-size: 11px;
                        font-style: italic;
                    }
                </style>
            </head>
            <body>
                <div class="texto-centralizado negrito">
                    ${config.nome || "Lanchonete Espaço Jasmim"}
                </div>
                
                <div class="separador"></div>
                
                <div class="texto-centralizado">
                    <div class="negrito">COMPROVANTE DE VENDA</div>
                    <div>Nº: ${venda.numero || "N/A"}</div>
                </div>
                
                <div class="linha">
                    <div>Data:</div>
                    <div>${dataVenda.toLocaleDateString("pt-BR")}</div>
                </div>
                <div class="linha">
                    <div>Hora:</div>
                    <div>${dataVenda.toLocaleTimeString("pt-BR")}</div>
                </div>
                
                <div class="linha">
                    <div>Atendente:</div>
                    <div>${funcionario.nome || ""}</div>
                </div>
                
                <div class="separador"></div>
                
                <table class="tabela">
                    <thead>
                        <tr>
                            <th>Descrição</th>
                            <th>Qtd</th>
                            <th>Unit.</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${venda.itens ? venda.itens.map((item, index) => `
                            <tr>
                                <td>${item.nome}</td>
                                <td>${item.quantidade}</td>
                                <td>R$ ${item.preco.toFixed(2)}</td>
                                <td>R$ ${item.subtotal.toFixed(2)}</td>
                            </tr>
                        `).join("") : ""}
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
                
                ${venda.formaPagamento === 'dinheiro' ? `
                    <div class="linha">
                        <div>Valor Recebido:</div>
                        <div>R$ ${venda.valorRecebido.toFixed(2)}</div>
                    </div>
                    <div class="linha">
                        <div>Troco:</div>
                        <div>R$ ${venda.troco.toFixed(2)}</div>
                    </div>
                ` : ''}
                
                <div class="separador"></div>
                
                <div class="mensagem-final">
                    ${config.mensagemNota || "Obrigado pela preferência! Volte sempre!"}
                </div>
                
                <div class="texto-centralizado" style="font-size: 10px; margin-top: 3mm;">
                    ${new Date().toLocaleDateString("pt-BR")} ${new Date().toLocaleTimeString("pt-BR").slice(0,5)}
                </div>
            </body>
            </html>
        `;
    } else {
        // NOTA DO SISTEMA - COMPLETA (com CNPJ)
        conteudo = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Nota #${venda.numero || "N/A"}</title>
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
                    .texto-direita { text-align: right; }
                    .negrito { font-weight: bold; }
                    .linha {
                        display: flex;
                        justify-content: space-between;
                        margin: 1mm 0;
                    }
                    .separador {
                        border-top: 1px dashed #000;
                        margin: 3mm 0;
                    }
                    .tabela {
                        width: 100%;
                        border-collapse: collapse;
                        margin: 2mm 0;
                    }
                    .tabela th {
                        text-align: left;
                        padding: 1mm 0;
                        border-bottom: 1px solid #000;
                    }
                    .tabela td {
                        padding: 0.5mm 0;
                        border-bottom: 1px dashed #ccc;
                    }
                    .total {
                        text-align: right;
                        margin-top: 3mm;
                        padding-top: 2mm;
                        border-top: 2px solid #000;
                    }
                    .info-loja {
                        font-size: 10px;
                        text-align: center;
                        margin-top: 2mm;
                    }
                </style>
            </head>
            <body>
                <div class="texto-centralizado negrito">
                    ${config.nome || "Lanchonete Espaço Jasmim"}
                </div>
                <div class="texto-centralizado info-loja">
                    CNPJ: ${config.cnpj || "12.345.678/0001-99"}<br>
                    ${config.endereco || ""}<br>
                    ${config.telefone || ""}
                </div>
                
                <div class="separador"></div>
                
                <div class="texto-centralizado negrito">
                    RELATÓRIO DE VENDA - SISTEMA
                </div>
                <div class="linha">
                    <div>Nº Venda:</div>
                    <div>${venda.numero || "N/A"}</div>
                </div>
                
                <div class="linha">
                    <div>Data:</div>
                    <div>${dataVenda.toLocaleDateString("pt-BR")}</div>
                </div>
                <div class="linha">
                    <div>Hora:</div>
                    <div>${dataVenda.toLocaleTimeString("pt-BR")}</div>
                </div>
                
                <div class="linha">
                    <div>Atendente:</div>
                    <div>${funcionario.nome || ""}</div>
                </div>
                ${funcionario.cargo ? `<div class="linha"><div>Cargo:</div><div>${funcionario.cargo}</div></div>` : ""}
                
                <div class="separador"></div>
                
                <table class="tabela">
                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Descrição</th>
                            <th>Qtd</th>
                            <th>Unit.</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${venda.itens ? venda.itens.map((item, index) => `
                            <tr>
                                <td>${String(index + 1).padStart(3, "0")}</td>
                                <td>${item.nome}</td>
                                <td>${item.quantidade}</td>
                                <td>R$ ${item.preco.toFixed(2)}</td>
                                <td>R$ ${item.subtotal.toFixed(2)}</td>
                            </tr>
                        `).join("") : ""}
                    </tbody>
                </table>
                
                <div class="total">
                    <div class="linha negrito">
                        <div>Total:</div>
                        <div>R$ ${venda.total.toFixed(2)}</div>
                    </div>
                </div>
                
                <div class="separador"></div>
                
                <div class="linha negrito">
                    <div>Forma de Pagamento:</div>
                    <div>${pagamento}</div>
                </div>
                
                ${venda.formaPagamento === 'dinheiro' ? `
                    <div class="linha">
                        <div>Valor Recebido:</div>
                        <div>R$ ${venda.valorRecebido.toFixed(2)}</div>
                    </div>
                    <div class="linha">
                        <div>Troco:</div>
                        <div>R$ ${venda.troco.toFixed(2)}</div>
                    </div>
                ` : ''}
                
                <div class="texto-centralizado" style="font-size: 10px; margin-top: 5mm;">
                    ${new Date().toLocaleDateString("pt-BR")} ${new Date().toLocaleTimeString("pt-BR")}
                </div>
            </body>
            </html>
        `;
    }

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

  // ==================== IMPRIMIR RELATÓRIO COMPLETO ====================
  window.imprimirRelatorioCompleto = function() {
    const filtro = DOM.elementos.filtroPeriodo ? DOM.elementos.filtroPeriodo.value : "todos";
    const vendasFiltradas = filtrarVendas(filtro);
    const totalVendas = vendasFiltradas.length;
    const totalFaturamento = vendasFiltradas.reduce((sum, v) => sum + (v.total || 0), 0);
    
    const hoje = new Date();
    const config = obterConfiguracao();
    
    let conteudo = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Relatório de Vendas</title>
        <meta charset="UTF-8">
        <style>
          @page { size: A4; margin: 20mm; }
          body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            line-height: 1.4;
          }
          h1, h2, h3 { color: #333; }
          .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid #333;
          }
          .resumo {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            margin-bottom: 20px;
          }
          .resumo-item {
            background: #f5f5f5;
            padding: 10px;
            border-radius: 5px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
          }
          th {
            background-color: #f2f2f2;
          }
          .total {
            font-weight: bold;
            text-align: right;
            margin-top: 20px;
            padding-top: 10px;
            border-top: 2px solid #333;
          }
          .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 10px;
            color: #666;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${config.nome || "Lanchonete"}</h1>
          <h2>Relatório de Vendas</h2>
          <p>Período: ${formatarPeriodo(filtro)} | Gerado em: ${hoje.toLocaleString('pt-BR')}</p>
        </div>
        
        <div class="resumo">
          <div class="resumo-item">
            <strong>Total de Vendas:</strong> ${totalVendas}
          </div>
          <div class="resumo-item">
            <strong>Faturamento Total:</strong> R$ ${totalFaturamento.toFixed(2)}
          </div>
          <div class="resumo-item">
            <strong>Ticket Médio:</strong> R$ ${totalVendas > 0 ? (totalFaturamento / totalVendas).toFixed(2) : "0.00"}
          </div>
          <div class="resumo-item">
            <strong>Primeira Venda:</strong> ${vendasFiltradas.length > 0 ? new Date(vendasFiltradas[vendasFiltradas.length-1].data).toLocaleDateString('pt-BR') : "-"}
          </div>
        </div>
        
        <h3>Detalhamento das Vendas (${vendasFiltradas.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Data/Hora</th>
              <th>Nº Venda</th>
              <th>Itens</th>
              <th>Valor</th>
              <th>Pagamento</th>
              <th>Atendente</th>
            </tr>
          </thead>
          <tbody>
    `;
    
    vendasFiltradas.forEach(venda => {
      const data = new Date(venda.data);
      const totalItens = venda.itens ? venda.itens.reduce((sum, item) => sum + (item.quantidade || 0), 0) : 0;
      
      conteudo += `
        <tr>
          <td>${data.toLocaleDateString('pt-BR')} ${data.toLocaleTimeString('pt-BR')}</td>
          <td>${venda.numero || 'N/A'}</td>
          <td>${totalItens}</td>
          <td>R$ ${(venda.total || 0).toFixed(2)}</td>
          <td>${formatarPagamento(venda.formaPagamento || venda.pagamento)}</td>
          <td>${venda.funcionario || '-'}</td>
        </tr>
      `;
    });
    
    conteudo += `
          </tbody>
        </table>
        
        <div class="total">
          <p>Total: R$ ${totalFaturamento.toFixed(2)}</p>
        </div>
        
        <div class="footer">
          <p>${config.nome || "Lanchonete"} - CNPJ: ${config.cnpj || ""}</p>
          <p>${config.endereco || ""} - ${config.telefone || ""}</p>
          <p>Relatório gerado automaticamente pelo sistema de gestão</p>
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
  };

  function formatarPeriodo(filtro) {
    const hoje = new Date();
    switch(filtro) {
      case 'hoje': return `Hoje (${hoje.toLocaleDateString('pt-BR')})`;
      case 'ontem': 
        const ontem = new Date(hoje);
        ontem.setDate(ontem.getDate() - 1);
        return `Ontem (${ontem.toLocaleDateString('pt-BR')})`;
      case 'semana': return 'Últimos 7 dias';
      case 'mes': 
        const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
        return `Mês de ${inicioMes.toLocaleDateString('pt-BR').split('/')[1]}/${inicioMes.getFullYear()}`;
      default: return 'Todo o período';
    }
  }

  // ==================== LIMPEZA DE VENDAS ====================
  async function limparVendasAntigas() {
    const configLimpeza = JSON.parse(localStorage.getItem("lanchonete-config-limpeza") || "{}");
    const diasManter = configLimpeza.diasManterVendas || 90;
    const limiteVendas = configLimpeza.limiteVendas || 1000;
    const manterBackup = configLimpeza.manterBackup !== false;
    
    const hoje = new Date();
    const dataLimite = new Date(hoje);
    dataLimite.setDate(dataLimite.getDate() - diasManter);
    
    // Separar vendas antigas
    const vendasAntigas = estado.vendas.filter(venda => {
      const dataVenda = new Date(venda.data);
      return dataVenda < dataLimite;
    });
    
    // Se houver mais vendas que o limite, remover as mais antigas
    let vendasParaRemover = [...vendasAntigas];
    if (estado.vendas.length > limiteVendas) {
      // Ordenar por data (mais antigas primeiro)
      const vendasOrdenadas = [...estado.vendas].sort((a, b) => 
        new Date(a.data) - new Date(b.data)
      );
      const excedente = estado.vendas.length - limiteVendas;
      vendasParaRemover = vendasOrdenadas.slice(0, excedente);
    }
    
    if (vendasParaRemover.length === 0) {
      mostrarMensagem("Não há vendas antigas para limpar!", "info");
      return;
    }
    
    const confirmado = await confirmarAcao(
      `Deseja remover ${vendasParaRemover.length} vendas antigas?` + 
      (manterBackup ? "\n(Um backup será criado)" : "")
    );
    
    if (!confirmado) return;
    
    // Criar backup se necessário
    if (manterBackup && vendasParaRemover.length > 0) {
      const backup = {
        data: new Date().toISOString(),
        quantidade: vendasParaRemover.length,
        vendas: vendasParaRemover
      };
      
      let backups = JSON.parse(localStorage.getItem("lanchonete-backups-vendas") || "[]");
      backups.push(backup);
      // Manter apenas últimos 30 backups
      if (backups.length > 30) {
        backups = backups.slice(-30);
      }
      localStorage.setItem("lanchonete-backups-vendas", JSON.stringify(backups));
    }
    
    // Remover vendas
    const idsParaRemover = vendasParaRemover.map(v => v.id || v.numero);
    estado.vendas = estado.vendas.filter(v => !idsParaRemover.includes(v.id || v.numero));
    
    salvarLocalStorage("lanchonete-vendas", estado.vendas);
    renderizarVendas(DOM.elementos.filtroPeriodo?.value || "todos");
    atualizarEstatisticas(DOM.elementos.filtroPeriodo?.value || "todos");
    mostrarMensagem(`${vendasParaRemover.length} vendas antigas removidas!`, "sucesso");
  }

  // ==================== FUNÇÕES AUXILIARES ====================
  function gerarNovoId(lista) {
    return lista.length > 0 ? Math.max(...lista.map((item) => item.id)) + 1 : 1;
  }

  function validarFormulario(tipo) {
    const forms = {
      produto: DOM.forms.produto,
      categoria: DOM.forms.categoria,
      funcionario: DOM.forms.funcionario
    };

    const form = forms[tipo];
    if (!form || !form.checkValidity()) {
      mostrarMensagem("Preencha todos os campos obrigatórios!", "erro");
      return false;
    }
    return true;
  }

  async function confirmarAcao(mensagem) {
    return new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.style.cssText = `
        position:fixed;top:0;left:0;width:100%;height:100%;
        background:rgba(0,0,0,0.5);display:flex;align-items:center;
        justify-content:center;z-index:10001;
      `;

      const caixa = document.createElement("div");
      caixa.style.cssText = `
        background:white;padding:30px;border-radius:10px;
        text-align:center;max-width:400px;width:90%;
      `;

      caixa.innerHTML = `
        <h3 style="margin-bottom:20px;color:#2c3e50;">${mensagem}</h3>
        <div style="display:flex;gap:15px;justify-content:center;">
          <button id="confirmar-sim" style="padding:10px 25px;background:#27ae60;
            color:white;border:none;border-radius:5px;font-weight:bold;cursor:pointer;">
            Sim
          </button>
          <button id="confirmar-nao" style="padding:10px 25px;background:#e74c3c;
            color:white;border:none;border-radius:5px;font-weight:bold;cursor:pointer;">
            Não
          </button>
        </div>
      `;

      overlay.appendChild(caixa);
      document.body.appendChild(overlay);

      document.getElementById("confirmar-sim").onclick = () => {
        document.body.removeChild(overlay);
        resolve(true);
      };

      document.getElementById("confirmar-nao").onclick = () => {
        document.body.removeChild(overlay);
        resolve(false);
      };
    });
  }

  function mostrarMensagem(mensagem, tipo = "info") {
    // Remover mensagem anterior
    const anterior = document.querySelector(".status-message");
    if (anterior) anterior.remove();

    // Criar nova mensagem
    const mensagemElement = document.createElement("div");
    mensagemElement.className = `status-message status-${tipo}`;
    mensagemElement.textContent = mensagem;
    mensagemElement.style.cssText = `
      position:fixed;top:20px;right:20px;padding:15px 20px;
      border-radius:5px;color:white;font-weight:bold;z-index:10000;
      box-shadow:0 4px 12px rgba(0,0,0,0.15);animation:slideIn 0.3s ease-out;
      max-width:300px;background:${tipo === "sucesso" ? "#27ae60" : tipo === "erro" ? "#e74c3c" : "#3498db"};
    `;

    document.body.appendChild(mensagemElement);

    setTimeout(() => {
      mensagemElement.style.animation = "slideOut 0.3s ease-out";
      setTimeout(() => mensagemElement.remove(), 300);
    }, 3000);
  }

  function salvarTodosDados() {
    const sucessoProdutos = salvarLocalStorage("lanchonete-produtos", estado.produtos);
    const sucessoCategorias = salvarLocalStorage("lanchonete-categorias", estado.categorias);
    const sucessoFuncionarios = salvarLocalStorage("lanchonete-funcionarios", estado.funcionarios);
    const sucessoVendas = salvarLocalStorage("lanchonete-vendas", estado.vendas);
    
    if (sucessoProdutos && sucessoCategorias && sucessoFuncionarios && sucessoVendas) {
      mostrarMensagem("Todos os dados foram salvos com sucesso!", "sucesso");
    }
  }

  // ==================== SINCRONIZAÇÃO ====================
  function configurarSincronizacao() {
    if (window.Sincronizador) {
      window.Sincronizador.escutar((mensagem) => {
        if (mensagem.type === "venda-realizada") {
          carregarDados();
          mostrarMensagem("Nova venda registrada!", "info");
        }
        if (mensagem.type === "produtos-atualizados") {
          estado.produtos = mensagem.data;
          salvarLocalStorage("lanchonete-produtos", estado.produtos);
          renderizarProdutos();
          mostrarMensagem("Produtos atualizados!", "info");
        }
      });
    }
  }

  function verificarCaixaAberto() {
    if (localStorage.getItem("lanchonete-caixa-status") === "aberto") {
      mostrarIndicadorCaixa();
    }
  }

  function mostrarIndicadorCaixa() {
    const header = document.querySelector(".header");
    if (!header) return;

    const indicador = document.createElement("div");
    indicador.className = "caixa-indicador";
    indicador.innerHTML = '<span><i class="fas fa-cash-register"></i> Caixa Aberto</span>';
    indicador.style.cssText = `
      position:absolute;top:10px;right:10px;background:#27ae60;
      color:white;padding:5px 10px;border-radius:4px;
      font-size:0.8rem;font-weight:bold;z-index:100;
    `;

    header.style.position = "relative";
    header.appendChild(indicador);
  }

  // ==================== INICIAR ====================
  inicializar();
});


// ==========================================
// CONFIGURAÇÃO DA LANCHONETE POR USUÁRIO
// ==========================================

function usuarioAtualConfig() {
    return JSON.parse(localStorage.getItem("usuarioLogado"));
}

function chaveConfigLanchonete() {
    const usuario = usuarioAtualConfig();

    if (!usuario || !usuario.usuario) {
        return "config_lanchonete_default";
    }

    return "config_lanchonete_" + usuario.usuario;
}

document.addEventListener("DOMContentLoaded", () => {

    carregarConfigLanchoneteUsuario();

    const salvarBtn = document.getElementById("salvar-config");

    if (salvarBtn) {

        salvarBtn.addEventListener("click", () => {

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
                chaveConfigLanchonete(),
                JSON.stringify(config)
            );

            console.log("Configuração salva para:", chaveConfigLanchonete());
        });
    }
});

function carregarConfigLanchoneteUsuario() {

    const usuario = usuarioAtualConfig();

    if (!usuario) return;

    const dados = localStorage.getItem(chaveConfigLanchonete());

    if (dados) {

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

        // Primeiro acesso usa cadastro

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

