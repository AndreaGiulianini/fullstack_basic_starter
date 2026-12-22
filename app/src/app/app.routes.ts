import { Routes } from '@angular/router';
import { authGuard } from './auth/auth-guard';
import { confirmEmail } from './auth/confirm-email';
import { guestGuard } from './auth/guest-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home').then((m) => m.Home),
  },
  {
    path: 'login',
    title: $localize`:@@login.title:Login`,
    canActivate: [guestGuard],
    loadComponent: () => import('./auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: $localize`:@@register.title:Create account`,
    canActivate: [guestGuard],
    loadComponent: () => import('./auth/register/register').then((m) => m.Register),
  },
  {
    path: 'forgot-password',
    title: $localize`:@@forgotPassword.title:Forgot password`,
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./auth/forgot-password/forgot-password').then((m) => m.ForgotPassword),
  },
  {
    // The link of the email opens this page, and it works for the signed-in users too
    path: 'reset-password',
    title: $localize`:@@resetPassword.title:Reset password`,
    loadComponent: () =>
      import('./auth/reset-password/reset-password').then((m) => m.ResetPassword),
  },
  {
    // The link of the other email
    path: 'confirm-email',
    redirectTo: confirmEmail,
  },
  {
    path: 'profile',
    title: $localize`:@@profile.title:Edit profile`,
    canActivate: [authGuard],
    loadComponent: () => import('./profile/profile').then((m) => m.Profile),
  },
  {
    path: '**',
    title: $localize`:@@notFound.title:This page does not exist`,
    loadComponent: () => import('./not-found/not-found').then((m) => m.NotFound),
  },
];
