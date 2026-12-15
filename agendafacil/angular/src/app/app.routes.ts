import { Routes } from '@angular/router';
import { authGuard, barberGuard } from './core/guards/auth.guard';

export const routes: Routes = [
	{ path: '', pathMatch: 'full', redirectTo: 'login' },
	{
		path: 'login',
		loadComponent: () => import('./pages/autenticacao/login/login.component').then((module) => module.LoginComponent),
	},
	{
		path: 'cadastro',
		loadComponent: () => import('./pages/autenticacao/cadastro/cadastro.component').then((module) => module.CadastroComponent),
	},
	{
		path: 'esqueci-senha',
		loadComponent: () => import('./pages/autenticacao/esqueci-senha/esqueci-senha.component').then((module) => module.EsqueciSenhaComponent),
	},
	{
    path: 'reset-senha',
		loadComponent: () => import('./pages/autenticacao/reset-senha/reset-senha.component').then((module) => module.ResetSenhaComponent),
	},
	{
		path: 'paginaprincipal',
		canActivate: [authGuard],
		loadComponent: () => import('./pages/pagina-principal/pagina-principal.component').then((module) => module.PaginaPrincipalComponent),
	},
	{
		path: 'agendamentos',
		canActivate: [authGuard],
		loadComponent: () => import('./pages/agendamentos/agendamentos.component').then((module) => module.AgendamentosComponent),
	},
	{
		path: 'meus-agendamentos',
		canActivate: [authGuard],
		loadComponent: () => import('./pages/meus-agendamentos/meus-agendamentos.component').then((module) => module.MeusAgendamentosComponent),
	},
	{
		path: 'painel-barbeiro',
		canActivate: [barberGuard],
		loadComponent: () => import('./pages/painel-barbeiro/painel-barbeiro.component')
			.then((module) => module.PainelBarbeiroComponent),
	},
	{
		path: 'sobrenos',
		loadComponent: () => import('./pages/sobre-nos/sobre-nos.component').then((module) => module.SobreNosComponent),
	},
	{ path: '**', redirectTo: 'login' },
];
