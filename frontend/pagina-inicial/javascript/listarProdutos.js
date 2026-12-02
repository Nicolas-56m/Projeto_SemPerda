const listaProdutos = document.getElementById("listaProdutos");
const pesquisaProduto = document.getElementById("pesquisaProduto");
const totalProdutos = document.getElementById("totalProdutos");

// Elementos do formulário.
const formularioEdicao = document.getElementById("formularioEdicao");
const formEditarProduto = document.getElementById("formEditarProduto");

const editarCodigo = document.getElementById("editarCodigo");
const editarDescricao = document.getElementById("editarDescricao");
const editarCusto = document.getElementById("editarCusto");
const editarVenda = document.getElementById("editarVenda");
const editarUnidade = document.getElementById("editarUnidade");
const botaoCancelar = document.getElementById("botaoCancelar");

// Guarda o código do produto que está sendo editado.
let codigoProdutoEditando = null;


// Recupera os produtos salvos no localStorage.
function obterProdutos() {

    try {

        const produtos = JSON.parse(
            localStorage.getItem("produtos") || "[]"
        );

        return Array.isArray(produtos) ? produtos : [];

    } catch {

        return [];

    }

}


// Formata os valores para moeda brasileira.
function formatarMoeda(valor) {

    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

}


// Cria uma célula da tabela.
function criarCelula(valor) {

    const td = document.createElement("td");

    td.textContent = valor;

    return td;

}


// Exibe os produtos na tabela.
function mostrarProdutos(produtos = obterProdutos()) {

    listaProdutos.innerHTML = "";

    totalProdutos.textContent =
        `Total de produtos: ${produtos.length}`;

    if (produtos.length === 0) {

        const linha = document.createElement("tr");
        const celula = document.createElement("td");

        celula.colSpan = 7;
        celula.textContent = "Nenhum produto cadastrado.";

        linha.appendChild(celula);

        listaProdutos.appendChild(linha);

        return;

    }


    produtos.forEach(produto => {

        const linha = document.createElement("tr");

        linha.appendChild(
            criarCelula(produto.codigoBarras)
        );

        linha.appendChild(
            criarCelula(produto.descricaoProduto)
        );

        linha.appendChild(
            criarCelula(formatarMoeda(produto.precoCusto))
        );

        linha.appendChild(
            criarCelula(formatarMoeda(produto.precoVenda))
        );

        linha.appendChild(
            criarCelula(
                Number(produto.margem).toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }) + "%"
            )
        );

        linha.appendChild(
            criarCelula(produto.unidade)
        );


        // Coluna de ações.
        const tdAcoes = document.createElement("td");

        tdAcoes.classList.add("acoes");


        // Botão editar.
        const botaoEditar = document.createElement("button");

        botaoEditar.textContent = "Editar";

        botaoEditar.classList.add("botao-editar");

        botaoEditar.type = "button";

        botaoEditar.addEventListener("click", function() {

            editarProduto(produto.codigoBarras);

        });


        // Botão excluir.
        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";

        botaoExcluir.classList.add("botao-excluir");

        botaoExcluir.type = "button";

        botaoExcluir.addEventListener("click", function() {

            excluirProduto(produto.codigoBarras);

        });


        tdAcoes.appendChild(botaoEditar);
        tdAcoes.appendChild(botaoExcluir);

        linha.appendChild(tdAcoes);

        listaProdutos.appendChild(linha);

    });

}


// Pesquisa por código de barras ou descrição.
pesquisaProduto.addEventListener("input", function() {

    atualizarLista();

});


// Abre o formulário de edição.
function editarProduto(codigo) {

    const produtos = obterProdutos();

    const produto = produtos.find(p =>
        String(p.codigoBarras) === String(codigo)
    );


    if (!produto) {

        alert("Produto não encontrado!");

        return;

    }


    // Guarda o código original.
    codigoProdutoEditando = produto.codigoBarras;


    // Preenche os campos com os dados atuais.
    editarCodigo.value = produto.codigoBarras;

    editarDescricao.value = produto.descricaoProduto;

    editarCusto.value = produto.precoCusto;

    editarVenda.value = produto.precoVenda;

    editarUnidade.value = produto.unidade;


    // Mostra o formulário.
    formularioEdicao.hidden = false;


    // Sobe a página até o formulário.
    formularioEdicao.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });


    // Coloca o cursor na descrição.
    editarDescricao.focus();

}


// Salva as alterações do produto.
formEditarProduto.addEventListener("submit", function(event) {

    event.preventDefault();


    if (codigoProdutoEditando === null) {

        alert("Nenhum produto selecionado para edição!");

        return;

    }


    const produtos = obterProdutos();


    // Localiza o produto original.
    const produto = produtos.find(p =>
        String(p.codigoBarras) === String(codigoProdutoEditando)
    );


    if (!produto) {

        alert("Produto não encontrado!");

        fecharFormulario();

        return;

    }


    // Recupera os novos dados.
    const novaDescricao = editarDescricao.value.trim();

    const novoCusto = Number(editarCusto.value);

    const novaVenda = Number(editarVenda.value);

    const novaUnidade = editarUnidade.value;


    // Validação dos campos.
    if (
        !novaDescricao ||
        !Number.isFinite(novoCusto) ||
        !Number.isFinite(novaVenda) ||
        novoCusto <= 0 ||
        novaVenda <= 0 ||
        !["UN", "KG", "LT"].includes(novaUnidade)
    ) {

        alert("Dados inválidos! Confira as informações.");

        return;

    }


    // Calcula novamente a margem sobre o custo.
    const novaMargem =
        ((novaVenda - novoCusto) / novoCusto) * 100;


    // Atualiza o produto.
    produto.descricaoProduto = novaDescricao;

    produto.precoCusto = novoCusto;

    produto.precoVenda = novaVenda;

    produto.margem = novaMargem;

    produto.unidade = novaUnidade;


    // Salva no localStorage.
    localStorage.setItem(
        "produtos",
        JSON.stringify(produtos)
    );


    // Fecha o formulário.
    fecharFormulario();


    // Atualiza a tabela.
    atualizarLista();


    alert("Produto atualizado com sucesso!");

});


// Fecha o formulário de edição.
function fecharFormulario() {

    formularioEdicao.hidden = true;

    formEditarProduto.reset();

    codigoProdutoEditando = null;

}


// Botão cancelar.
botaoCancelar.addEventListener("click", function() {

    fecharFormulario();

});


// Exclui um produto.
function excluirProduto(codigo) {

    const confirmar = confirm(
        "Deseja realmente excluir este produto?"
    );

    if (!confirmar) {

        return;

    }


    let produtos = obterProdutos();

    produtos = produtos.filter(produto =>
        String(produto.codigoBarras) !== String(codigo)
    );


    localStorage.setItem(
        "produtos",
        JSON.stringify(produtos)
    );


    // Se o produto excluído estava sendo editado, fecha o formulário.
    if (String(codigoProdutoEditando) === String(codigo)) {

        fecharFormulario();

    }


    alert("Produto excluído com sucesso!");


    atualizarLista();

}


// Atualiza a tabela respeitando a pesquisa.
function atualizarLista() {

    const pesquisa = pesquisaProduto.value.toLowerCase().trim();

    const produtos = obterProdutos();

    const produtosFiltrados = produtos.filter(produto => {

        return String(produto.codigoBarras)
            .toLowerCase()
            .includes(pesquisa) ||

            String(produto.descricaoProduto)
            .toLowerCase()
            .includes(pesquisa);

    });


    mostrarProdutos(produtosFiltrados);

}

// Carrega os produtos quando a página abre.
mostrarProdutos();