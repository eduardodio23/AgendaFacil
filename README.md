# AgendaFácil

Sistema de agendamento para barbearias, com frontend Angular e API REST em Spring Boot.

## Estrutura

- `agendafacil/angular/` — aplicação web Angular e configuração de build/deploy do frontend.
- `agendafacilbackend (1)/agendafacilbackend/` — API Spring Boot, autenticação JWT e persistência JPA.

## Requisitos

- Node.js 20.19+ e npm para o frontend.
- Java 21 para o backend.
- MySQL é opcional no desenvolvimento local: o backend usa H2 em memória por padrão.

## Executar localmente

### Frontend

```powershell
cd agendafacil\angular
npm ci
npm start
```

O frontend inicia em `http://localhost:8080`.

### Backend

Abra `agendafacilbackend (1)/agendafacilbackend/pom.xml` no IntelliJ IDEA e execute `AgendaFacilApplication`. A API inicia em `http://localhost:8081` por padrão.

O banco H2 é criado automaticamente e os serviços iniciais são inseridos na primeira execução. Os dados em memória são perdidos ao reiniciar o backend. Para apontar para MySQL, configure `DATABASE_URL`, `DATABASE_DRIVER`, `DATABASE_USERNAME` e `DATABASE_PASSWORD`.

### CORS

Por padrão, o backend aceita chamadas do frontend local em `http://localhost:8080`. Para outra origem, configure `CORS_ALLOWED_ORIGINS` com a origem exata, sem caminho ou barra final. Em produção, use a origem HTTPS do frontend.

## Conta administrativa local

Para criar ou promover uma conta a administradora, configure `SEED_ADMIN_EMAIL` e `SEED_ADMIN_PASSWORD` nas variáveis de ambiente da configuração de execução do backend no IntelliJ e reinicie a aplicação. O backend cria a conta se ela ainda não existir; se já existir, atribui o perfil `ADMIN` e atualiza a senha informada.

Essas variáveis devem ser usadas apenas quando se deseja provisionar uma administradora. Não coloque senhas no código, no README ou no Git. Como o banco local padrão é em memória, configure as variáveis antes de iniciar cada nova sessão do backend.

## API principal

- `POST /api/auth/register` e `POST /api/auth/login` — cadastro e autenticação.
- `POST /api/auth/esqueci-senha` e `POST /api/auth/reset-senha` — recuperação de senha.
- `GET /api/servicos` — catálogo de serviços.
- `GET /api/agendamentos/horarios-disponiveis` — consulta de horários.
- `POST /api/agendamentos`, `GET /api/agendamentos/meus` e `PATCH /api/agendamentos/{id}/cancelar` — agendamentos autenticados.

## Testes e produção

Na pasta `agendafacil/angular`, execute `npm test` e `npm run build`.

O deploy do frontend está configurado em `agendafacil/vercel.json`. Antes de publicar, substitua a URL local da API em `agendafacil/angular/src/environments/environment.production.ts` pela URL HTTPS pública do backend e configure `CORS_ALLOWED_ORIGINS` no servidor com a origem pública do frontend.

O seletor de data da tela de agendamento apresenta calendário em português brasileiro e datas no formato `dd/MM/aaaa`; a API continua recebendo datas no formato ISO `aaaa-MM-dd`.
