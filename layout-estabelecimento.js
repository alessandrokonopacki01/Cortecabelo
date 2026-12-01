
/*
 * CorteCabelo — Layout por estabelecimento
 *
 * Lê a preferência salva no Firestore.
 * Não modifica agendamentos ou assinaturas.
 */

(function () {
  "use strict";

  const MODELOS = {
    barbearia: "/layouts/barbearia.css",
    beleza: "/layouts/beleza.css"
  };

  const TIPO = {
    barbearia: "Barbearia",
    beleza: "Beleza e estética"
  };

  function obterSalaoId() {
    const params = new URLSearchParams(
      window.location.search
    );

    const slug = params.get("b");

    if (slug) return slug;

    // Quando o profissional entra pelo PWA,
    // tenta recuperar o salão de sua sessão.
    if (document.body.dataset.page === "barbeiro") {
      try {
        const sessao = JSON.parse(
          localStorage.getItem(
            "cortecabelo_barbeiro_v2"
          ) || "null"
        );

        return sessao?.salaoId || null;
      } catch {
        return null;
      }
    }

    return null;
  }

  function trocarTexto(id, texto) {
    const elemento = document.getElementById(id);

    if (elemento) {
      elemento.textContent = texto;
    }
  }

  function aplicarTextos(layout) {
    const beleza = layout === "beleza";

    const rotuloProfissional =
      document.querySelector(
        'label[for="barbeiro"]'
      );

    if (rotuloProfissional) {
      rotuloProfissional.textContent = beleza
        ? "Escolha seu profissional"
        : "Escolha seu barbeiro";
    }

    const linkProfissional =
      document.getElementById("linkProfissional");

    if (linkProfissional) {
      linkProfissional.textContent = beleza
        ? "Sou profissional · acessar minha agenda"
        : "Sou barbeiro · acessar minha agenda";
    }

    if (beleza) {
      document.title = document.title.replace(
        /Barbearia|Barbeiro/gi,
        "Estabelecimento"
      );
    }
  }

  function aplicarLayout(layout) {
    const escolhido = MODELOS[layout]
      ? layout
      : "barbearia";

    const anterior = document.getElementById(
      "cssLayoutEstabelecimento"
    );

    if (anterior) {
      anterior.remove();
    }

    const link = document.createElement("link");

    link.id = "cssLayoutEstabelecimento";
    link.rel = "stylesheet";
    link.href = MODELOS[escolhido];

    document.head.appendChild(link);

    document.documentElement.dataset.layout =
      escolhido;

    document.body.dataset.layout = escolhido;

    aplicarTextos(escolhido);

    // Disponibiliza a configuração às outras
    // funcionalidades, sem sobrescrevê-las.
    window.layoutAtualEstabelecimento = escolhido;
  }

  async function iniciar() {
    const salaoId = obterSalaoId();

    if (
      !salaoId ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(salaoId) ||
      salaoId.length > 45
    ) {
      aplicarLayout("barbearia");
      return;
    }

    try {
      const snapshot = await firebase
        .firestore()
        .collection("saloes")
        .doc(salaoId)
        .get();

      if (!snapshot.exists) {
        aplicarLayout("barbearia");
        return;
      }

      const salao = snapshot.data();

      aplicarLayout(
        salao.layout || "barbearia"
      );

      if (salao.nome) {
        document.title =
          `${TIPO[salao.layout] || "Agendamento"} | ` +
          salao.nome;
      }

    } catch (erro) {
      console.error(
        "Erro ao carregar layout:",
        erro
      );

      aplicarLayout("barbearia");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      iniciar
    );
  } else {
    iniciar();
  }
})();
