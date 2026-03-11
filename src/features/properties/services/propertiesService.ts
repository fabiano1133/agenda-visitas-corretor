import { httpClient } from '../../../core/api/httpClient';
import type {
  PropertyDto,
  CreatePropertyBody,
  UpdatePropertyBody,
} from '../../../core/api/types';
import type { Property } from '../types';

const API_BASE = '/properties';

function formatAddress(dto: PropertyDto): string {
  const parts = [
    [dto.street, dto.number].filter(Boolean).join(', '),
    dto.neighborhood,
    [dto.city, dto.state].filter(Boolean).join(' - '),
    dto.zipCode,
  ].filter(Boolean);
  return parts.join(' — ') || 'Sem endereço';
}

function dtoToProperty(dto: PropertyDto): Property {
  const priceNumber =
    typeof dto.price === 'number'
      ? dto.price
      : Number(String(dto.price).replace(/\D/g, '')) || 0;

  return {
    id: dto.id,
    userId: dto.userId,
    title: dto.title,
    type: dto.type,
    purpose: dto.purpose,
    price: priceNumber,
    street: dto.street,
    number: dto.number,
    neighborhood: dto.neighborhood,
    city: dto.city,
    state: dto.state,
    zipCode: dto.zipCode,
    notes: dto.notes,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    address: formatAddress(dto),
  };
}

/** Monta body da API a partir do formato simples da tela (title, address, price, description). */
function toCreateBody(p: {
  title: string;
  address: string;
  price?: number;
  description?: string;
}): CreatePropertyBody {
  const [street = '', rest = ''] = (p.address || '').split(',').map((s) => s.trim());
  const [number = '', neighborhood = ''] = rest.split('-').map((s) => s.trim());
  return {
    title: p.title,
    type: 'APARTAMENTO',
    purpose: 'VENDA',
    price: p.price ?? 0,
    street: street || 'A definir',
    number: number || 'S/N',
    neighborhood: neighborhood || '',
    city: '',
    state: '',
    zipCode: '',
    notes: p.description,
  };
}

function toUpdateBody(p: Partial<Property>): UpdatePropertyBody | undefined {
  if (
    !p.title &&
    p.price === undefined &&
    !p.street &&
    !p.number &&
    !p.neighborhood &&
    !p.city &&
    !p.state &&
    !p.zipCode &&
    p.notes === undefined
  ) {
    return undefined;
  }
  const body: UpdatePropertyBody = {};
  if (p.title != null) body.title = p.title;
  if (p.price != null) body.price = p.price;
  if (p.notes != null) body.notes = p.notes;
  if (p.street != null) body.street = p.street;
  if (p.number != null) body.number = p.number;
  if (p.neighborhood != null) body.neighborhood = p.neighborhood;
  if (p.city != null) body.city = p.city;
  if (p.state != null) body.state = p.state;
  if (p.zipCode != null) body.zipCode = p.zipCode;
  return Object.keys(body).length ? body : undefined;
}

export type PropertyListFilters = {
  city?: string;
  type?: 'APARTAMENTO' | 'CASA' | 'SALA_COMERCIAL';
  purpose?: 'VENDA' | 'ALUGUEL';
};

export const propertiesService = {
  async list(filters?: PropertyListFilters): Promise<Property[]> {
    const { data } = await httpClient.get<PropertyDto[]>(API_BASE, { params: filters });
    return (data ?? []).map(dtoToProperty);
  },

  async getById(id: string): Promise<Property | undefined> {
    try {
      const { data } = await httpClient.get<PropertyDto>(`${API_BASE}/${id}`);
      return data ? dtoToProperty(data) : undefined;
    } catch (e: unknown) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      if (status === 404) return undefined;
      throw e;
    }
  },

  async create(payload: Omit<Property, 'id'>): Promise<Property> {
    const body = toCreateBody(payload);
    const { data } = await httpClient.post<PropertyDto>(API_BASE, body);
    return dtoToProperty(data);
  },

  /** Cria imóvel com body no padrão da API (todos os campos). */
  async createWithBody(body: CreatePropertyBody): Promise<Property> {
    const { data } = await httpClient.post<PropertyDto>(API_BASE, body);
    return dtoToProperty(data);
  },

  async update(id: string, payload: Partial<Omit<Property, 'id'>>): Promise<Property> {
    const body = toUpdateBody(payload);
    if (!body) {
      const current = await this.getById(id);
      if (!current) throw new Error('Imóvel não encontrado');
      return current;
    }
    const { data } = await httpClient.patch<PropertyDto>(`${API_BASE}/${id}`, body);
    return dtoToProperty(data);
  },

  async remove(id: string): Promise<void> {
    await httpClient.delete(`${API_BASE}/${id}`);
  },
};
