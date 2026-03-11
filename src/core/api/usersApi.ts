import { httpClient } from './httpClient';
import type { UserMeDto, UpdateUserMeBody } from './types';

export const usersApi = {
  async me(): Promise<UserMeDto> {
    const { data } = await httpClient.get<UserMeDto>('/users/me');
    return data;
  },

  async updateMe(body: UpdateUserMeBody): Promise<UserMeDto> {
    const { data } = await httpClient.patch<UserMeDto>('/users/me', body);
    return data;
  },
};
