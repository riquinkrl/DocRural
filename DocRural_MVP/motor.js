/* DocRural: motor didatico compartilhado entre navegador e Node.js. Licenca MIT. */
(function (raiz) {
  "use strict";
  const RAIO = 6371008.8;
  const EPS = 1e-12;
  const RAD = Math.PI / 180;
  const rotulos = {
    imovel: /^Im[oó]vel[ \t]*:[ \t]*(.+)$/gim,
    municipio: /^Munic[ií]pio[ \t]*:[ \t]*(.+)$/gim,
    uf: /^UF[ \t]*:[ \t]*(.+)$/gim,
    area_ha: /^[AÁ]rea[ \t]*\(ha\)[ \t]*:[ \t]*(.+)$/gim
  };

  function numeroArea(valor) {
    if (typeof valor === "number") return Number.isFinite(valor) && valor > 0 ? valor : null;
    if (typeof valor !== "string") return null;
    const texto = valor.trim();
    // Com virgula: convencao brasileira. Sem virgula: ponto e decimal.
    if (!/^(?:\d+(?:\.\d{3})*,\d+|\d+(?:\.\d+)?)$/.test(texto)) return null;
    const numero = Number(texto.includes(",") ? texto.replace(/\./g, "").replace(",", ".") : texto);
    return Number.isFinite(numero) && numero > 0 ? numero : null;
  }

  function extrair(texto) {
    if (typeof texto !== "string" || texto.length > 100000) throw new Error("Informe um texto de ate 100 mil caracteres.");
    const campos = {};
    for (const [nome, regra] of Object.entries(rotulos)) {
      regra.lastIndex = 0;
      const ocorrencias = Array.from(texto.matchAll(regra));
      const unico = ocorrencias.length === 1;
      let valor = unico ? (ocorrencias[0][1].trim() || null) : null;
      if (nome === "area_ha") valor = numeroArea(valor);
      campos[nome] = {
        valor,
        origem: ocorrencias.map(item => item[0]),
        situacao: ocorrencias.length > 1 ? "ambiguo" : valor === null ? "ausente_ou_invalido" : "extraido"
      };
    }
    return campos;
  }

  const cruz = (a, b, c) => (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0]);
  const iguais = (a, b) => a[0] === b[0] && a[1] === b[1];
  function noSegmento(a, b, p) {
    return Math.abs(cruz(a,b,p)) < EPS && p[0] >= Math.min(a[0],b[0])-EPS && p[0] <= Math.max(a[0],b[0])+EPS && p[1] >= Math.min(a[1],b[1])-EPS && p[1] <= Math.max(a[1],b[1])+EPS;
  }
  function segmentosCruzam(a,b,c,d) {
    const x=cruz(a,b,c), y=cruz(a,b,d), z=cruz(c,d,a), w=cruz(c,d,b);
    return (x*y < 0 && z*w < 0) || noSegmento(a,b,c) || noSegmento(a,b,d) || noSegmento(c,d,a) || noSegmento(c,d,b);
  }
  function orientacao(pontos) {
    let soma=0;
    for(let i=0;i<pontos.length;i++) {
      const a=pontos[i], b=pontos[(i+1)%pontos.length];
      soma += (b[0]-a[0])*(b[1]+a[1]);
    }
    return soma < 0 ? 1 : -1;
  }

  function lerPoligono(feature) {
    if (!feature || feature.type !== "Feature" || feature.geometry?.type !== "Polygon") throw new Error("Use uma Feature GeoJSON do tipo Polygon.");
    const aneis=feature.geometry.coordinates;
    if (!Array.isArray(aneis) || aneis.length !== 1) throw new Error("Este MVP aceita um poligono convexo sem buracos.");
    const anel=aneis[0];
    if (!Array.isArray(anel) || anel.length < 4 || anel.length > 101) throw new Error("O anel deve ter de 4 a 101 posicoes, incluindo o fechamento.");
    for (const p of anel) {
      if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite) || Math.abs(p[0]) > 180 || Math.abs(p[1]) > 80) throw new Error("Coordenadas devem ser [longitude, latitude], em graus, com latitude entre -80 e 80.");
    }
    if (!iguais(anel[0], anel[anel.length-1])) throw new Error("O perimetro nao esta fechado. Repita o primeiro ponto no final.");
    const pontos=anel.slice(0,-1);
    const unicos=new Set(pontos.map(p=>JSON.stringify(p)));
    if (unicos.size !== pontos.length) throw new Error("Ha vertices repetidos no perimetro.");
    const xs=pontos.map(p=>p[0]), ys=pontos.map(p=>p[1]);
    if (Math.max(...xs)-Math.min(...xs) > 0.25 || Math.max(...ys)-Math.min(...ys) > 0.25) throw new Error("O MVP aceita somente recortes locais de ate 0,25 grau por eixo.");
    for(let i=0;i<pontos.length;i++) {
      for(let j=i+1;j<pontos.length;j++) {
        if(j===i+1 || (i===0 && j===pontos.length-1)) continue;
        if(segmentosCruzam(pontos[i],pontos[(i+1)%pontos.length],pontos[j],pontos[(j+1)%pontos.length])) throw new Error("O perimetro cruza a si mesmo.");
      }
    }
    const sentido=orientacao(pontos);
    let curvas=0;
    for(let i=0;i<pontos.length;i++) {
      const curva=cruz(pontos[i],pontos[(i+1)%pontos.length],pontos[(i+2)%pontos.length]);
      if (curva*sentido < -EPS) throw new Error("Poligonos concavos ficam para uma proxima versao; use um poligono convexo.");
      if(Math.abs(curva)>EPS) curvas++;
    }
    if(curvas<3 || area(pontos)<0.01) throw new Error("O perimetro nao forma uma area mensuravel.");
    return pontos;
  }

  // Estimativa sobre esfera; nao e area cadastral certificada.
  function area(pontos) {
    if(pontos.length<3) return 0;
    let soma=0;
    for(let i=0;i<pontos.length;i++) {
      const a=pontos[i], b=pontos[(i+1)%pontos.length];
      soma+=(b[0]-a[0])*RAD*(Math.sin(a[1]*RAD)+Math.sin(b[1]*RAD));
    }
    return Math.abs(soma)*RAIO*RAIO/2;
  }

  // Sutherland-Hodgman: intersecao de dois poligonos convexos no plano lon/lat.
  function intersecao(sujeito, recorte) {
    let saida=sujeito.map(p=>p.slice());
    const sentido=orientacao(recorte);
    for(let i=0;i<recorte.length && saida.length;i++) {
      const a=recorte[i], b=recorte[(i+1)%recorte.length];
      const entrada=saida; saida=[];
      let anterior=entrada[entrada.length-1];
      let da=cruz(a,b,anterior)*sentido;
      for(const atual of entrada) {
        const db=cruz(a,b,atual)*sentido;
        const dentroA=da>=0, dentroB=db>=0;
        if(dentroA !== dentroB) {
          const t=da/(da-db);
          saida.push([anterior[0]+t*(atual[0]-anterior[0]), anterior[1]+t*(atual[1]-anterior[1])]);
        }
        if(dentroB) saida.push(atual);
        anterior=atual; da=db;
      }
    }
    return saida;
  }

  function analisar(entrada) {
    if(!entrada || typeof entrada !== "object" || Array.isArray(entrada)) throw new Error("A entrada precisa ser um objeto JSON.");
    const campos=extrair(entrada.texto || "");
    const pendencias=[], inconclusivos=[], testes=[];
    const add=(codigo,mensagem)=>pendencias.push({codigo,mensagem});
    const revisao=entrada.revisao && typeof entrada.revisao === "object" ? entrada.revisao : {};
    for(const [nome,campo] of Object.entries(campos)) {
      campo.valor_extraido=campo.valor;
      if(Object.hasOwn(revisao,nome)) {
        campo.valor=nome==="area_ha" ? numeroArea(revisao[nome]) : typeof revisao[nome]==="string" ? revisao[nome].trim() : null;
        campo.editado=campo.valor!==campo.valor_extraido;
      } else campo.editado=false;
      if(campo.valor===null || campo.valor==="") add("CAMPO_"+nome.toUpperCase(), `Confira o campo ${nome}: ele esta ausente, invalido ou tem mais de um valor.`);
    }
    if(campos.uf.valor && !["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"].includes(campos.uf.valor)) add("UF_INVALIDA","Informe uma sigla de UF brasileira em letras maiusculas.");
    const revisado=entrada.revisao_confirmada===true;
    if(!revisado) inconclusivos.push("Os campos extraidos ainda precisam de conferencia humana.");
    let pontos=null, areaHa=null, divergencia=null;
    const sobreposicoes=[];
    const tolerancia=entrada.tolerancia_percentual ?? 5;
    if(typeof tolerancia!=="number" || !Number.isFinite(tolerancia) || tolerancia<0 || tolerancia>100) throw new Error("A tolerancia deve ser um numero entre 0 e 100.");
    if(entrada.sistema_referencia!=="EPSG:4326") inconclusivos.push("Informe sistema_referencia EPSG:4326. UTM e outros referenciais nao sao convertidos por este MVP.");
    else if(!entrada.imovel) inconclusivos.push("Falta o perimetro do imovel para a checagem espacial.");
    else {
      try { pontos=lerPoligono(entrada.imovel); testes.push("perimetro_simples_convexo_fechado"); }
      catch(erro) { add("PERIMETRO_NAO_PROCESSADO", erro.message); inconclusivos.push("A etapa espacial nao foi concluida."); }
    }
    if(pontos) {
      areaHa=area(pontos)/10000;
      if(campos.area_ha.valor!==null) {
        divergencia=Math.abs(areaHa-campos.area_ha.valor)/campos.area_ha.valor*100;
        testes.push("comparacao_area_declarada");
        if(divergencia>tolerancia) add("AREA_DIVERGENTE",`A area estimada do desenho difere ${divergencia.toFixed(2)}% da area informada. Confira as duas fontes com um tecnico.`);
      }
      const base=entrada.base;
      if(!base || base.type!=="FeatureCollection" || !Array.isArray(base.features) || base.features.length===0) inconclusivos.push("Nenhuma base de comparacao foi fornecida; as sobreposicoes nao foram verificadas.");
      else {
        if(base.features.length>100) throw new Error("Use no maximo 100 imoveis na base didatica.");
        const identificadores=new Set(); let comparados=0;
        const idImovel=entrada.imovel.properties?.id;
        if(typeof idImovel!=="string" || !idImovel.trim()) inconclusivos.push("O imovel precisa de properties.id para identificar e excluir seu proprio registro da comparacao.");
        else for(let i=0;i<base.features.length;i++) {
          const registro=base.features[i], id=registro?.properties?.id;
          if(typeof id!=="string" || !id.trim() || identificadores.has(id)) { inconclusivos.push(`Registro ${i+1} da base com identificador ausente ou duplicado.`); continue; }
          identificadores.add(id);
          if(id===idImovel) continue;
          try {
            const outro=lerPoligono(registro);
            const comum=intersecao(pontos,outro);
            const metros=area(comum);
            comparados++;
            // Corte numerico didatico, nao tolerancia cartografica oficial.
            if(metros>0.01) sobreposicoes.push({id,area_ha:metros/10000,percentual_do_imovel:metros/(areaHa*10000)*100});
          } catch(erro) { inconclusivos.push(`Registro ${id} da base nao foi comparado: ${erro.message}`); }
        }
        if(comparados>0) testes.push("intersecao_com_"+comparados+"_registros");
        else inconclusivos.push("Nenhum outro imovel valido foi comparado.");
        if(sobreposicoes.length) add("SOBREPOSICAO",`O desenho tem area em comum com ${sobreposicoes.length} registro(s) da base fornecida. Peca a conferencia dos limites; isso nao comprova conflito de propriedade.`);
      }
    }
    return {
      projeto:"DocRural MVP",versao:"1.0.0",gerado_em:new Date().toISOString(),
      status:inconclusivos.length ? "inconclusivo" : pendencias.length ? "pendencias_identificadas" : "sem_alertas_nos_testes_executados",
      revisao_confirmada:revisado,campos,area_estimada_ha:areaHa,divergencia_percentual:divergencia,
      tolerancia_didatica_percentual:tolerancia,sobreposicoes,pendencias,inconclusivos,testes_executados:testes,
      metodo:"Area aproximada em esfera de raio 6371008,8 m; recorte plano lon/lat somente de poligonos convexos locais.",
      aviso:"Triagem didatica local. Nao valida nem retifica o CAR e nao avalia APP, Reserva Legal, titularidade ou regularidade ambiental. A ausencia de alertas vale somente para os testes e a base fornecida."
    };
  }
  const api={extrair,analisar,numeroArea,lerPoligono,area,intersecao};
  if(typeof module!=="undefined" && module.exports) module.exports=api;
  else raiz.DocRural=api;
})(typeof globalThis!=="undefined" ? globalThis : this);
