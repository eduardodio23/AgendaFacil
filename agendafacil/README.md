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

A aplicação estará disponível em `http://localhost:8080`.

## Build e testes

```sh
npm run build
npm test
```

No Vercel, configure o **Root Directory** como `agendafacil/angular`; o build publica `dist/agendafacil/browser` e o `vercel.json` desse diretório também direciona rotas da aplicação para o Angular. Se usar `agendafacil` como Root Directory, o arquivo `vercel.json` desta pasta publica `angular/dist/agendafacil/browser`. Configure a URL da API em `angular/src/environments/environment.ts` e `environment.production.ts`; em produção ela deve apontar para um backend HTTPS publicado, não para `localhost`.

O código do frontend fica em `angular/`; os comandos e o deploy usam essa aplicação.
