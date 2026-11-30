/* =========================================================
   SoftInventory — script.js
   Padrão IIFE (funciona via file:// sem servidor).
   Para produção com bundler, migre para ES Modules.
   ========================================================= */
(function () {
  'use strict';

  /* ===== Constantes configuráveis ===== */
  const STORAGE_KEY          = 'softinventory.produtos';
  const STORAGE_VERSION      = 2;
  const LIMIAR_ESTOQUE_BAIXO = 5;
  const DIAS_ALERTA_VALIDADE = 7;
  const MAX_CODIGO           = 50;
  const MAX_NOME             = 120;
  const MAX_CATEGORIA        = 60;

  /* ===== Formatadores (Intl) ===== */
  const fmtMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const fmtData  = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });

  /* ===== Cache de DOM ===== */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const dom = {
    form:        $('#formProduto'),
    tbody:       $('#tabelaEstoque tbody'),
    busca:       $('#busca'),
    alertas:     $('#alertas'),
    toasts:      $('#toasts'),
    exportar:    $('#exportar'),
    importar:    $('#importar'),
    imprimir:    $('#imprimir'),
    arquivo:     $('#arquivoImport'),
    dlg:         $('#dlgMov'),
    formMov:     $('#formMov'),
    dlgTitulo:   $('#dlgTitulo'),
    dlgProduto:  $('#dlgProduto'),
    dlgQtd:      $('#dlgQtd'),
    dlgCancelar: $('#dlgCancelar'),
  };

  /* ===== Estado ===== */
  let produtos = [];
  let movPendente = null; // { codigo, delta }

  /* =========================================================
     STORAGE — com try/catch, versionamento e migração
     ========================================================= */
  function carregar() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const data = JSON.parse(raw);
      // Novo formato versionado
      if (data && Array.isArray(data.itens) && data.versao === STORAGE_VERSION) {
        return data.itens;
      }
      // Migração: array legado
      if (Array.isArray(data)) return data;
      // Formato novo mas versão anterior — assume compatível
      if (data && Array.isArray(data.itens)) return data.itens;
      return [];
    } catch (e) {
      console.error('Erro ao carregar estoque:', e);
      toast('Dados corrompidos. Iniciando com estoque vazio.', 'error');
      return [];
    }
  }

  function salvar() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        versao: STORAGE_VERSION,
        atualizadoEm: new Date().toISOString(),
        itens: produtos,
      }));
    } catch (e) {
      // Pode ocorrer QuotaExceededError
      toast('Falha ao salvar: armazenamento cheio ou indisponível.', 'error');
    }
  }

  /* =========================================================
     TOASTS
     ========================================================= */
  function toast(msg, tipo = 'info') {
    const el = document.createElement('div');
    el.className = `toast toast--${tipo}`;
    el.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
    el.textContent = msg;
    dom.toasts.appendChild(el);
    setTimeout(() => {
      el.classList.add('toast--saindo');
      setTimeout(() => el.remove(), 300);
    }, 3500);
  }

  /* =========================================================
     VALIDAÇÃO
     ========================================================= */
  function validar(dados) {
    const erros = [];
    if (!dados.codigo) erros.push('Código é obrigatório');
    if (dados.codigo.length > MAX_CODIGO) erros.push('Código muito longo');
    if (!dados.nome) erros.push('Nome é obrigatório');
    if (dados.nome.length > MAX_NOME) erros.push('Nome muito longo');
    if (dados.categoria.length > MAX_CATEGORIA) erros.push('Categoria muito longa');
    if (!Number.isFinite(dados.quantidade) || dados.quantidade < 0)
      erros.push('Quantidade inválida');
    if (!Number.isFinite(dados.precoCusto) || dados.precoCusto < 0)
      erros.push('Preço de custo inválido');
    if (!Number.isFinite(dados.precoVenda) || dados.precoVenda < 0)
      erros.push('Preço de venda inválido');
    if (dados.precoVenda < dados.precoCusto)
      erros.push('Preço de venda não pode ser menor que o custo');
    if (dados.validade && !/^\d{4}-\d{2}-\d{2}$/.test(dados.validade))
      erros.push('Data de validade inválida');
    if (produtos.some(p => p.codigo === dados.codigo))
      erros.push(`Código "${dados.codigo}" já cadastrado`);

    return erros;
  }

  /* =========================================================
     RENDERIZAÇÃO — com DocumentFragment e escape de HTML
     ========================================================= */
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function formatarData(iso) {
    if (!iso) return '—';
    const d = new Date(`${iso}T00:00:00Z`);
    return isNaN(d.getTime()) ? iso : fmtData.format(d);
  }

  function statusValidade(iso) {
    if (!iso) return null;
    const hoje = new Date();
    const venc = new Date(`${iso}T00:00:00Z`);
    const dias = Math.ceil((venc - hoje) / 86_400_000);
    if (dias < 0) return 'vencido';
    if (dias <= DIAS_ALERTA_VALIDADE) return 'proximo';
    return 'ok';
  }

  function renderizar() {
    const filtro = dom.busca.value.trim().toLowerCase();
    const lista = filtro
      ? produtos.filter(p =>
          p.codigo.toLowerCase().includes(filtro) ||
          p.nome.toLowerCase().includes(filtro) ||
          (p.categoria || '').toLowerCase().includes(filtro))
      : produtos;

    const frag = document.createDocumentFragment();

    if (lista.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 8;
      td.className = 'vazio';
      td.textContent = filtro ? 'Nenhum produto encontrado' : 'Nenhum produto cadastrado';
      tr.appendChild(td);
      frag.appendChild(tr);
    } else {
      for (const p of lista) {
        const tr = document.createElement('tr');
        tr.dataset.codigo = p.codigo;

        const baixo = p.quantidade <= LIMIAR_ESTOQUE_BAIXO;
        const status = statusValidade(p.validade);

        tr.innerHTML = `
          <td>${escapeHtml(p.codigo)}</td>
          <td>${escapeHtml(p.nome)}</td>
          <td>${escapeHtml(p.categoria || '—')}</td>
          <td class="numeric ${baixo ? 'baixo' : ''}">${p.quantidade}${baixo ? ' ⚠' : ''}</td>
          <td class="numeric">${fmtMoeda.format(p.precoCusto)}</td>
          <td class="numeric">${fmtMoeda.format(p.precoVenda)}</td>
          <td class="${status ? 'validade-' + status : ''}">${formatarData(p.validade)}</td>
          <td class="acoes">
            <button type="button" class="btn btn--sm" data-acao="entrada">+ Entrada</button>
            <button type="button" class="btn btn--sm" data-acao="saida">− Saída</button>
            <button type="button" class="btn btn--sm btn--danger" data-acao="excluir">Excluir</button>
          </td>
        `;
        frag.appendChild(tr);
      }
    }

    dom.tbody.replaceChildren(frag);
    atualizarAlertas();
  }

  function atualizarAlertas() {
    const baixos = produtos.filter(p => p.quantidade <= LIMIAR_ESTOQUE_BAIXO);
    const vencendo = produtos.filter(p => {
      const s = statusValidade(p.validade);
      return s === 'proximo' || s === 'vencido';
    });

    dom.alertas.replaceChildren();

    if (baixos.length) {
      const div = document.createElement('div');
      div.className = 'alerta alerta--baixo';
      div.innerHTML =
        `<strong>Estoque baixo (≤ ${LIMIAR_ESTOQUE_BAIXO}):</strong> ` +
        baixos.map(p => escapeHtml(p.nome)).join(', ');
      dom.alertas.appendChild(div);
    }
    if (vencendo.length) {
      const div = document.createElement('div');
      div.className = 'alerta alerta--validade';
      div.innerHTML =
        `<strong>Validade próxima (≤ ${DIAS_ALERTA_VALIDADE} dias) ou vencida:</strong> ` +
        vencendo.map(p => escapeHtml(p.nome)).join(', ');
      dom.alertas.appendChild(div);
    }
  }

  /* =========================================================
     AÇÕES DE NEGÓCIO
     ========================================================= */
  function adicionarProduto(e) {
    e.preventDefault();
    const fd = new FormData(dom.form);

    const dados = {
      codigo:      String(fd.get('codigo') || '').trim(),
      nome:        String(fd.get('nome') || '').trim(),
      categoria:   String(fd.get('categoria') || '').trim(),
      quantidade:  Number(fd.get('quantidade')),
      precoCusto:  Number(fd.get('precoCusto')),
      precoVenda:  Number(fd.get('precoVenda')),
      validade:    fd.get('validade') ? String(fd.get('validade')) : null,
      criadoEm:    new Date().toISOString(),
    };

    const erros = validar(dados);
    if (erros.length) {
      toast(erros.join(' • '), 'error');
      return;
    }

    produtos.push(dados);
    salvar();
    renderizar();
    dom.form.reset();
    dom.form.querySelector('#codigo').focus();
    toast('Produto cadastrado com sucesso', 'success');
  }

  function aplicarMovimentacao() {
    if (!movPendente) return;
    const { codigo, delta } = movPendente;
    const p = produtos.find(x => x.codigo === codigo);
    if (!p) return;

    const novaQtd = p.quantidade + delta;
    if (novaQtd < 0) {
      toast('Quantidade insuficiente em estoque', 'error');
      return;
    }
    p.quantidade = novaQtd;
    salvar();
    renderizar();
    toast(`${delta > 0 ? 'Entrada' : 'Saída'} de ${Math.abs(delta)} registrada`, 'success');
  }

  function excluirProduto(codigo) {
    if (!window.confirm(`Excluir o produto "${codigo}"? Esta ação não pode ser desfeita.`)) return;
    produtos = produtos.filter(p => p.codigo !== codigo);
    salvar();
    renderizar();
    toast('Produto excluído', 'success');
  }

  /* =========================================================
     DIÁLOGO DE MOVIMENTAÇÃO
     ========================================================= */
  function abrirDialogo(codigo, delta) {
    const p = produtos.find(x => x.codigo === codigo);
    if (!p) return;
    movPendente = { codigo, delta };
    dom.dlgTitulo.textContent = delta > 0 ? 'Registrar entrada' : 'Registrar saída';
    dom.dlgProduto.textContent = `${p.nome} — estoque atual: ${p.quantidade}`;
    dom.dlgQtd.value = '1';
    dom.dlgQtd.max = delta > 0 ? '' : String(p.quantidade);
    dom.dlg.showModal();
    dom.dlgQtd.focus();
    dom.dlgQtd.select();
  }

  dom.dlgCancelar.addEventListener('click', () => {
    movPendente = null;
    dom.dlg.close();
  });

  dom.formMov.addEventListener('submit', (e) => {
    e.preventDefault();
    const qtd = parseInt(dom.dlgQtd.value, 10);
    if (!Number.isInteger(qtd) || qtd <= 0) {
      toast('Informe uma quantidade inteira maior que zero', 'error');
      return;
    }
    movPendente.delta *= qtd; // ajusta sinal/quantidade
    dom.dlg.close();
    aplicarMovimentacao();
    movPendente = null;
  });

  /* =========================================================
     EXPORTAR / IMPORTAR
     ========================================================= */
  function exportar() {
    const payload = { versao: STORAGE_VERSION, exportadoEm: new Date().toISOString(), itens: produtos };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `estoque-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Backup exportado', 'success');
  }

  async function importar(file) {
    try {
      const txt = await file.text();
      const data = JSON.parse(txt);
      const itens = Array.isArray(data) ? data : data.itens;
      if (!Array.isArray(itens)) throw new Error('Formato de arquivo inválido');

      // Sanitização básica dos dados importados
      const limpos = itens
        .filter(p => p && p.codigo && p.nome)
        .map(p => ({
          codigo:     String(p.codigo).slice(0, MAX_CODIGO),
          nome:       String(p.nome).slice(0, MAX_NOME),
          categoria:  String(p.categoria || '').slice(0, MAX_CATEGORIA),
          quantidade: Math.max(0, parseInt(p.quantidade, 10) || 0),
          precoCusto: Math.max(0, Number(p.precoCusto) || 0),
          precoVenda: Math.max(0, Number(p.precoVenda) || 0),
          validade:   /^\d{4}-\d{2}-\d{2}$/.test(p.validade) ? p.validade : null,
          criadoEm:   p.criadoEm || new Date().toISOString(),
        }));

      if (!limpos.length) throw new Error('Nenhum produto válido no arquivo');
      if (!window.confirm(`Importar ${limpos.length} produto(s)? O estoque atual será substituído.`)) return;

      produtos = limpos;
      salvar();
      renderizar();
      toast(`${limpos.length} produto(s) importado(s)`, 'success');
    } catch (e) {
      toast('Erro ao importar: ' + e.message, 'error');
    }
  }

  /* =========================================================
     EVENTOS — delegação onde possível
     ========================================================= */
  dom.form.addEventListener('submit', adicionarProduto);

  // Delegação de eventos na tabela (evita handlers inline / globais)
  dom.tbody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-acao]');
    if (!btn) return;
    const tr = btn.closest('tr');
    const codigo = tr?.dataset.codigo;
    if (!codigo) return;

    const acao = btn.dataset.acao;
    if (acao === 'entrada') abrirDialogo(codigo, +1);
    else if (acao === 'saida') abrirDialogo(codigo, -1);
    else if (acao === 'excluir') excluirProduto(codigo);
  });

  dom.busca.addEventListener('input', renderizar);
  dom.exportar.addEventListener('click', exportar);
  dom.imprimir.addEventListener('click', () => window.print());

  dom.importar.addEventListener('click', () => dom.arquivo.click());
  dom.arquivo.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) importar(file);
    e.target.value = ''; // permite reimportar o mesmo arquivo
  });

  /* =========================================================
     INICIALIZAÇÃO
     ========================================================= */
  function init() {
    produtos = carregar();
    renderizar();
  }

  // Aguarda DOM pronto caso script esteja no <head>
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();