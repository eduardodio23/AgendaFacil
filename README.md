# AgendaFácil

Sistema de agendamento online para barbearias com frontend Angular e API Node.js.

OBS: Este projeto está atualmente hospedado em produção no Vercel (frontend). O backend está hospedado como serviço gerenciado na Aiven (aiven.io). Para desenvolvimento local, siga as instruções abaixo.

## ⚡ Quick Start (5 minutos)

### 1. Pré-requisitos
- **Node.js** v20.19+ ([Baixar](https://nodejs.org/))
- **MySQL** 5.7+ ([Baixar](https://www.mysql.com/downloads/))

### 2. Banco de Dados
Abra o MySQL e execute:
```sql
CREATE DATABASE agendafacil;
USE agendafacil;
```

Nota: Em produção o banco e a API estão hospedados na Aiven (serviço gerenciado). As credenciais e a URL da API em produção são diferentes das usadas localmente; use variáveis de ambiente para apontar para o serviço Aiven quando fizer deploy no Vercel.

### 3. Instalar dependências

**Frontend Angular:**
```bash
cd agendafacil
npm install
npm start
```
Acesse: http://localhost:4200
# AgendaFácil

## Frontend Angular

O frontend Angular em `agendafacil/angular` é a aplicação usada pelos scripts do workspace e pelo deploy Vercel.

Para desenvolvimento local, entre em `agendafacil`, instale as dependências com `npm install` e inicie com `npm start` (servidor em `http://localhost:4200`). Para validar, rode `npm test` e `npm run build`. Configure a URL da API em `agendafacil/angular/src/environments/environment.ts` e `environment.production.ts` antes de executar contra backend local/remoto e publicar.

### Funcionalidades do frontend

- [x] Redirect `/` e fallback para `/login`.
- [x] Login, persistência de sessão na chave existente, logout e redirecionamento por perfil.
- [x] Cadastro com formatação de telefone/CPF, restrição de domínio de e-mail, senha mínima e modal de sucesso.
- [x] Recuperação de senha e reset com validação do token.
- [x] Página principal com horários, chamada por perfil e resumo dos três próximos agendamentos retornados.
- [x] Agendamento: serviços/profissional, datas/horários, disponibilidade, atendimento extra, resumo, telefone e confirmação.
- [x] Meus agendamentos: lista, edição de serviço/observações e cancelamento.
- [x] Painel do barbeiro: agenda semanal, cancelamento, faturamento e totais semanal/mensal.
- [x] Sobre Nós, cabeçalho, navegação por perfil e rodapé.
- [x] Rotas protegidas por autenticação e perfil de barbeiro; modelos e serviços de API tipados.
- [x] Testes automatizados iniciais para as regras de formulário, horários/catálogo e sessão.
- [x] Smoke test visual/navegação em desktop para Login, Cadastro, Sobre Nós, redirect sem sessão e redirecionamento de perfil cliente tentando acessar `/barbeiro`.
- [ ] Conferir todas as telas em resoluções mobile e fluxos reais com API/banco/e-mail configurados.
- [x] Definir build/deploy padrão no Vercel para o app Angular (`angular/dist/agendafacil/browser`) com fallback de rotas SPA.
- [ ] Configurar a URL de produção da API e validar os fluxos reais com API/banco/e-mail.

O checklist marca funcionalidades implementadas e smoke tests efetivamente executados; testes integrados dependem do backend/API disponível. Não foi possível validar chamadas reais porque o backend local não estava rodando durante a conferência.

Sistema de agendamento online para barbearias. Interface em Angular e API em Node.js/Express; o banco de dados usa MySQL.

**Status de hospedagem:**
- Frontend: hospedado no Vercel (deploy e CDN para a interface).
- Backend e Banco: hospedados como serviço gerenciado na Aiven (aiven.io) — a API pública é consumida pelo frontend em produção.

**O que é o projeto**
- Plataforma simples para clientes agendarem serviços de barbearia e para barbeiros gerenciarem horários e serviços.
- Suporta autenticação de dois tipos de usuário: Cliente e Barbeiro.

**Como funciona (fluxo resumido)**
- Cliente: cria conta → faz login → escolhe serviço e horário → agenda → recebe confirmação.
- Barbeiro: faz login → visualiza agenda → confirma/recusa horários, gerencia serviços e disponibilidade.
- Frontend consome a API REST hospedada na Aiven; o backend faz persistência em MySQL gerenciado.

**Arquitetura (resumo)**
- `agendafacil/angular/` — Frontend Angular ativo, build e deploy no Vercel configurados na raiz `agendafacil/`.
- `agendafacilBackend/` — Backend Node.js/Express, deploy hospedado na Aiven; banco MySQL gerenciado pela Aiven.
- Comunicação via HTTPS com endpoints REST. Variáveis de ambiente definem a `BACKEND_URL` usada pelo frontend em produção.

**Contas de teste**
- Barbeiro (administrador)
	- Email: barbeiro@agendafacil.com
	- Senha: barbeiro123
- Cliente
	- Email: cliente@agendafacil.com
	- Senha: cliente123

**Desenvolvimento local (resumo)**
- O repositório contém dois projetos: frontend (`agendafacil/`) e backend (`agendafacilBackend/`).
- Para testar localmente, rode ambos em paralelo ou aponte o frontend para a `BACKEND_URL` da Aiven. Ajuste as variáveis de ambiente no Vercel quando for fazer o deploy.

**Observações de produção**
- Nunca versionar credenciais: use as configurações de ambiente do Vercel e as informações de serviço fornecidas pela Aiven.
- Em produção, aproveite os recursos gerenciados (backups e alta disponibilidade) que a Aiven oferece para o banco.

---

Desenvolvido com ❤️ para AgendaFácil