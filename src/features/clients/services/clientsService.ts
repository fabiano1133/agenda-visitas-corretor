import { httpClient } from '../../../core/api/httpClient';
import type { ClientDto, CreateClientBody, UpdateClientBody } from '../../../core/api/types';

const API_BASE = '/clients';

export type Client = {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  notes?: string;
};

function dtoToClient(dto: ClientDto): Client {
  return {
    id: dto.id,
    name: dto.name,
    phone: dto.phone,
    email: dto.email,
    notes: dto.notes,
  };
}

export const clientsService = {
  async list(): Promise<Client[]> {
    const { data } = await httpClient.get<ClientDto[]>(API_BASE);
    return (data ?? []).map(dtoToClient);
  },

  async getById(id: string): Promise<Client | undefined> {
    try {
      const { data } = await httpClient.get<ClientDto>(`${API_BASE}/${id}`);
      return data ? dtoToClient(data) : undefined;
    } catch (e: unknown) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      if (status === 404) return undefined;
      throw e;
    }
  },

  async create(payload: CreateClientBody): Promise<Client> {
    const { data } = await httpClient.post<ClientDto>(API_BASE, payload);
    return dtoToClient(data);
  },

  async update(id: string, payload: UpdateClientBody): Promise<Client> {
    const { data } = await httpClient.patch<ClientDto>(`${API_BASE}/${id}`, payload);
    return dtoToClient(data);
  },

  async remove(id: string): Promise<void> {
    await httpClient.delete(`${API_BASE}/${id}`);
  },
};
