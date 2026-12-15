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

## URL da API e idioma

A URL padrão local é `http://localhost:8081/api`; o backend Spring Boot usa a porta 8081 e permite a origem `http://localhost:8080`, reservada ao frontend. Para outro endereço de API, atualize `apiUrl` em `src/environments/environment.ts` e `src/environments/environment.production.ts`. Antes do deploy, configure em `environment.production.ts` a URL pública HTTPS do backend.

O backend correspondente a este frontend é o projeto Spring Boot em `agendafacilbackend (1)/agendafacilbackend`. Configure `CORS_ALLOWED_ORIGINS` no backend com a origem exata do frontend. A tela de agendamento usa um calendário em português brasileiro e exibe datas como `dd/MM/aaaa`, convertendo-as para ISO ao chamar a API.

## Estado da migração

Aplicação implementada com componentes standalone, cabeçalho/rodapé, rotas com lazy loading e guards, páginas públicas e autenticadas, formulários Reactive Forms, serviços tipados com HttpClient, estado de autenticação com signals e estilos da interface.

Testes unitários verificam formatação e validações de formulário e persistência da autenticação. A compilação não valida as respostas da API; para testar o fluxo completo, inicie o backend Spring Boot e confira as telas no navegador. Configure também a URL da API de produção antes do deploy.
