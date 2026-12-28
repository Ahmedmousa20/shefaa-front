export enum WhatsAppAccountProblem {
  // The link expired or was removed at Meta, so the number has to be linked again
  Link = 0,
  // The clinic's account at Meta has no working payment method
  Payment = 1,
  // Meta stopped the account or the number
  Restricted = 2,
}
