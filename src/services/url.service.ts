import { Injectable } from '@angular/core';
import { ConfigService } from '@/services/config.service';

export interface UrlsMap {
  MAIN_URL: string;
  AUTH: string;
  FILE_UPLOAD: string;
  DOCTORS: string;
  BRANCHES: string;
  PATIENTS: string;
  APPOINTMENTS: string;
  VISITS: string;
  PRESCRIPTIONS: string;
  ASSISTANTS: string;
  SUBSCRIPTIONS: string;
  WHATSAPP_MESSAGES: string;
  REFERRALS: string;
  PORTFOLIO_ITEMS: string;
  PAGE_SECTIONS: string;
  PAGE_TEXTS: string;
  PAGE_EDITOR: string;
  DOCTOR_SETTINGS: string;
  DOCTOR_QUALIFICATIONS: string;
  DOCTOR_SERVICES: string;
  WORKING_DAYS: string;
  SPECIALTIES: string;
  CITIES: string;
  DASHBOARD_OVERVIEW: string;
  PUBLIC_DOCTORS: string;
  PUBLIC_BOOKINGS: string;
  PUBLIC_DEMO_REQUESTS: string;
  QUEUE_ACTIVE: string;
  QUEUE_CALL_NEXT: string;
}

@Injectable({
  providedIn: 'root',
})
export class UrlService {
  URLS: UrlsMap = {
    MAIN_URL: '',
    AUTH: '',
    FILE_UPLOAD: '',
    DOCTORS: '',
    BRANCHES: '',
    PATIENTS: '',
    APPOINTMENTS: '',
    VISITS: '',
    PRESCRIPTIONS: '',
    ASSISTANTS: '',
    SUBSCRIPTIONS: '',
    WHATSAPP_MESSAGES: '',
    REFERRALS: '',
    PORTFOLIO_ITEMS: '',
    PAGE_SECTIONS: '',
    PAGE_TEXTS: '',
    PAGE_EDITOR: '',
    DOCTOR_SETTINGS: '',
    DOCTOR_QUALIFICATIONS: '',
    DOCTOR_SERVICES: '',
    WORKING_DAYS: '',
    SPECIALTIES: '',
    CITIES: '',
    DASHBOARD_OVERVIEW: '',
    PUBLIC_DOCTORS: '',
    PUBLIC_BOOKINGS: '',
    PUBLIC_DEMO_REQUESTS: '',
    QUEUE_ACTIVE: '',
    QUEUE_CALL_NEXT: '',
  };
  config!: ConfigService;

  public prepareUrls(): UrlsMap {
    const baseUrl = this.config.BASE_URL.replace(/\/+$/, '');
    const api = baseUrl.endsWith('/api') ? baseUrl : baseUrl + '/api';

    this.URLS.MAIN_URL = api + '/';
    this.URLS.AUTH = api + '/auth';
    this.URLS.FILE_UPLOAD = api + '/upload';

    this.URLS.DOCTORS = api + '/doctors';
    this.URLS.BRANCHES = api + '/branches';
    this.URLS.PATIENTS = api + '/patients';
    this.URLS.APPOINTMENTS = api + '/appointments';
    this.URLS.VISITS = api + '/visits';
    this.URLS.PRESCRIPTIONS = api + '/prescriptions';
    this.URLS.ASSISTANTS = api + '/assistants';
    this.URLS.SUBSCRIPTIONS = api + '/subscriptions';
    this.URLS.WHATSAPP_MESSAGES = api + '/whatsapp-messages';
    this.URLS.REFERRALS = api + '/referrals';
    this.URLS.PORTFOLIO_ITEMS = api + '/portfolio-items';
    this.URLS.PAGE_SECTIONS = api + '/page-sections';
    this.URLS.PAGE_TEXTS = api + '/page-texts';
    this.URLS.PAGE_EDITOR = api + '/page-editor';
    this.URLS.DOCTOR_SETTINGS = api + '/doctor-settings';
    this.URLS.DOCTOR_QUALIFICATIONS = api + '/doctors/qualifications';
    this.URLS.DOCTOR_SERVICES = api + '/doctors/services';
    this.URLS.WORKING_DAYS = api + '/working-days';
    this.URLS.SPECIALTIES = api + '/specialties';
    this.URLS.CITIES = api + '/cities';
    this.URLS.DASHBOARD_OVERVIEW = api + '/dashboard/overview';
    this.URLS.PUBLIC_DOCTORS = api + '/public/doctors';
    this.URLS.PUBLIC_BOOKINGS = api + '/public/bookings';
    this.URLS.PUBLIC_DEMO_REQUESTS = api + '/public/demo-requests';
    this.URLS.QUEUE_ACTIVE = api + '/appointments/queue/today';
    this.URLS.QUEUE_CALL_NEXT = api + '/appointments/queue/call-next';

    return this.URLS;
  }

  setConfigService(service: ConfigService): void {
    this.config = service;
  }
}
