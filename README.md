# DocRural

**Dossiê de conferência para preparar uma retificação do Cadastro Ambiental Rural (CAR).**

Protótipo acadêmico inspirado no Desafio 1 do InovaCAR. Funciona offline e usa texto já transcrito e desenhos de perímetros para reunir dados do imóvel, apontar divergências e registrar o que precisa ser conferido.

| Conferência técnica | Resumo do proprietário |
| --- | --- |
| Mostra a origem dos dados, os valores revisados e os resultados das checagens de área e perímetro. Permite registrar a situação de cada pendência e justificar correções. | Reúne as pendências e os próximos passos em uma devolutiva que pode ser impressa ou salva em PDF. |

## Comece pelo navegador

No GitHub, selecione **Code → Download ZIP** e extraia o projeto. Abra o arquivo [DocRural_Prototipo.html](DocRural_MVP/DocRural_Prototipo.html) que está na pasta extraída. A interface roda diretamente no navegador, sem servidor ou instalação de dependências.

## Demonstração

1. Carregue o **Exemplo com pendências**. Na **Conferência técnica**, compare os quatro campos com o texto de origem e marque a confirmação.
2. Clique em **Verificar dados e perímetros**. O exemplo mostra **25,00 ha informados**, **19,73 ha estimados** e **3,70 ha em comum** com um registro fictício.
3. Registre uma orientação e abra o **Resumo do proprietário**. Use **Imprimir devolutiva** para imprimir ou salvar em PDF.
4. Volte à **Conferência técnica** e clique em **Baixar caso revisado**. Use **Abrir caso JSON** para retomar a revisão com as anotações.

## Terminal e testes

Com **Node.js 18 ou superior**, execute a partir da raiz do repositório.

~~~bash
cd DocRural_MVP
node --test testes.test.js
node analisar.js exemplos/caso_pendencias.json resultado_demo
~~~

A análise pelo terminal gera **relatorio.json** e **campos.csv** na pasta de saída. Use uma nova pasta se ela já contiver resultados.

## Código e limites

- **Interface e dossiê** · [HTML](DocRural_MVP/DocRural_Prototipo.html), [CSS](DocRural_MVP/style.css) e [JavaScript](DocRural_MVP/dossie.js).
- **Motor compartilhado** · [regras de análise](DocRural_MVP/motor.js), [comando de terminal](DocRural_MVP/analisar.js), [testes](DocRural_MVP/testes.test.js) e [casos de exemplo](DocRural_MVP/exemplos).

> Os exemplos são fictícios. A análise espacial estima áreas de polígonos simples e convexos, sem buracos, em EPSG:4326. O resultado serve à conferência humana. O envio e a análise da retificação seguem pelos canais oficiais do CAR.
