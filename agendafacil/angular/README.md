# AgendaFácil — Angular

Nova aplicação frontend standalone criada para a migração gradual do AgendaFácil. O frontend React existente permanece intacto em `agendafacil/`.

## Requisitos

- Node.js 20.19+ (validado nesta máquina com Node 24)
- npm

## Instalação e execução

Na pasta `agendafacil/angular`:

```sh
npm install
npm start
```

A aplicação de desenvolvimento estará em `http://localhost:4200`.

## Build

```sh
npm run build
```

## Testes

```sh
npm test
```

## URL da API

A URL local padrão é `http://localhost:3000`. Para outra API, ajuste `apiBaseUrl` em `src/environments/environment.ts` e `src/environments/environment.production.ts`; o build de produção troca automaticamente para o segundo arquivo.

## Estado da migração

Migração implementada: shell standalone, cabeçalho/rodapé, rotas com lazy loading e guards, páginas públicas e autenticadas, formulários Reactive Forms, serviços tipados de API, estado de autenticação com signals e regras/estilos da interface React.

Testes unitários verificam formatação e validações de formulário, horários/catálogo e persistência de autenticação. O checklist de paridade funcional está no README da raiz do repositório. As telas precisam ser conferidas manualmente no navegador e a URL de produção da API configurada antes do deploy.
