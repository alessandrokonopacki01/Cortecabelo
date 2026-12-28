(() => {

    "use strict";

    const MODELOS = {

        barbearia: {

            primaria: "#d4af37",
            fundo: "#111111",
            painel: "#1c1c1c",
            campos: "#2a2a2a",

            logo: "img/logo.png",
            imagemFundo: "img/fundo.png",

            servicos: [
                "Corte",
                "Corte + Barba",
                "Corte + Barba + Sobrancelha"
            ]
        },

        beleza: {

            primaria: "#e5a1bd",
            fundo: "#241923",
            painel: "#2b1e2a",
            campos: "#392b38",

            logo: "nenhuma",
            imagemFundo: "nenhuma",

            servicos: [
                "Corte",
                "Escova",
                "Coloração",
                "Hidratação"
            ]
        },

        maquiagem: {

            primaria: "#a35573",
            fundo: "#f0dce1",
            painel: "#fff8f9",
            campos: "#f8e6eb",

            logo: "nenhuma",
            imagemFundo: "nenhuma",

            servicos: [
                "Maquiagem social",
                "Maquiagem para eventos",
                "Maquiagem e penteado"
            ]
        },

        unhas: {

            primaria: "#8b5b86",
            fundo: "#eadce8",
            painel: "#fff9ff",
            campos: "#f3e8f3",

            logo: "nenhuma",
            imagemFundo: "nenhuma",

            servicos: [
                "Manicure",
                "Pedicure",
                "Esmaltação em gel",
                "Alongamento de unhas"
            ]
        }

    };

    const $ = id => document.getElementById(id);

    const css = document.createElement("link");

    css.rel = "stylesheet";
    css.href = "identidade.css";

    document.head.appendChild(css);

    let catalogoPromise;

    let estabelecimentoEditor = null;

    function modeloValido(layout) {

        return Object.hasOwn(MODELOS, layout)
            ? layout
            : "barbearia";
    }

    function corValida(cor, padrao) {

        return /^#[0-9a-f]{6}$/i.test(cor || "")
            ? cor
            : padrao;
    }

    function imagemValida(arquivo, padrao = "nenhuma") {

        if (arquivo === "nenhuma") return arquivo;

        if (
            typeof arquivo === "string" &&
            /^img\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(png|jpg|jpeg|webp)$/i.test(arquivo)
        ) {
            return arquivo;
        }

        return padrao;
    }

    function obterServicos(lista) {

        if (!Array.isArray(lista)) return [];

        return [...new Set(

            lista
                .filter(s => typeof s === "string")
                .map(s => s.trim().slice(0, 100))
                .filter(Boolean)

        )].slice(0, 40);
    }

    function normalizar(salao) {

        const layout = modeloValido(salao.layout);

        const padrao = MODELOS[layout];

        const visual = salao.identidade || {};

        const servicos = obterServicos(salao.servicos);

        return {

            layout,

            primaria: corValida(visual.primaria, padrao.primaria),

            fundo: corValida(visual.fundo, padrao.fundo),

            painel: corValida(visual.painel, padrao.painel),

            campos: corValida(visual.campos, padrao.campos),

            logo: imagemValida(visual.logo, padrao.logo),

            imagemFundo: imagemValida(
                visual.imagemFundo,
                padrao.imagemFundo
            ),

            servicos: servicos.length
                ? servicos
                : [...padrao.servicos]
        };
    }

    function textoContraste(hex) {

        const canais = hex.slice(1).match(/.{2}/g).map(v => {

            const n = parseInt(v, 16) / 255;

            return n <= 0.04045
                ? n / 12.92
                : ((n + 0.055) / 1.055) ** 2.4;
        });

        const luminancia =
            canais[0] * 0.2126 +
            canais[1] * 0.7152 +
            canais[2] * 0.0722;

        return luminancia > 0.179
            ? "#000000"
            : "#ffffff";
    }

    function aplicarCores(elemento, visual) {

        const estilo = elemento.style;

        estilo.setProperty("--ouro", visual.primaria);
        estilo.setProperty("--ouro-escuro", visual.primaria);

        estilo.setProperty("--fundo", visual.fundo);

        estilo.setProperty("--painel-personalizado", visual.painel);

        estilo.setProperty("--cartao", visual.campos);

        estilo.setProperty("--texto", textoContraste(visual.painel));

        estilo.setProperty("--suave", textoContraste(visual.painel));

        estilo.setProperty(
            "--texto-botao",
            textoContraste(visual.primaria)
        );

        estilo.setProperty(
            "--texto-campo",
            textoContraste(visual.campos)
        );

        estilo.setProperty(
            "--imagem-fundo",
            visual.imagemFundo === "nenhuma"
                ? "none"
                : 'url("' + visual.imagemFundo + '")'
        );

        elemento.dataset.temFundo =
            visual.imagemFundo !== "nenhuma" ? "sim" : "nao";
    }

    function aplicarLogo(img, caminho, nome) {

        if (!img) return;

        if (caminho === "nenhuma") {

            img.hidden = true;
            img.removeAttribute("src");

            return;
        }

        img.alt = "Logo de " + (nome || "estabelecimento");

        img.onerror = () => {
            img.hidden = true;
        };

        img.onload = () => {
            img.hidden = false;
        };

        img.src = caminho;
        img.hidden = false;
    }

    function aplicar(salao) {

        if (!salao || document.body.dataset.page === "admin") {
            return;
        }

        const visual = normalizar(salao);

        document.body.classList.add("identidade-ativa");

        document.body.dataset.layout = visual.layout;

        aplicarCores(document.body, visual);

        const main = document.querySelector("main.container");

        if (main) {

            let img = main.querySelector(".logo");

            if (!img) {

                img = document.createElement("img");
                img.className = "logo";

                main.prepend(img);
            }

            aplicarLogo(img, visual.logo, salao.nome);
        }

        const seletor = $("servico");

        if (seletor) {

            const anterior = seletor.value;

            seletor.replaceChildren(
                new Option("Escolha o serviço", "")
            );

            visual.servicos.forEach(servico => {

                seletor.add(
                    new Option(servico, servico)
                );

            });

            if (visual.servicos.includes(anterior)) {

                seletor.value = anterior;
            }
        }

        const rotulo = document.querySelector(
            'label[for="barbeiro"]'
        );

        if (rotulo) {

            rotulo.textContent = visual.layout === "barbearia"
                ? "Escolha seu barbeiro"
                : "Escolha seu profissional";
        }

        const link = $("linkProfissional");

        if (link) {

            link.textContent =
                "Sou profissional · acessar minha agenda";
        }

        window.layoutAtualEstabelecimento = visual.layout;
    }

    async function carregarCatalogo() {

        if (!catalogoPromise) {

            catalogoPromise = fetch(
                "img/identidades/catalogo.json",
                { cache: "no-cache" }
            )
                .then(res => {

                    if (!res.ok) throw new Error();

                    return res.json();
                })
                .catch(() => ({

                    logos: [{
                        nome: "Logo original",
                        arquivo: "img/logo.png"
                    }],

                    fundos: [{
                        nome: "Fundo original",
                        arquivo: "img/fundo.png"
                    }]

                }));
        }

        return catalogoPromise;
    }

    function preencherSelect(select, itens, atual, texto) {

        select.replaceChildren(
            new Option(texto, "nenhuma")
        );

        for (const item of itens || []) {

            const arquivo = imagemValida(item.arquivo);

            if (arquivo === "nenhuma") continue;

            select.add(
                new Option(item.nome || arquivo, arquivo)
            );
        }

        if (
            atual !== "nenhuma" &&
            !Array.from(select.options).some(o => o.value === atual)
        ) {
            select.add(new Option(atual, atual));
        }

        select.value = atual;
    }

    function lerEditor() {

        return {

            layout: modeloValido($("modeloIdentidade").value),

            primaria: $("corPrimaria").value,

            fundo: $("corFundo").value,

            painel: $("corPainel").value,

            campos: $("corCampos").value,

            logo: imagemValida($("logoIdentidade").value),

            imagemFundo: imagemValida(
                $("fundoIdentidade").value
            ),

            servicos: obterServicos(
                $("servicosIdentidade").value.split("\\n")
            )
        };
    }

    function atualizarPrevia() {

        const visual = lerEditor();

        aplicarCores($("previaIdentidade"), visual);

        aplicarLogo(
            $("previaLogo"),
            visual.logo,
            estabelecimentoEditor?.nome
        );

        $("previaServico").textContent =
            visual.servicos[0] || "Escolha um serviço";

        $("previaNome").textContent =
            estabelecimentoEditor?.nome || "Seu estabelecimento";
    }

    function preencherEditor(visual) {

        const catalogo = estabelecimentoEditor.catalogo;

        $("modeloIdentidade").value = visual.layout;

        $("corPrimaria").value = visual.primaria;
        $("corFundo").value = visual.fundo;
        $("corPainel").value = visual.painel;
        $("corCampos").value = visual.campos;

        preencherSelect(
            $("logoIdentidade"),
            catalogo.logos,
            visual.logo,
            "Sem logo"
        );

        preencherSelect(
            $("fundoIdentidade"),
            catalogo.fundos,
            visual.imagemFundo,
            "Sem imagem de fundo"
        );

        $("servicosIdentidade").value =
            visual.servicos.join("\\n");

        atualizarPrevia();
    }

    function criarEditor() {

        if ($("formIdentidade")) return;

        const secao = document.createElement("section");

        secao.className = "editor-identidade";

        secao.innerHTML = \`

            <h3>Personalização do estabelecimento</h3>

            <form id="formIdentidade">

                <div class="grade-identidade">

                    <div>

                        <label>Modelo de negócio</label>

                        <select id="modeloIdentidade">

                            <option value="barbearia">
                                Barbearia
                            </option>

                            <option value="beleza">
                                Salão de beleza
                            </option>

                            <option value="maquiagem">
                                Studio de maquiagem
                            </option>

                            <option value="unhas">
                                Studio de unhas
                            </option>

                        </select>

                        <button type="button"
                                id="btnUsarModelo"
                                class="btn-secundario">

                            Usar cores e serviços do modelo

                        </button>

                        <label>Logotipo</label>

                        <select id="logoIdentidade"></select>

                        <label>Imagem de fundo</label>

                        <select id="fundoIdentidade"></select>

                        <div class="grade-cores">

                            <div>
                                <label>Cor principal</label>
                                <input type="color" id="corPrimaria">
                            </div>

                            <div>
                                <label>Cor do fundo</label>
                                <input type="color" id="corFundo">
                            </div>

                            <div>
                                <label>Cor do painel</label>
                                <input type="color" id="corPainel">
                            </div>

                            <div>
                                <label>Cor dos campos</label>
                                <input type="color" id="corCampos">
                            </div>

                        </div>

                        <label>Serviços disponíveis (um por linha)</label>

                        <textarea
                            id="servicosIdentidade"
                            rows="6"
                            maxlength="4000">
                        </textarea>

                    </div>

                    <div>

                        <p>Prévia do estabelecimento</p>

                        <div id="previaIdentidade">

                            <div class="previa-painel">

                                <img id="previaLogo" hidden>

                                <small>AGENDAMENTO ONLINE</small>

                                <h3 id="previaNome"></h3>

                                <p>Serviço</p>

                                <div id="previaServico"></div>

                                <div class="previa-botao">
                                    Confirmar agendamento
                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                <button type="submit" id="btnSalvarIdentidade">
                    Salvar identidade visual
                </button>

                <p id="statusIdentidade" role="status"></p>

            </form>

        \`;

        $("linksSalao").after(secao);

        $("formIdentidade").addEventListener(
            "input",
            atualizarPrevia
        );

        $("formIdentidade").addEventListener(
            "change",
            atualizarPrevia
        );

        $("btnUsarModelo").onclick = () => {

            const layout = $("modeloIdentidade").value;

            preencherEditor(
                normalizar({ layout })
            );
        };

        $("formIdentidade").onsubmit = async evento => {

            evento.preventDefault();

            const atual = estabelecimentoEditor;

            if (
                !atual ||
                atual.carregando ||
                !window.adminLiberado ||
                salaoAdminId !== atual.id
            ) {
                return;
            }

            const visual = lerEditor();

            if (!visual.servicos.length) {

                $("statusIdentidade").textContent =
                    "Informe pelo menos um serviço.";

                return;
            }

            $("btnSalvarIdentidade").disabled = true;

            try {

                await firebase.firestore()
                    .collection("saloes")
                    .doc(atual.id)
                    .update({

                        layout: visual.layout,

                        identidade: {

                            primaria: visual.primaria,

                            fundo: visual.fundo,

                            painel: visual.painel,

                            campos: visual.campos,

                            logo: visual.logo,

                            imagemFundo: visual.imagemFundo

                        },

                        servicos: visual.servicos

                    });

                if (estabelecimentoEditor === atual) {

                    $("statusIdentidade").textContent =
                        "Personalização salva com sucesso!";
                }

            } catch (erro) {

                console.error(erro);

                if (estabelecimentoEditor === atual) {

                    $("statusIdentidade").textContent =
                        "Erro ao salvar a personalização.";
                }

            } finally {

                if (estabelecimentoEditor === atual) {

                    $("btnSalvarIdentidade").disabled = false;
                }
            }
        };
    }

    async function editar(id, salao) {

        criarEditor();

        const atual = {

            id,

            nome: salao.nome,

            catalogo: {
                logos: [],
                fundos: []
            },

            carregando: true

        };

        estabelecimentoEditor = atual;

        $("btnSalvarIdentidade").disabled = true;

        $("statusIdentidade").textContent =
            "Carregando imagens...";

        preencherEditor(normalizar(salao));

        const catalogo = await carregarCatalogo();

        if (
            estabelecimentoEditor !== atual ||
            salaoAdminId !== id
        ) {
            return;
        }

        atual.catalogo = catalogo;

        atual.carregando = false;

        preencherEditor(normalizar(salao));

        $("btnSalvarIdentidade").disabled = false;

        $("statusIdentidade").textContent = "";
    }

    window.IdentidadeSalao = {

        aplicar,

        editar

    };

})();