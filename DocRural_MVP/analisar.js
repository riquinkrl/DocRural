#!/usr/bin/env node
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const {analisar}=require("./motor.js");
const [arquivo,destino]=process.argv.slice(2);
if(!arquivo || arquivo==="--help") {
  console.log("Uso: node analisar.js exemplos/caso_pendencias.json [pasta-de-saida]\nGera relatorio.json e campos.csv. Requer Node.js 18 ou superior; sem npm install.");
  process.exit(arquivo ? 0 : 1);
}
try {
  const texto=fs.readFileSync(arquivo,"utf8").replace(/^\uFEFF/,"");
  if(Buffer.byteLength(texto)>2000000) throw new Error("O arquivo excede 2 MB.");
  const relatorio=analisar(JSON.parse(texto));
  const pasta=path.resolve(destino || "resultado");
  fs.mkdirSync(pasta,{recursive:true});
  const json=path.join(pasta,"relatorio.json"), csv=path.join(pasta,"campos.csv");
  if(fs.existsSync(json) || fs.existsSync(csv)) throw new Error("A pasta ja contem uma saida. Escolha outra pasta para preservar o resultado anterior.");
  fs.writeFileSync(json,JSON.stringify(relatorio,null,2)+"\n");
  function celula(v) {
    let s=String(v??"");
    if(/^[=+\-@\t\r]/.test(s)) s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  }
  const linhas=[["campo","valor","valor_extraido","origem","editado"]];
  for(const [nome,c] of Object.entries(relatorio.campos)) linhas.push([nome,c.valor,c.valor_extraido,c.origem.join(" | "),c.editado]);
  fs.writeFileSync(csv,"\uFEFF"+linhas.map(l=>l.map(celula).join(";")).join("\r\n"));
  console.log("Status: "+relatorio.status);
  console.log("Pendencias: "+relatorio.pendencias.length+" | Etapas inconclusivas: "+relatorio.inconclusivos.length);
  console.log("Resultados em: "+pasta);
} catch(erro) { console.error("Nao foi possivel analisar: "+erro.message); process.exitCode=1; }
