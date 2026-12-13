'use strict';
// Casos fictícios incorporados para instalação offline.
const EXEMPLOS = {"pendencias":{"texto":"DOCUMENTO FICTÍCIO PARA DEMONSTRAÇÃO\nImóvel: Sítio Esperança (fictício)\nMunicípio: Piripiri\nUF: PI\nÁrea (ha): 25,00\n","sistema_referencia":"EPSG:4326","imovel":{"type":"Feature","properties":{"id":"IMOVEL-DEMO-01"},"geometry":{"type":"Polygon","coordinates":[[[-41.72,-4.28],[-41.716,-4.28],[-41.716,-4.276000000000001],[-41.72,-4.276000000000001],[-41.72,-4.28]]]}},"base":{"type":"FeatureCollection","features":[{"type":"Feature","properties":{"id":"BASE-DEMO-02"},"geometry":{"type":"Polygon","coordinates":[[[-41.717,-4.279],[-41.713,-4.279],[-41.713,-4.275],[-41.717,-4.275],[-41.717,-4.279]]]}},{"type":"Feature","properties":{"id":"BASE-DEMO-03"},"geometry":{"type":"Polygon","coordinates":[[[-41.7,-4.28],[-41.696000000000005,-4.28],[-41.696000000000005,-4.276000000000001],[-41.7,-4.276000000000001],[-41.7,-4.28]]]}}]},"revisao_confirmada":true,"tolerancia_percentual":5},"sem_alertas":{"texto":"DOCUMENTO FICTÍCIO PARA DEMONSTRAÇÃO\nImóvel: Sítio Esperança (fictício)\nMunicípio: Piripiri\nUF: PI\nÁrea (ha): 19,727835\n","sistema_referencia":"EPSG:4326","imovel":{"type":"Feature","properties":{"id":"IMOVEL-DEMO-01"},"geometry":{"type":"Polygon","coordinates":[[[-41.72,-4.28],[-41.716,-4.28],[-41.716,-4.276000000000001],[-41.72,-4.276000000000001],[-41.72,-4.28]]]}},"base":{"type":"FeatureCollection","features":[{"type":"Feature","properties":{"id":"BASE-DEMO-03"},"geometry":{"type":"Polygon","coordinates":[[[-41.7,-4.28],[-41.696000000000005,-4.28],[-41.696000000000005,-4.276000000000001],[-41.7,-4.276000000000001],[-41.7,-4.28]]]}}]},"revisao_confirmada":true,"tolerancia_percentual":5},"invalido":{"texto":"DOCUMENTO FICTÍCIO PARA DEMONSTRAÇÃO\nImóvel: Sítio Esperança (fictício)\nMunicípio: Piripiri\nUF: PI\nÁrea (ha): 25,00\n","sistema_referencia":"EPSG:4326","imovel":{"type":"Feature","properties":{"id":"IMOVEL-DEMO-01"},"geometry":{"type":"Polygon","coordinates":[[[-41.72,-4.28],[-41.716,-4.276000000000001],[-41.716,-4.28],[-41.72,-4.276000000000001],[-41.72,-4.28]]]}},"base":{"type":"FeatureCollection","features":[{"type":"Feature","properties":{"id":"BASE-DEMO-02"},"geometry":{"type":"Polygon","coordinates":[[[-41.717,-4.279],[-41.713,-4.279],[-41.713,-4.275],[-41.717,-4.275],[-41.717,-4.279]]]}},{"type":"Feature","properties":{"id":"BASE-DEMO-03"},"geometry":{"type":"Polygon","coordinates":[[[-41.7,-4.28],[-41.696000000000005,-4.28],[-41.696000000000005,-4.276000000000001],[-41.7,-4.276000000000001],[-41.7,-4.28]]]}}]},"revisao_confirmada":true,"tolerancia_percentual":5}};

const $ = id => document.getElementById(id);
const campos = {imovel: 'Nome do imóvel', municipio: 'Município', uf: 'UF', area_ha: 'Área declarada (ha)'};
const situacoes = {
  a_conferir: 'A conferir',
  em_conferencia: 'Em conferência',
  conferido: 'Conferido com justificativa'
};
const estados = {
  inconclusivo: 'Há etapas que precisam ser concluídas',
  pendencias_identificadas: 'Há dados para revisar',
  sem_alertas_nos_testes_executados: 'Sem alertas nos testes executados'
};
const origens = {
  pendencias: 'Exemplo fictício com pendências',
  sem_alertas: 'Exemplo fictício sem alertas',
  invalido: 'Exemplo fictício com perímetro inválido'
};
const decimal = new Intl.NumberFormat('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const formatar = valor => Number.isFinite(valor) ? decimal.format(valor) : 'Não calculada';
const svgNS = 'http://www.w3.org/2000/svg';
let origemCaso = '';
let dataRevisao = null;
let ultimaRevisao = null;
let justificativas = {};
let devolutivas = new Map();
let relatorio = null;
let casoAnalisado = null;
let modoProprietario = false;
let destaque = null;

function criar(tag, texto, classe) {
  const item = document.createElement(tag);
  if (texto !== undefined) item.textContent = texto;
  if (classe) item.className = classe;
  return item;
}

function objeto(valor) {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor);
}

function dataValida(valor) {
  return typeof valor === 'string' && Number.isFinite(Date.parse(valor)) ? valor : null;
}

function atualizarRevisao() {
  const data = dataRevisao || ultimaRevisao;
  const momento = data ? new Date(data).toLocaleString('pt-BR') : '';
  $('estado-revisao').textContent = dataRevisao
    ? 'Conferência dos campos registrada em ' + momento + '.'
    : ultimaRevisao
      ? 'Conferência anterior em ' + momento + '. Confira os campos desta versão.'
      : 'Conferência dos campos ainda não registrada.';
}

function invalidarResultado(mensagem = 'Verifique os dados e perímetros para atualizar o dossiê.') {
  relatorio = null;
  casoAnalisado = null;
  destaque = null;
  $('conteudo').replaceChildren();
  $('resumo-proprietario').replaceChildren();
  $('orientacao').textContent = mensagem;
  $('erro').textContent = '';
  $('erro-analise').textContent = '';
  for (const id of ['baixar', 'salvar', 'imprimir']) $(id).disabled = true;
}

function invalidarDados({documentais = false, mapa = false} = {}) {
  if (documentais) {
    $('confirmar').checked = false;
    dataRevisao = null;
    atualizarRevisao();
  }
  const haviaDevolutiva = devolutivas.size > 0;
  devolutivas.clear();
  invalidarResultado(haviaDevolutiva
    ? 'Os dados mudaram. Verifique novamente e registre a devolutiva desta versão.'
    : undefined);
  if (mapa) desenharMapa();
  else limparDestaque();
}

function preencherCampos(extraidos, revisao = {}) {
  for (const [chave, campo] of Object.entries(extraidos)) {
    const informado = Object.hasOwn(revisao, chave) ? revisao[chave] : campo.valor;
    $('campo-' + chave).value = typeof informado === 'string' || Number.isFinite(informado) ? informado : '';
    $('fonte-' + chave).textContent = campo.origem.join(' | ') || 'Campo não localizado.';
  }
}

for (const [chave, rotulo] of Object.entries(campos)) {
  const grupo = criar('div');
  const id = 'campo-' + chave;
  const label = criar('label', rotulo);
  label.htmlFor = id;
  const input = criar('input');
  input.id = id;
  input.autocomplete = 'off';
  const fonte = criar('small', '', 'source');
  fonte.id = 'fonte-' + chave;
  input.setAttribute('aria-describedby', fonte.id);
  grupo.append(label, input, fonte);
  $('campos').append(grupo);
  input.addEventListener('input', () => {
    delete justificativas[chave];
    invalidarDados({documentais: true});
  });
}

function carregarCaso(caso, origem, importado = false) {
  if (!objeto(caso)) throw new Error('O caso deve ser um objeto JSON.');
  const texto = caso.texto ?? '';
  const extraidos = DocRural.extrair(texto);
  const meta = importado && objeto(caso.dossie) && caso.dossie.versao === 1 ? caso.dossie : null;
  origemCaso = typeof meta?.origem === 'string' && meta.origem.trim() ? meta.origem.slice(0, 200) : origem;
  $('origem-caso').textContent = importado && origemCaso !== origem ? origem + ' | ' + origemCaso : origemCaso;
  $('texto').value = texto;
  $('geometria').value = JSON.stringify(caso.imovel ?? null, null, 2);
  $('base').value = JSON.stringify(caso.base ?? null, null, 2);
  $('referencia').value = caso.sistema_referencia ?? '';
  $('tolerancia').value = caso.tolerancia_percentual ?? 5;
  preencherCampos(extraidos, objeto(caso.revisao) ? caso.revisao : {});
  dataRevisao = caso.revisao_confirmada === true ? dataValida(meta?.revisao_em) : null;
  ultimaRevisao = dataRevisao || dataValida(meta?.ultima_revisao_em);
  $('confirmar').checked = Boolean(dataRevisao);
  atualizarRevisao();
  justificativas = {};
  for (const chave of Object.keys(campos)) {
    const justificativa = meta?.justificativas?.[chave];
    if (typeof justificativa === 'string') justificativas[chave] = justificativa.slice(0, 500);
  }
  devolutivas = new Map();
  invalidarResultado('Confira os campos e execute a verificação para gerar a devolutiva.');
  desenharMapa();
  if (meta) verificar(meta.devolutivas);
}

function lerCaso() {
  if (!$('tolerancia').value.trim()) throw new Error('Preencha a tolerância didática.');
  const revisao = Object.fromEntries(Object.keys(campos).map(chave => [chave, $('campo-' + chave).value]));
  return {
    texto: $('texto').value,
    revisao,
    revisao_confirmada: $('confirmar').checked,
    sistema_referencia: $('referencia').value.trim(),
    tolerancia_percentual: Number($('tolerancia').value),
    imovel: JSON.parse($('geometria').value),
    base: JSON.parse($('base').value)
  };
}

function lerContorno(feature) {
  try {
    return DocRural.lerPoligono(feature);
  } catch {
    return null;
  }
}

function limparDestaque() {
  $('mapa').querySelectorAll('.poligono-comum').forEach(item => item.remove());
  $('legenda-comum').hidden = true;
}

function desenharMapa(caso = null) {
  const mapa = $('mapa');
  mapa.replaceChildren();
  $('legenda-comum').hidden = true;
  let imovel, base;
  try {
    if ((caso?.sistema_referencia ?? $('referencia').value.trim()) !== 'EPSG:4326') return;
    imovel = caso ? caso.imovel : JSON.parse($('geometria').value);
    base = caso ? caso.base : JSON.parse($('base').value);
  } catch {
    return;
  }

  const contorno = lerContorno(imovel);
  const registros = Array.isArray(base?.features) ? base.features.slice(0, 100) : [];
  const contornos = [];
  const porId = new Map();
  for (const registro of registros) {
    const pontos = lerContorno(registro);
    const id = registro?.properties?.id;
    // O motor considera a primeira ocorrência de um identificador.
    if (!porId.has(id)) porId.set(id, pontos);
    if (pontos) contornos.push({pontos, id: id || 'Base de comparação', classe: 'poligono-base'});
  }
  if (contorno) contornos.push({pontos: contorno, id: 'Imóvel', classe: 'poligono-imovel'});
  if (!contornos.length) return;

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const {pontos} of contornos) {
    for (const [x, y] of pontos) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }
  const escala = Math.min(550 / (maxX - minX || 1), 200 / (maxY - minY || 1));
  const centroX = 300 - (maxX - minX) * escala / 2;
  const centroY = 125 + (maxY - minY) * escala / 2;

  const registroDestacado = porId.get(destaque);
  if (contorno && registroDestacado) {
    const comum = DocRural.intersecao(contorno, registroDestacado);
    if (comum.length >= 3) {
      contornos.push({pontos: comum, id: 'Área em comum com ' + destaque, classe: 'poligono-comum'});
      $('legenda-comum').hidden = false;
    }
  }

  for (const {pontos, id, classe} of contornos) {
    const desenho = document.createElementNS(svgNS, 'polygon');
    desenho.setAttribute('points', pontos.map(([x, y]) => [
      centroX + (x - minX) * escala,
      centroY - (y - minY) * escala
    ].join(',')).join(' '));
    desenho.setAttribute('class', 'poligono ' + classe);
    const titulo = document.createElementNS(svgNS, 'title');
    titulo.textContent = id;
    desenho.append(titulo);
    mapa.append(desenho);
  }
}

function montarPendencias(resultado) {
  const itens = [];
  for (const {codigo, mensagem} of resultado.pendencias) {
    if (codigo === 'SOBREPOSICAO') continue;
    if (codigo === 'AREA_DIVERGENTE') {
      const campo = resultado.campos.area_ha;
      itens.push({
        id: codigo,
        titulo: 'A área informada difere da área do desenho',
        evidencia: formatar(campo.valor) + ' ha informados · ' + formatar(resultado.area_estimada_ha)
          + ' ha estimados · diferença de ' + formatar(Math.abs(campo.valor - resultado.area_estimada_ha))
          + ' ha (' + formatar(resultado.divergencia_percentual) + '%).',
        fonte: (campo.origem.join(' | ') || 'Área preenchida na revisão') + ' / Perímetro do imóvel fornecido no caso.',
        proximo: 'Peça ao técnico para conferir se o documento e o desenho correspondem ao mesmo imóvel e à mesma versão.'
      });
      continue;
    }
    const chave = codigo.startsWith('CAMPO_') ? codigo.slice(6).toLowerCase() : codigo === 'UF_INVALIDA' ? 'uf' : null;
    const campo = resultado.campos[chave];
    itens.push({
      id: codigo,
      titulo: campo ? 'Confira ' + campos[chave] : 'Revise o desenho do imóvel',
      evidencia: campo ? 'Campo ausente, inválido ou com informação ambígua.' : mensagem,
      fonte: campo ? campo.origem.join(' | ') || 'Trecho correspondente ausente no texto fornecido.' : 'Perímetro do imóvel fornecido no caso.',
      proximo: campo ? 'Localize a informação no documento de referência e confira o preenchimento com o técnico.' : 'Peça ao responsável um arquivo de perímetro que possa ser conferido.'
    });
  }
  for (const registro of resultado.sobreposicoes) {
    itens.push({
      id: 'SOBREPOSICAO:' + registro.id,
      titulo: 'Os desenhos têm uma área em comum',
      evidencia: formatar(registro.area_ha) + ' ha em comum com ' + registro.id
        + ' (' + formatar(registro.percentual_do_imovel) + '% da área estimada do imóvel).',
      fonte: 'Perímetro do imóvel e registro ' + registro.id + ' da base fornecida.',
      proximo: 'Peça ao técnico para comparar os dois desenhos e conferir a origem dos limites.',
      registro: registro.id
    });
  }
  for (const [indice, mensagem] of resultado.inconclusivos.entries()) {
    itens.push({
      id: 'INCONCLUSIVO:' + indice,
      titulo: 'Etapa a completar',
      evidencia: mensagem,
      fonte: 'Verificações deste caso.',
      proximo: 'Complete a informação indicada e execute a verificação novamente.',
      inconclusivo: true
    });
  }
  return itens;
}

function adicionarDado(lista, rotulo, valor) {
  lista.append(criar('dt', rotulo), criar('dd', valor));
}

function preencherIdentificacao(destino, resultado) {
  const dados = criar('dl', undefined, 'identificacao');
  const {imovel, municipio, uf} = resultado.campos;
  adicionarDado(dados, 'Imóvel', imovel.valor || 'A informar');
  adicionarDado(dados, 'Município / UF', [municipio.valor, uf.valor].filter(Boolean).join(' / ') || 'A informar');
  adicionarDado(dados, 'Área informada', Number.isFinite(resultado.campos.area_ha.valor) ? formatar(resultado.campos.area_ha.valor) + ' ha' : 'A informar');
  adicionarDado(dados, 'Área estimada no desenho', Number.isFinite(resultado.area_estimada_ha) ? formatar(resultado.area_estimada_ha) + ' ha' : 'Não calculada');
  destino.append(dados);
}

function renderizarResumo(itens) {
  const destino = $('resumo-proprietario');
  destino.replaceChildren(
    criar('h3', 'Devolutiva de conferência'),
    criar('p', origemCaso, 'muted'),
    criar('p', new Date(relatorio.gerado_em).toLocaleString('pt-BR'), 'muted')
  );
  preencherIdentificacao(destino, relatorio);
  destino.append(criar('p', estados[relatorio.status], 'status'));
  if (!itens.length) destino.append(criar('p', 'As verificações executadas não apontaram alertas nos dados fornecidos.'));
  for (const item of itens) {
    const anotacao = devolutivas.get(item.id);
    const bloco = criar('article', undefined, 'pendencia');
    const conferido = anotacao?.situacao === 'conferido';
    bloco.append(
      criar('h4', item.titulo),
      criar('p', situacoes[anotacao?.situacao ?? 'a_conferir'], 'selo'),
      criar('p', item.evidencia)
    );
    if (!conferido) bloco.append(criar('p', 'Próximo passo sugerido — ' + item.proximo));
    if (anotacao?.nota.trim()) bloco.append(criar('p', 'Devolutiva registrada — ' + anotacao.nota, 'quebras'));
    destino.append(bloco);
  }
  destino.append(criar('p', 'Triagem didática baseada nos dados fornecidos. Resultado destinado à preparação da conferência.', 'note'));
}

function mostrarIntersecao(id, botao) {
  destaque = destaque === id ? null : id;
  for (const controle of document.querySelectorAll('#conteudo [data-registro]')) {
    const ativo = controle.dataset.registro === destaque;
    controle.setAttribute('aria-pressed', String(ativo));
    controle.textContent = ativo ? 'Ocultar destaque no mapa' : 'Destacar no mapa';
  }
  desenharMapa(casoAnalisado);
  if (destaque) $('mapa').scrollIntoView({block: 'nearest'});
  botao.focus({preventScroll: true});
}

function renderizarPendencia(destino, item, indice, itens) {
  const bloco = criar('article', undefined, 'pendencia');
  bloco.append(criar('h3', item.titulo), criar('p', item.evidencia), criar('p', 'Fonte — ' + item.fonte, 'muted quebras'),
    criar('p', 'Próximo passo sugerido — ' + item.proximo));

  if (item.registro) {
    const botao = criar('button', 'Destacar no mapa');
    botao.dataset.registro = item.registro;
    botao.setAttribute('aria-pressed', 'false');
    botao.addEventListener('click', () => mostrarIntersecao(item.registro, botao));
    bloco.append(botao);
  }

  if (!item.inconclusivo) {
    const nota = criar('textarea');
    nota.id = 'devolutiva-' + indice;
    nota.rows = 2;
    nota.maxLength = 700;
    const status = criar('select');
    status.id = 'situacao-' + indice;
    for (const [chave, rotulo] of Object.entries(situacoes)) {
      const opcao = criar('option', rotulo);
      opcao.value = chave;
      status.append(opcao);
    }
    const anotacao = devolutivas.get(item.id);
    nota.value = anotacao?.nota || '';
    status.value = anotacao?.situacao || 'a_conferir';
    const rotuloSituacao = criar('label', 'Situação da conferência');
    rotuloSituacao.htmlFor = status.id;
    const rotuloNota = criar('label', 'Justificativa ou orientação ao proprietário');
    rotuloNota.htmlFor = nota.id;
    const opcaoConferido = status.querySelector('[value="conferido"]');
    opcaoConferido.disabled = !nota.value.trim();
    const atualizar = () => {
      opcaoConferido.disabled = !nota.value.trim();
      if (opcaoConferido.disabled && status.value === 'conferido') status.value = 'em_conferencia';
      if (!nota.value.trim() && status.value === 'a_conferir') devolutivas.delete(item.id);
      else devolutivas.set(item.id, {situacao: status.value, nota: nota.value});
      renderizarResumo(itens);
    };
    status.addEventListener('change', atualizar);
    nota.addEventListener('input', atualizar);
    bloco.append(rotuloSituacao, status, rotuloNota, nota);
  }
  destino.append(bloco);
}

function renderizarConferencia(itens) {
  const destino = $('conteudo');
  destino.replaceChildren(criar('p', estados[relatorio.status], 'status'));
  preencherIdentificacao(destino, relatorio);
  if (!itens.length) destino.append(criar('p', 'As verificações executadas não apontaram alertas nos dados fornecidos.'));
  itens.forEach((item, indice) => renderizarPendencia(destino, item, indice, itens));

  const detalhes = criar('details');
  detalhes.append(criar('summary', 'Fontes, valores revisados e testes executados'));
  for (const [chave, campo] of Object.entries(relatorio.campos)) {
    const dados = criar('dl', undefined, 'identificacao');
    adicionarDado(dados, 'Origem', campo.origem.join(' | ') || 'Campo não localizado.');
    const exibir = valor => valor === null || valor === '' ? '—' : String(valor);
    adicionarDado(dados, 'Valor extraído', exibir(campo.valor_extraido));
    adicionarDado(dados, 'Valor usado na análise', exibir(campo.valor));
    detalhes.append(criar('h4', campos[chave]), dados);
    if (campo.editado) {
      const nota = criar('textarea');
      nota.id = 'justificativa-' + chave;
      nota.rows = 2;
      nota.maxLength = 500;
      nota.value = justificativas[chave] || '';
      nota.addEventListener('input', () => { justificativas[chave] = nota.value; });
      const label = criar('label', 'Justificativa da alteração');
      label.htmlFor = nota.id;
      detalhes.append(label, nota);
    }
  }
  detalhes.append(criar('h4', 'Verificações executadas'));
  if (relatorio.testes_executados.length) {
    const lista = criar('ul');
    for (const teste of relatorio.testes_executados) {
      const rotulo = {
        perimetro_simples_convexo_fechado: 'Formato e fechamento do perímetro',
        comparacao_area_declarada: 'Comparação da área informada com a área estimada'
      }[teste] || teste.replace(/^intersecao_com_(\d+)_registros$/, 'Comparação espacial com $1 registro(s)');
      lista.append(criar('li', rotulo));
    }
    detalhes.append(lista);
  } else {
    detalhes.append(criar('p', 'Nenhuma verificação espacial pôde ser concluída.'));
  }
  destino.append(detalhes);
}

function restaurarDevolutivas(itens, registros) {
  if (!Array.isArray(registros)) return;
  const ids = new Set(itens.filter(item => !item.inconclusivo).map(item => item.id));
  for (const registro of registros) {
    if (!objeto(registro) || !ids.has(registro.id) || !Object.hasOwn(situacoes, registro.situacao)) continue;
    const nota = typeof registro.nota === 'string' ? registro.nota.slice(0, 700) : '';
    const situacao = registro.situacao === 'conferido' && !nota.trim() ? 'em_conferencia' : registro.situacao;
    devolutivas.set(registro.id, {situacao, nota});
  }
}

function verificar(registros) {
  try {
    const caso = lerCaso();
    const resultado = DocRural.analisar(caso);
    const itens = montarPendencias(resultado);
    restaurarDevolutivas(itens, registros);
    relatorio = resultado;
    casoAnalisado = caso;
    destaque = resultado.sobreposicoes[0]?.id ?? null;
    renderizarConferencia(itens);
    renderizarResumo(itens);
    desenharMapa(caso);
    const botao = Array.from(document.querySelectorAll('[data-registro]')).find(item => item.dataset.registro === destaque);
    if (botao) {
      botao.setAttribute('aria-pressed', 'true');
      botao.textContent = 'Ocultar destaque no mapa';
    }
    $('orientacao').textContent = 'Conferência limitada aos dados e às fontes deste caso.';
    $('erro').textContent = '';
    $('erro-analise').textContent = '';
    for (const id of ['baixar', 'salvar', 'imprimir']) $(id).disabled = false;
  } catch (erro) {
    invalidarResultado();
    $('erro-analise').textContent = 'Não foi possível verificar. ' + erro.message;
    if (modoProprietario) $('erro').textContent = 'Volte à conferência técnica para corrigir os dados. ' + erro.message;
  }
}

function metadados() {
  const notas = Object.fromEntries(Object.entries(justificativas).filter(([chave, nota]) =>
    relatorio.campos[chave]?.editado && nota.trim()));
  return {
    versao: 1,
    origem: origemCaso,
    revisao_em: dataRevisao,
    ultima_revisao_em: ultimaRevisao,
    justificativas: notas,
    devolutivas: Array.from(devolutivas, ([id, anotacao]) => ({id, ...anotacao}))
  };
}

function baixar(nome, dados) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2) + '\n'], {type: 'application/json'}));
  const link = criar('a');
  link.href = url;
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function mudarModo(proprietario) {
  modoProprietario = proprietario;
  $('dossie').classList.toggle('modo-proprietario', proprietario);
  $('entrada-tecnica').hidden = proprietario;
  $('conteudo').hidden = proprietario;
  $('resumo-proprietario').hidden = !proprietario;
  $('titulo-resultado').textContent = proprietario ? 'Resumo do proprietário' : '3. Pendências e devolutiva';
  $('modo-proprietario').setAttribute('aria-pressed', String(proprietario));
  $('modo-tecnico').setAttribute('aria-pressed', String(!proprietario));
  $('baixar').hidden = proprietario;
  $('salvar').hidden = proprietario;
  $('nota-arquivo').hidden = proprietario;
}

$('modo-tecnico').addEventListener('click', () => mudarModo(false));
$('modo-proprietario').addEventListener('click', () => mudarModo(true));
$('analisar').addEventListener('click', () => verificar());
$('imprimir').addEventListener('click', () => window.print());
$('baixar').addEventListener('click', () => baixar('docrural_relatorio.json', {...relatorio, dossie: metadados()}));
$('salvar').addEventListener('click', () => baixar('docrural_caso_revisado.json', {...casoAnalisado, dossie: metadados()}));
$('carregar').addEventListener('click', () => {
  if (devolutivas.size && !window.confirm('Carregar outro caso? Baixe o atual para preservar a devolutiva.')) return;
  const chave = $('exemplo').value;
  carregarCaso(EXEMPLOS[chave], origens[chave]);
  mudarModo(false);
});
$('arquivo').addEventListener('change', async evento => {
  const arquivo = evento.target.files[0];
  if (!arquivo) return;
  try {
    if (devolutivas.size && !window.confirm('Abrir outro caso? Baixe o atual para preservar a devolutiva.')) return;
    if (arquivo.size > 2000000) throw new Error('Use um arquivo de até 2 MB.');
    const caso = JSON.parse((await arquivo.text()).replace(/^\uFEFF/, ''));
    mudarModo(false);
    carregarCaso(caso, 'Caso importado: ' + arquivo.name, true);
  } catch (erro) {
    $('erro').textContent = 'Não foi possível abrir o caso. ' + erro.message;
  } finally {
    evento.target.value = '';
  }
});
$('extrair').addEventListener('click', () => {
  try {
    const extraidos = DocRural.extrair($('texto').value);
    preencherCampos(extraidos);
    justificativas = {};
    invalidarDados({documentais: true});
  } catch (erro) {
    $('erro-analise').textContent = erro.message;
  }
});
$('texto').addEventListener('input', () => {
  for (const chave of Object.keys(campos)) {
    $('campo-' + chave).value = '';
    $('fonte-' + chave).textContent = 'Texto alterado. Extraia os campos novamente.';
  }
  justificativas = {};
  invalidarDados({documentais: true});
});
$('confirmar').addEventListener('change', () => {
  dataRevisao = $('confirmar').checked ? new Date().toISOString() : null;
  ultimaRevisao = dataRevisao || ultimaRevisao;
  atualizarRevisao();
  invalidarResultado();
  limparDestaque();
});
for (const id of ['geometria', 'base', 'referencia', 'tolerancia']) {
  $(id).addEventListener('input', () => invalidarDados({mapa: id !== 'tolerancia'}));
}

carregarCaso(EXEMPLOS.pendencias, origens.pendencias);