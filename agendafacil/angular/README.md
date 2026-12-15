# AgendaFácil — Angular

Aplicação frontend padrão do AgendaFácil; desenvolvimento e deploy usam o Angular.

## Requisitos

- Node.js 20.19+ (validado nesta máquina com Node 24)
- npm

## Instalação e execução

Na pasta `agendafacil`:

```sh
npm install
npm start
```

A aplicação de desenvolvimento estará em `http://localhost:8080`.

## Build e testes

Na raiz `agendafacil`:

```sh
npm run build
npm test
```

## URL da API

A URL padrão local é `http://localhost:8081/api`; a porta 8080 fica reservada ao frontend. Para outro endereço de API, atualize `apiUrl` em `src/environments/environment.ts` e `src/environments/environment.production.ts`.

O backend Express que também existe neste repositório não implementa esse contrato; as chamadas reais dependem de uma instância Spring Boot disponível nessa URL.

## Estado da migração

Aplicação implementada com componentes standalone, cabeçalho/rodapé, rotas com lazy loading e guards, páginas públicas e autenticadas, formulários Reactive Forms, serviços tipados com HttpClient, estado de autenticação com signals e estilos da interface.

Testes unitários verificam formatação e validações de formulário e persistência da autenticação. A compilação não valida as respostas da API; para testar o fluxo completo, inicie o backend Spring Boot e confira as telas no navegador. Configure também a URL da API de produção antes do deploy.
