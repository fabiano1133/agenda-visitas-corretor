import { httpClient } from './httpClient';

export type CheckoutPlan = 'pro_monthly' | 'pro_yearly';

export type CheckoutBody = {
  plan: CheckoutPlan;
  successUrl: string;
  cancelUrl: string;
};

export type CheckoutResponse = {
  url: string;
};

export type PortalBody = {
  returnUrl: string;
};

export const billingApi = {
  async checkout(body: CheckoutBody): Promise<CheckoutResponse> {
    const { data } = await httpClient.post<CheckoutResponse>('/billing/checkout', body);
    return data;
  },

  async portal(body: PortalBody): Promise<CheckoutResponse> {
    const { data } = await httpClient.post<CheckoutResponse>('/billing/portal', body);
    return data;
  },
};
