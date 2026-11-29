# DocRural

Protótipo acadêmico de apoio à conferência de informações do Cadastro Ambiental Rural (CAR), inspirado no Desafio InovaCAR. O projeto organiza dados de um imóvel e aponta situações que precisam de revisão antes de preparar uma correção.

## Funcionalidades

- Extrair nome do imóvel, município, UF e área de um texto já transcrito.
- Permitir a conferência e a correção dos campos.
- Comparar a área informada com a área estimada do desenho.
- Identificar áreas em comum com outros registros fornecidos.
- Exportar os resultados em JSON e, pelo terminal, também em CSV.

## Como executar em outro computador

Com o Git instalado, clone o repositório e entre na pasta criada:

```bash
git clone https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git docrural
cd docrural
```

Substitua a URL pelo endereço deste repositório.

Abra `DocRural_MVP/DocRural_Prototipo.html` no navegador. Mantenha `style.css` e `motor.js` na mesma pasta do HTML.

A interface funciona sem internet e sem servidor. Para utilizá-la, não é necessário instalar Node.js.

## Como usar

1. Escolha um exemplo e clique em **Carregar exemplo**.
2. Confira os quatro campos e corrija o que for necessário.
3. Marque a confirmação da conferência humana.
4. Clique em **Verificar dados e perímetros**.
5. Leia os alertas e baixe o relatório ou o caso revisado.

## Execução pelo terminal

Para esta opção, instale Node.js e entre na pasta do código:

```bash
cd DocRural_MVP
node analisar.js exemplos/caso_pendencias.json resultado_demo
```

O comando gera `relatorio.json` e `campos.csv` na pasta `resultado_demo`. Para uma nova execução, escolha outro nome de pasta se ela já contiver resultados.

Para executar os testes:

```bash
node --test testes.test.js
```

Não há dependências externas para instalar.

## Observações

Os exemplos são fictícios e os cálculos de área são aproximados. O protótipo aceita apenas polígonos convexos simples e não realiza a validação ambiental completa nem envia retificações ao sistema oficial do CAR.