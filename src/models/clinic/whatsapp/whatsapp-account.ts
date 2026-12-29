import { WhatsAppAccountProblem } from '@/enums/whatsapp-account-problem.enum';

// The number that the clinic's messages go out from
export interface WhatsAppAccount {
  // False until the platform's own app at Meta is set up
  isAvailable: boolean;
  // False while Meta doesn't report which messages arrived or were read
  tracksDelivery: boolean;
  // They open Meta's window
  appId?: string;
  configurationId?: string;
  apiVersion?: string;
  // Missing when the clinic has no number yet
  displayNumber?: string;
  verifiedName?: string;
  connectedAt?: string;
  tokenExpiresAt?: string;
  problem?: WhatsAppAccountProblem;
}

// What Meta's window gives at its end
export interface WhatsAppSignup {
  code: string;
  businessAccountId?: string;
  phoneNumberId?: string;
}
