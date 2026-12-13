# AgendaFácil — Frontend Angular

O frontend padrão do projeto é Angular. A aplicação está em `angular/` e é gerenciada pelo workspace npm da raiz.

## Requisitos

- Node.js 20.19 ou superior
- npm

## Instalação e execução

Na pasta `agendafacil`:

```sh
npm install
npm start
```

A aplicação estará disponível em `http://localhost:4200`.

## Build e testes

```sh
npm run build
npm test
```

O deploy no Vercel usa o build Angular e publica `angular/dist/agendafacil/browser`. Configure a URL da API em `angular/src/environments/environment.ts` e `environment.production.ts`.

O código do frontend fica em `angular/`; os comandos e o deploy usam essa aplicação.
