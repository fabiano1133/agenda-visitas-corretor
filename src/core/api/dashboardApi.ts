import { httpClient } from './httpClient';
import type { DashboardDto } from './types';

export const dashboardApi = {
  async get(): Promise<DashboardDto> {
    const { data } = await httpClient.get<DashboardDto>('/dashboard');
    return data;
  },
};
