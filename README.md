# 🌱 DocRural

## Sobre o projeto

O DocRural é um protótipo acadêmico desenvolvido a partir da proposta do Desafio InovaCAR, com o objetivo de auxiliar na conferência de informações do Cadastro Ambiental Rural (CAR).

A aplicação busca facilitar a identificação de inconsistências cadastrais e territoriais, auxiliando na preparação de possíveis retificações.

O sistema funciona localmente, sem necessidade de conexão com a internet ou utilização de servidores externos.

## Funcionalidades

- Extração de informações de textos previamente transcritos.
- Conferência e correção de dados cadastrais.
- Comparação entre áreas declaradas e estimadas.
- Identificação de sobreposições entre perímetros.
- Identificação de possíveis inconsistências.
- Exportação de relatórios em JSON e CSV.
- Validação humana das informações.
- Funcionamento offline.

## Tecnologias utilizadas

- **HTML:** estrutura da interface.
- **CSS:** estilização da aplicação.
- **JavaScript:** processamento de dados e regras de negócio.
- **Node.js:** execução pelo terminal e testes automatizados.
- **JSON:** armazenamento e intercâmbio de informações.
- **CSV:** exportação de dados tabulares.

---

## 🚀 Como executar o projeto

Existem duas formas de executar o DocRural: pela interface gráfica no navegador ou diretamente pelo terminal.

### 1. Execução pelo navegador (Recomendada)

Esta é a maneira mais simples de utilizar a aplicação.

#### Pré-requisitos

- Um navegador, como Google Chrome, Microsoft Edge ou Firefox.
- Não é necessário instalar Node.js.
- Não é necessário instalar dependências.

#### Passo 1 — Baixe o projeto

Acesse o [repositório do DocRural](https://github.com/riquinkrl/docRural).

Clique no botão verde **Code** e, em seguida, selecione **Download ZIP**.

#### Passo 2 — Extraia os arquivos

Após concluir o download, extraia o conteúdo do arquivo ZIP em uma pasta do computador.

#### Passo 3 — Abra a aplicação

Acesse a pasta `DocRural_MVP` e localize o arquivo:

```text
DocRural_Prototipo.html
```

Clique duas vezes sobre o arquivo para abrir a aplicação no navegador.

> **Importante:** mantenha os arquivos HTML, CSS e JavaScript em suas respectivas pastas originais para garantir o funcionamento da aplicação.

Pronto! O DocRural estará disponível para utilização.

### 2. Download utilizando o Git

Caso possua o Git instalado, abra o terminal e execute:

```bash
git clone https://github.com/riquinkrl/docRural.git
cd docRural
cd DocRural_MVP
```

**Windows:**

```powershell
start DocRural_Prototipo.html
```

**Linux:**

```bash
xdg-open DocRural_Prototipo.html
```

**macOS:**

```bash
open DocRural_Prototipo.html
```

A aplicação será aberta no navegador padrão do computador.

### 3. Execução pelo terminal

Essa modalidade permite realizar análises e gerar relatórios sem utilizar a interface gráfica.

#### Pré-requisitos

- [Node.js](https://nodejs.org/) instalado, preferencialmente na versão LTS.

Verifique se o Node.js está instalado:

```bash
node -v
```

Abra o terminal na pasta principal do projeto e execute:

```bash
cd DocRural_MVP
node analisar.js exemplos/caso_pendencias.json resultado_demo
```

Após a execução, serão gerados os seguintes arquivos na pasta `resultado_demo`:

- `relatorio.json`: relatório da análise.
- `campos.csv`: informações cadastrais em formato tabular.

Para realizar uma nova análise, utilize outro nome de pasta de saída caso a anterior já contenha resultados.

> **Observação:** não é necessário executar `npm install`, pois o projeto não utiliza dependências externas.

---

## 📋 Como utilizar a aplicação

1. Abra a interface do DocRural.
2. Selecione um dos exemplos disponíveis.
3. Clique em **Carregar exemplo**.
4. Confira as informações cadastrais apresentadas.
5. Corrija os dados, caso necessário.
6. Confirme a realização da conferência humana.
7. Clique em **Verificar dados e perímetros**.
8. Analise os alertas e resultados apresentados.
9. Exporte o relatório ou o caso revisado.

---

## 🧪 Testes automatizados

Os testes automatizados permitem verificar o comportamento das funcionalidades implementadas.

Com o Node.js instalado, abra o terminal na pasta principal do projeto e execute:

```bash
cd DocRural_MVP
node --test testes.test.js
```

O terminal apresentará os resultados dos testes, indicando quais foram aprovados e quais apresentaram falhas.

---

## 📁 Estrutura básica do projeto

```text
docRural/
├── DocRural_MVP/
│   ├── exemplos/
│   │   └── caso_pendencias.json
│   ├── DocRural_Prototipo.html
│   ├── style.css
│   ├── motor.js
│   ├── analisar.js
│   └── testes.test.js
├── .gitignore
└── README.md
```

| Arquivo | Responsabilidade |
|---|---|
| `DocRural_Prototipo.html` | Interface gráfica da aplicação |
| `style.css` | Estilização da interface |
| `motor.js` | Processamento e regras de negócio |
| `analisar.js` | Execução das análises pelo terminal |
| `testes.test.js` | Testes automatizados |
| `exemplos/` | Casos de demonstração |
| `README.md` | Documentação do projeto |

---

## ⚠️ Limitações do protótipo

- Os dados utilizados nos exemplos são fictícios.
- Os cálculos de áreas são aproximados.
- O processamento geométrico é limitado a polígonos convexos simples.
- A aplicação não substitui a análise técnica ambiental.
- Não existe integração direta com o sistema oficial do CAR.
- Os resultados devem passar por conferência humana.

## 🎓 Contexto acadêmico

O DocRural foi desenvolvido com finalidade acadêmica, explorando a aplicação da tecnologia na redução de dificuldades relacionadas à conferência e à regularização de informações ambientais de imóveis rurais.

## Status do projeto

🚧 **Protótipo funcional — MVP (Produto Mínimo Viável).**

---

**DocRural — Tecnologia aplicada à organização e conferência de informações ambientais.**