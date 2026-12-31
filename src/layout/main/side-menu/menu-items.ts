import { UserRole } from '@/enums/user-role.enum';

export interface MenuItem {
  label: string;
  icon: string;
  link: string;
  // Who sees it. Left out: the doctor only.
  roles?: UserRole[];
  // Shows a lock until the plan of the clinic has it
  needs?: 'paidPlan' | 'assistants';
}

export interface MenuGroup {
  label: string;
  items: MenuItem[];
}

const STAFF = [UserRole.Doctor, UserRole.Assistant];

export const CLINIC_MENU: MenuGroup[] = [
  {
    label: 'NAV.DAILY_WORK',
    items: [
      { label: 'NAV.DASHBOARD', icon: 'pi-th-large', link: '/dashboard/overview' },
      { label: 'NAV.CURRENT_VISIT', icon: 'pi-file-edit', link: '/dashboard/current-visit' },
      { label: 'NAV.QUEUE', icon: 'pi-list-check', link: '/dashboard/queue', roles: STAFF },
      { label: 'NAV.APPOINTMENTS', icon: 'pi-calendar', link: '/dashboard/appointments', roles: STAFF },
      { label: 'NAV.PATIENTS', icon: 'pi-users', link: '/dashboard/patients', roles: STAFF },
    ],
  },
  {
    label: 'NAV.COMMUNICATION',
    items: [
      { label: 'NAV.WHATSAPP', icon: 'pi-comment', link: '/dashboard/whatsapp' },
      { label: 'NAV.REMINDERS', icon: 'pi-stopwatch', link: '/dashboard/reminders' },
      { label: 'NAV.AUTOMATION', icon: 'pi-share-alt', link: '/dashboard/automation' },
    ],
  },
  {
    label: 'NAV.FINANCE',
    items: [
      { label: 'NAV.ACCOUNTS', icon: 'pi-wallet', link: '/dashboard/accounts', roles: STAFF, needs: 'paidPlan' },
      { label: 'NAV.TEAM', icon: 'pi-user-plus', link: '/dashboard/team', needs: 'assistants' },
      { label: 'NAV.BRANCHES', icon: 'pi-building', link: '/dashboard/branches' },
    ],
  },
  {
    label: 'NAV.ONLINE_APPEARANCE',
    items: [{ label: 'NAV.PROFILE_PAGE', icon: 'pi-palette', link: '/dashboard/profile-page' }],
  },
  {
    label: 'NAV.SUBSCRIPTION',
    items: [
      { label: 'NAV.SETTINGS', icon: 'pi-cog', link: '/dashboard/settings' },
      { label: 'NAV.PLAN', icon: 'pi-sparkles', link: '/dashboard/plan' },
      { label: 'NAV.UPGRADE', icon: 'pi-credit-card', link: '/dashboard/upgrade' },
      { label: 'NAV.ACCOUNT', icon: 'pi-key', link: '/dashboard/account' },
    ],
  },
];

export const ADMIN_MENU: MenuGroup[] = [
  {
    label: 'ADMIN.TITLE',
    items: [
      { label: 'ADMIN.DOCTORS', icon: 'pi-users', link: '/admin/doctors', roles: [UserRole.Admin] },
      { label: 'ADMIN.SUBSCRIPTIONS', icon: 'pi-credit-card', link: '/admin/subscriptions', roles: [UserRole.Admin] },
      { label: 'ADMIN.PLANS', icon: 'pi-sparkles', link: '/admin/plans', roles: [UserRole.Admin] },
      { label: 'ADMIN.DEMO_REQUESTS', icon: 'pi-inbox', link: '/admin/demo-requests', roles: [UserRole.Admin] },
      { label: 'ADMIN.CITIES', icon: 'pi-map-marker', link: '/admin/cities', roles: [UserRole.Admin] },
      { label: 'ADMIN.SPECIALTIES', icon: 'pi-tags', link: '/admin/specialties', roles: [UserRole.Admin] },
      { label: 'ADMIN.DRUGS', icon: 'pi-box', link: '/admin/drugs', roles: [UserRole.Admin] },
    ],
  },
];
