import { isDevMode } from '@angular/core';
import { Routes } from '@angular/router';
import { authGuard } from '@/guards/auth-guard';
import { adminGuard } from '@/guards/admin-guard';
import { unsavedChangesGuard } from '@/guards/unsaved-changes-guard';
import { doctorGuard } from '@/guards/doctor-guard';
import { appointmentResolver } from '@/resolvers/clinic/appointment.resolver';
import { patientResolver } from '@/resolvers/clinic/patient.resolver';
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

  // The draft of a page, inside the page editor
  {
    path: 'page-preview',
    canActivate: [authGuard],
    loadComponent: () =>
      import('../views/public/page-preview/page-preview.component').then((m) => m.PagePreviewComponent),
  },

  // ── Dashboard (auth required) ──
  {
    path: 'dashboard/queue/waiting-screen',
    canActivate: [authGuard],
    loadComponent: () =>
      import('../views/dashboard/queue/waiting-screen/waiting-screen.component').then(
        (m) => m.WaitingScreenComponent
      ),
  },
  {
    path: 'dashboard/prescription/:visitId',
    canActivate: [authGuard, doctorGuard],
    loadComponent: () =>
      import('../views/dashboard/patients/prescription-print/prescription-print.component').then(
        (m) => m.PrescriptionPrintComponent
      ),
  },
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
        canActivate: [doctorGuard],
        loadComponent: () =>
          import('../views/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent
          ),
      },
      {
        path: 'queue',
        data: { title: 'NAV.QUEUE' },
        loadComponent: () =>
          import('../views/dashboard/queue/queue.component').then((m) => m.QueueComponent),
      },
      {
        path: 'appointments',
        data: { title: 'NAV.APPOINTMENTS' },
        resolve: { list: appointmentResolver },
        loadComponent: () =>
          import(
            '../views/dashboard/appointments/appointments-list.component'
          ).then((m) => m.AppointmentsListComponent),
      },
      {
        path: 'patients',
        data: { title: 'NAV.PATIENTS' },
        resolve: { list: patientResolver },
        loadComponent: () =>
          import('../views/dashboard/patients/patients-list.component').then(
            (m) => m.PatientsListComponent
          ),
      },
      {
        path: 'patients/:id',
        data: { title: 'PATIENTS.FILE' },
        loadComponent: () =>
          import('../views/dashboard/patients/patient-file/patient-file.component').then(
            (m) => m.PatientFileComponent
          ),
      },
      {
        path: 'whatsapp',
        canActivate: [doctorGuard],
        data: { title: 'NAV.WHATSAPP' },
        loadComponent: () =>
          import('../views/dashboard/whatsapp/whatsapp.component').then(
            (m) => m.WhatsappComponent
          ),
      },
      {
        path: 'reminders',
        canActivate: [doctorGuard],
        data: { title: 'NAV.REMINDERS' },
        loadComponent: () =>
          import('../views/dashboard/reminders/reminders.component').then(
            (m) => m.RemindersComponent
          ),
      },
      {
        path: 'automation',
        canActivate: [doctorGuard],
        data: { title: 'NAV.AUTOMATION' },
        loadComponent: () =>
          import('../views/dashboard/automation/automation.component').then(
            (m) => m.AutomationComponent
          ),
      },
      {
        path: 'accounts',
        canActivate: [doctorGuard],
        data: { title: 'NAV.ACCOUNTS' },
        loadComponent: () =>
          import('../views/dashboard/accounts/accounts.component').then(
            (m) => m.AccountsComponent
          ),
      },
      {
        path: 'team',
        canActivate: [doctorGuard],
        data: { title: 'NAV.TEAM' },
        loadComponent: () =>
          import('../views/dashboard/team/team.component').then((m) => m.TeamComponent),
      },
      {
        path: 'branches',
        canActivate: [doctorGuard],
        data: { title: 'NAV.BRANCHES' },
        loadComponent: () =>
          import('../views/dashboard/branches/branches-list.component').then(
            (m) => m.BranchesListComponent
          ),
      },
      {
        path: 'profile-page',
        canActivate: [doctorGuard],
        canDeactivate: [unsavedChangesGuard],
        data: { title: 'NAV.PROFILE_PAGE' },
        loadComponent: () =>
          import('../views/dashboard/profile-page/profile-page.component').then(
            (m) => m.ProfilePageComponent
          ),
      },
      {
        path: 'settings',
        canActivate: [doctorGuard],
        data: { title: 'NAV.SETTINGS' },
        loadComponent: () =>
          import('../views/dashboard/settings/settings.component').then(
            (m) => m.SettingsComponent
          ),
      },
      {
        path: 'upgrade',
        canActivate: [doctorGuard],
        data: { title: 'NAV.UPGRADE' },
        resolve: { subscription: subscriptionResolver },
        loadComponent: () =>
          import('../views/dashboard/upgrade/upgrade.component').then(
            (m) => m.UpgradeComponent
          ),
      },
      {
        path: 'account',
        canActivate: [doctorGuard],
        data: { title: 'NAV.ACCOUNT' },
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
        data: { title: 'ADMIN.DOCTORS' },
        resolve: { list: adminDoctorResolver },
        loadComponent: () =>
          import('../views/admin/admin-doctors/admin-doctors-list.component').then((m) => m.AdminDoctorsListComponent),
      },
      {
        path: 'subscriptions',
        data: { title: 'ADMIN.SUBSCRIPTIONS' },
        resolve: { list: adminSubscriptionResolver },
        loadComponent: () =>
          import('../views/admin/admin-subscriptions/admin-subscriptions-list.component').then((m) => m.AdminSubscriptionsListComponent),
      },
      {
        path: 'cities',
        data: { title: 'ADMIN.CITIES' },
        resolve: { list: adminCityResolver },
        loadComponent: () =>
          import('../views/admin/admin-cities/admin-cities-list.component').then((m) => m.AdminCitiesListComponent),
      },
      {
        path: 'specialties',
        data: { title: 'ADMIN.SPECIALTIES' },
        resolve: { list: adminSpecialtyResolver },
        loadComponent: () =>
          import('../views/admin/admin-specialties/admin-specialties-list.component').then((m) => m.AdminSpecialtiesListComponent),
      },
    ],
  },

  // ── Shared components in every state, in development only ──
  ...(isDevMode()
    ? [
        {
          path: 'style-guide',
          loadComponent: () => import('../views/style-guide/style-guide.component').then((m) => m.StyleGuideComponent),
        },
      ]
    : []),

  // ── Fallback ──
  {
    path: '404',
    loadComponent: () =>
      import('../shared/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
  { path: '**', redirectTo: '404' },
];
