import { PageTemplate } from '@/enums/page-template.enum';

export interface PageTemplateOption {
  value: PageTemplate;
  // Translation keys
  name: string;
  description: string;
  details: string;
  // Main, dark, accent and background colours, as in doctor-profile.component.scss
  colors: string[];
}

export const PAGE_TEMPLATES: PageTemplateOption[] = [
  { value: PageTemplate.Basic, name: 'AUTH.TEMPLATE_BASIC', description: 'AUTH.TEMPLATE_BASIC_DESC', details: 'PROFILE_PAGE.TEMPLATE_BASIC_DETAILS', colors: ['#0f766e', '#0b3b3a', '#f97066', '#f7f5f0'] },
  { value: PageTemplate.Clinical, name: 'AUTH.TEMPLATE_CLINICAL', description: 'AUTH.TEMPLATE_CLINICAL_DESC', details: 'PROFILE_PAGE.TEMPLATE_CLINICAL_DETAILS', colors: ['#0f766e', '#16243a', '#f97066', '#f3f8fa'] },
  { value: PageTemplate.Studio, name: 'AUTH.TEMPLATE_STUDIO', description: 'AUTH.TEMPLATE_STUDIO_DESC', details: 'PROFILE_PAGE.TEMPLATE_STUDIO_DETAILS', colors: ['#0f766e', '#101b2d', '#f97066', '#fbf8f6'] },
];
