# multiple-mcp-tools

Projeto de **estudos** da pós-graduação **Engenharia de Software com IA Aplicada** (UniPDS), disciplina **Model Context Protocol (MCP)** — **módulo 2** (*MCP para APIs, Bancos de Dados e Serviços Internos*).

Parte do template `01-multiple-mcp-tools-template` (Erick Wendel / UniPDS). O objetivo da unidade é conectar um agente LangGraph a **várias tools ao mesmo tempo**: MCP de MongoDB, MCP de filesystem e uma tool LangChain customizada (CSV → JSON), em vez de espelhar uma API clássica.

Não é um produto de produção.

## O que o agente faz

`POST /chat` recebe uma pergunta misturada com CSV (ou JSON). O grafo tem dois nós:

1. **intentParser** — extrai `intent`, `fileName`, `fileType` e `fileContent`.
2. **agent** — orquestra tools na sequência da aula:
   - limpar collections de usuário no MongoDB
   - converter CSV em JSON (`csv_to_json`)
   - gravar JSON no disco se o intent pedir
   - inserir documentos no MongoDB
   - consultar o banco para responder a pergunta
   - salvar o relatório em `.txt` em `reports/` (via MCP filesystem)

Relatórios gerados nas execuções da aula ficam em `reports/reports/` (o servidor filesystem é iniciado com raiz em `./reports`).

## Stack

| Peça | Uso |
| --- | --- |
| Node.js `>= 24.10` | runtime (`engines` no `package.json`) |
| Fastify | HTTP em `src/server.ts` |
| LangGraph | grafo intent → agent |
| LangChain + OpenRouter | LLM e function calling |
| `@langchain/mcp-adapters` | cliente MCP stdio (`MultiServerMCPClient`) |
| MongoDB 8 (Docker) | dados da análise |
| `mongodb-mcp-server` | tools de banco |
| `@modelcontextprotocol/server-filesystem` | `read_file` / `write_file` em `reports/` |
| `csvtojson` | tool local `csv_to_json` |

Modelo atual: `nvidia/nemotron-3.5-super-vl:free` (OpenRouter), com `maxTokens` alto para tool-calling. A troca em relação ao template da aula foi necessária para o agente completar o fluxo com várias tools MCP.

## Pré-requisitos

- Node.js 24.14+ (ou `>= 24.10`)
- Docker (MongoDB + mongo-express)
- Conta [OpenRouter](https://openrouter.ai/) (`OPENROUTER_API_KEY`)
- Opcional: [LangSmith](https://smith.langchain.com/) para traces

## Setup

```bash
cp .env.example .env
# preencha OPENROUTER_API_KEY (e LangSmith, se for usar)

npm install
npm run docker:infra:up
```

MongoDB: `mongodb://localhost:27017/dataprocessing`  
mongo-express: http://localhost:8081 (`erickwendel` / `abc123`)

A primeira subida dos MCPs via `npx -y` pode demorar (download). No Windows, rode o app no mesmo ambiente em que o `npx` resolve (PowerShell com `fnm`, ou CMD depois de carregar o `fnm env`).

## Como rodar

```bash
npm start
# ou, com watch + inspect:
npm run dev
```

O `src/index.ts` sobe o servidor em `http://0.0.0.0:3000` e dispara um `POST /chat` de exemplo (CSV completo + pergunta de receita total). Para outras perguntas, altere o payload nesse arquivo ou chame `/chat` direto.

Exemplo de body:

```json
{
  "question": "Rank the top 5 most sold products:\n\nid,product,price,date\n1,shampoo,10.99,2024-01-01"
}
```

## Estrutura

```
src/
  index.ts                 # sobe o servidor e dispara o chat de teste
  server.ts                # Fastify POST /chat
  config.ts                # modelo OpenRouter
  graph/                   # LangGraph (intent → agent)
  prompts/v1/              # prompts de intent e do agent
  services/mcpService.ts   # registra MCPs + csv_to_json
  tools/
    mongodbTool.ts         # MCP MongoDB (stdio)
    fsTool.ts              # MCP filesystem (stdio)
    csvToJSONTool.ts       # tool LangChain local
data/                      # CSVs de exemplo
reports/                   # saída dos relatórios
```

## Observações da aula (módulo 2)

- MCP aqui é **cliente**: o processo Node fala stdio com servidores prontos (`npx`), não implementa um servidor MCP próprio (isso vem em unidades seguintes).
- O catálogo de tools do MongoDB MCP é grande; o modelo pode chamar tools demais ou mandar `aggregate` fora do schema. É o tipo de limite que a disciplina discute ao contrastar tools soltas vs. contrato MCP.
- `.env` não vai para o Git.

## Scripts

| Script | Função |
| --- | --- |
| `npm start` | sobe a API e roda o chat de teste |
| `npm run dev` | watch + debugger |
| `npm run docker:infra:up` | Mongo + mongo-express |
| `npm run docker:infra:down` | para os containers |
| `npm run langgraph:serve` | LangGraph Studio (opcional) |
