import { Routes } from '@angular/router';
import { authGuard, barberGuard } from './core/guards/auth.guard';

export const routes: Routes = [
	{ path: '', pathMatch: 'full', redirectTo: 'login' },
	{
		path: 'login',
		loadComponent: () => import('./features/auth/login/login.component').then((module) => module.LoginComponent),
	},
	{
		path: 'cadastro',
		loadComponent: () => import('./features/auth/register/register.component').then((module) => module.RegisterComponent),
	},
	{
		path: 'esqueci-senha',
		loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then((module) => module.ForgotPasswordComponent),
	},
	{
		path: 'reset-senha/:token',
		loadComponent: () => import('./features/auth/reset-password/reset-password.component').then((module) => module.ResetPasswordComponent),
	},
	{
		path: 'paginaprincipal',
		canActivate: [authGuard],
		loadComponent: () => import('./features/home/home.component').then((module) => module.HomeComponent),
	},
	{
		path: 'agendamentos',
		canActivate: [authGuard],
		loadComponent: () => import('./features/appointments/appointments.component').then((module) => module.AppointmentsComponent),
	},
	{
		path: 'meus-agendamentos',
		canActivate: [authGuard],
		loadComponent: () => import('./features/my-appointments/my-appointments.component').then((module) => module.MyAppointmentsComponent),
	},
	{
		path: 'barbeiro',
		canActivate: [authGuard, barberGuard],
		loadComponent: () => import('./features/barber/barber.component').then((module) => module.BarberComponent),
	},
	{
		path: 'sobrenos',
		loadComponent: () => import('./features/about/about.component').then((module) => module.AboutComponent),
	},
	{ path: '**', redirectTo: 'login' },
];
