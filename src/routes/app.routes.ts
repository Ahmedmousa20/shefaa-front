import { Routes } from '@angular/router';
import { authGuard } from '@/guards/auth-guard';
import { adminGuard } from '@/guards/admin-guard';
import { appointmentResolver } from '@/resolvers/clinic/appointment.resolver';
import { patientResolver } from '@/resolvers/clinic/patient.resolver';
import { branchResolver } from '@/resolvers/clinic/branch.resolver';
import { subscriptionResolver } from '@/resolvers/clinic/subscription.resolver';
import {
  adminCityResolver,
  adminDoctorResolver,
  adminSpecialtyResolver,
  adminSubscriptionResolver,
} from '@/resolvers/admin/admin.resolvers';

export const routes: Routes = [
  // ── Public pages (no auth) ──
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('../views/landing/landing.component').then((m) => m.LandingComponent),
  },
  {
    path: '',
    loadComponent: () =>
      import('../layout/auth/auth-layout/auth-layout.component').then(
        (m) => m.AuthLayoutComponent
      ),
    children: [
      {
        path: 'register',
        loadComponent: () =>
          import('../views/auth/register/register.component').then((m) => m.RegisterComponent),
      },
      {
        path: 'login',
        loadComponent: () =>
          import('../views/auth/login/login.component').then((m) => m.LoginComponent),
      },
      {
        path: 'admin/login',
        data: { admin: true },
        loadComponent: () =>
          import('../views/auth/login/login.component').then((m) => m.LoginComponent),
      },
    ],
  },
  {
    path: 'd/:slug',
    loadComponent: () =>
      import('../views/public/public-page.component').then((m) => m.PublicPageComponent),
  },

  // ── Dashboard (auth required) ──
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('../layout/main/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      {
        path: 'overview',
        loadComponent: () =>
          import('../views/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent
          ),
      },
      {
        path: 'queue',
        loadComponent: () =>
          import('../views/dashboard/queue/queue.component').then((m) => m.QueueComponent),
      },
      {
        path: 'queue/waiting-screen',
        loadComponent: () =>
          import('../views/dashboard/queue/waiting-screen/waiting-screen.component').then(
            (m) => m.WaitingScreenComponent
          ),
      },
      {
        path: 'appointments',
        resolve: { list: appointmentResolver },
        loadComponent: () =>
          import(
            '../views/dashboard/appointments/appointments-list.component'
          ).then((m) => m.AppointmentsListComponent),
      },
      {
        path: 'patients',
        resolve: { list: patientResolver },
        loadComponent: () =>
          import('../views/dashboard/patients/patients-list.component').then(
            (m) => m.PatientsListComponent
          ),
      },
      {
        path: 'whatsapp',
        loadComponent: () =>
          import('../views/dashboard/whatsapp/whatsapp.component').then(
            (m) => m.WhatsappComponent
          ),
      },
      {
        path: 'reminders',
        loadComponent: () =>
          import('../views/dashboard/reminders/reminders.component').then(
            (m) => m.RemindersComponent
          ),
      },
      {
        path: 'automation',
        loadComponent: () =>
          import('../views/dashboard/automation/automation.component').then(
            (m) => m.AutomationComponent
          ),
      },
      {
        path: 'accounts',
        loadComponent: () =>
          import('../views/dashboard/accounts/accounts.component').then(
            (m) => m.AccountsComponent
          ),
      },
      {
        path: 'team',
        loadComponent: () =>
          import('../views/dashboard/team/team.component').then((m) => m.TeamComponent),
      },
      {
        path: 'branches',
        resolve: { list: branchResolver },
        loadComponent: () =>
          import('../views/dashboard/branches/branches-list.component').then(
            (m) => m.BranchesListComponent
          ),
      },
      {
        path: 'profile-page',
        loadComponent: () =>
          import('../views/dashboard/profile-page/profile-page.component').then(
            (m) => m.ProfilePageComponent
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('../views/dashboard/settings/settings.component').then(
            (m) => m.SettingsComponent
          ),
      },
      {
        path: 'upgrade',
        resolve: { subscription: subscriptionResolver },
        loadComponent: () =>
          import('../views/dashboard/upgrade/upgrade.component').then(
            (m) => m.UpgradeComponent
          ),
      },
      {
        path: 'account',
        loadComponent: () =>
          import('../views/dashboard/account/account.component').then(
            (m) => m.AccountComponent
          ),
      },
    ],
  },

  // ── Platform administration (admin role required) ──
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('../layout/main/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    children: [
      { path: '', redirectTo: 'doctors', pathMatch: 'full' },
      {
        path: 'doctors',
        resolve: { list: adminDoctorResolver },
        loadComponent: () =>
          import('../views/admin/admin-doctors/admin-doctors-list.component').then((m) => m.AdminDoctorsListComponent),
      },
      {
        path: 'subscriptions',
        resolve: { list: adminSubscriptionResolver },
        loadComponent: () =>
          import('../views/admin/admin-subscriptions/admin-subscriptions-list.component').then((m) => m.AdminSubscriptionsListComponent),
      },
      {
        path: 'cities',
        resolve: { list: adminCityResolver },
        loadComponent: () =>
          import('../views/admin/admin-cities/admin-cities-list.component').then((m) => m.AdminCitiesListComponent),
      },
      {
        path: 'specialties',
        resolve: { list: adminSpecialtyResolver },
        loadComponent: () =>
          import('../views/admin/admin-specialties/admin-specialties-list.component').then((m) => m.AdminSpecialtiesListComponent),
      },
    ],
  },

  // ── Fallback ──
  {
    path: '404',
    loadComponent: () =>
      import('../shared/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
  { path: '**', redirectTo: '404' },
];
