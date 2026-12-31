// Where the money for a plan goes (PaymentAccountModel in the API)
export interface PaymentAccount {
  method: 'instapay' | 'vodafone_cash';
  account: string;
  name: string;
}

export interface PaymentRequest {
  // The id of the plan
  plan: number;
  paymentMethod: string;
}
