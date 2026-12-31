import { isDevMode } from '@angular/core';
import { Routes } from '@angular/router';
import { authGuard } from '@/guards/auth-guard';
import { adminGuard } from '@/guards/admin-guard';
import { unsavedChangesGuard } from '@/guards/unsaved-changes-guard';
import { doctorGuard } from '@/guards/doctor-guard';
import { appointmentResolver } from '@/resolvers/clinic/appointment.resolver';
import { patientResolver } from '@/resolvers/clinic/patient.resolver';
import {
  adminCityResolver,
  adminDoctorResolver,
  adminSpecialtyResolver,
  adminDrugResolver,
  adminDemoRequestResolver, adminPlanResolver, adminSubscriptionResolver,
} from '@/resolvers/admin/admin.resolvers';

export const routes: Routes = [
  // ── Public pages (no auth) ──
  {
    path: '',
    loadComponent: () =>
      import('../views/company/company-layout/company-layout.component').then((m) => m.CompanyLayoutComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('../views/company/landing/landing.component').then((m) => m.LandingComponent),
      },
      {
        path: 'features',
        data: { title: 'COMPANY.NAV_FEATURES' },
        loadComponent: () => import('../views/company/features/features.component').then((m) => m.FeaturesComponent),
      },
      {
        path: 'templates',
        data: { title: 'COMPANY.NAV_TEMPLATES' },
        loadComponent: () => import('../views/company/templates/templates.component').then((m) => m.TemplatesComponent),
      },
      {
        path: 'solutions',
        data: { title: 'COMPANY.NAV_SOLUTIONS' },
        loadComponent: () => import('../views/company/solutions/solutions.component').then((m) => m.SolutionsComponent),
      },
      {
        path: 'about',
        data: { title: 'COMPANY.NAV_ABOUT' },
        loadComponent: () => import('../views/company/about/about.component').then((m) => m.AboutComponent),
      },
      {
        path: 'contact',
        data: { title: 'COMPANY.NAV_CONTACT' },
        loadComponent: () => import('../views/company/contact/contact.component').then((m) => m.ContactComponent),
      },
    ],
  },
  {
    path: 'sample/:template',
    loadComponent: () => import('../views/company/sample-page/sample-page.component').then((m) => m.SamplePageComponent),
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

  // The record of a patient, from the QR code
  {
    path: 'r/:token',
    loadComponent: () =>
      import('../views/public/patient-record-page/patient-record-page.component').then((m) => m.PatientRecordPageComponent),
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
    path: 'dashboard/qr-print/:id',
    canActivate: [authGuard, doctorGuard],
    loadComponent: () =>
      import('../views/dashboard/patients/qr-print/qr-print.component').then(
        (m) => m.QrPrintComponent
      ),
  },
  {
    path: 'dashboard/record-print/:id',
    canActivate: [authGuard, doctorGuard],
    loadComponent: () =>
      import('../views/dashboard/patients/record-print/record-print.component').then(
        (m) => m.RecordPrintComponent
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
        path: 'patients/:id/record',
        data: { title: 'RECORD.TITLE' },
        canActivate: [doctorGuard],
        loadComponent: () =>
          import('../views/dashboard/patients/patient-record/patient-record.component').then(
            (m) => m.PatientRecordComponent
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
        path: 'current-visit',
        canActivate: [doctorGuard],
        canDeactivate: [unsavedChangesGuard],
        data: { title: 'NAV.CURRENT_VISIT' },
        loadComponent: () =>
          import('../views/dashboard/current-visit/current-visit.component').then((m) => m.CurrentVisitComponent),
      },
      {
        path: 'visits/:appointmentId',
        canActivate: [doctorGuard],
        canDeactivate: [unsavedChangesGuard],
        data: { title: 'VISITS.TITLE' },
        loadComponent: () => import('../views/dashboard/visit/visit.component').then((m) => m.VisitComponent),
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
        data: { title: 'NAV.ACCOUNTS' },
        loadComponent: () =>
          import('../views/dashboard/accounts/accounts.component').then(
            (m) => m.AccountsComponent
          ),
      },
      {
        path: 'accounts/patients/:id',
        data: { title: 'ACCOUNTS.PATIENT_ACCOUNT' },
        loadComponent: () =>
          import('../views/dashboard/accounts/patient-account/patient-account.component').then(
            (m) => m.PatientAccountComponent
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
        path: 'plan',
        canActivate: [doctorGuard],
        data: { title: 'NAV.PLAN' },
        loadComponent: () =>
          import('../views/dashboard/plan/plan.component').then((m) => m.PlanComponent),
      },
      {
        path: 'upgrade',
        canActivate: [doctorGuard],
        data: { title: 'NAV.UPGRADE' },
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
        path: 'plans',
        data: { title: 'ADMIN.PLANS' },
        resolve: { list: adminPlanResolver },
        loadComponent: () =>
          import('../views/admin/admin-plans/admin-plans-list.component').then((m) => m.AdminPlansListComponent),
      },
      {
        path: 'demo-requests',
        data: { title: 'ADMIN.DEMO_REQUESTS' },
        resolve: { list: adminDemoRequestResolver },
        loadComponent: () =>
          import('../views/admin/admin-demo-requests/admin-demo-requests-list.component').then((m) => m.AdminDemoRequestsListComponent),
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
      {
        path: 'drugs',
        data: { title: 'ADMIN.DRUGS' },
        resolve: { list: adminDrugResolver },
        loadComponent: () =>
          import('../views/admin/admin-drugs/admin-drugs-list.component').then((m) => m.AdminDrugsListComponent),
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
