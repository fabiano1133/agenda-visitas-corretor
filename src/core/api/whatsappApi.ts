import { httpClient } from './httpClient';
import type { WhatsappEvolutionSetupResponse, WhatsappEvolutionStatusResponse } from './types';

export const whatsappApi = {
  async getEvolutionStatus(): Promise<WhatsappEvolutionStatusResponse> {
    const { data } = await httpClient.get<WhatsappEvolutionStatusResponse>(
      '/me/whatsapp/evolution/status'
    );
    return data;
  },

  async setupEvolution(): Promise<WhatsappEvolutionSetupResponse> {
    const { data } = await httpClient.post<WhatsappEvolutionSetupResponse>(
      '/me/whatsapp/evolution/setup',
      {}
    );
    return data;
  },
};

