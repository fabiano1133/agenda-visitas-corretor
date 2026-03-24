import { httpClient, getApiErrorMessage } from '../../../core/api/httpClient';
import type {
  VisitDto,
  CreateVisitBody,
  UpdateVisitBody,
} from '../../../core/api/types';
import { VisitStatus as VisitStatusApi } from '../../../core/api/types';
import type { Visit, VisitStatus } from '../types';

const API_BASE = '/visits';

const STATUS_TO_DTO: Record<VisitStatus, VisitStatusApi> = {
  scheduled: VisitStatusApi.AGENDADA,
  done: VisitStatusApi.REALIZADA,
  canceled: VisitStatusApi.CANCELADA,
};

const DTO_TO_STATUS: Record<VisitStatusApi, VisitStatus> = {
  [VisitStatusApi.AGENDADA]: 'scheduled',
  [VisitStatusApi.CONFIRMADA]: 'scheduled',
  [VisitStatusApi.CANCELADA]: 'canceled',
  [VisitStatusApi.REALIZADA]: 'done',
};

function dtoToVisit(dto: VisitDto): Visit {
  return {
    id: dto.id,
    propertyId: dto.propertyId,
    clientId: dto.clientId,
    propertyTitle: dto.property?.title ?? '',
    propertyNotes: dto.property?.notes,
    clientName: dto.client?.name ?? '',
    clientPhone: dto.client?.phone,
    date: dto.scheduledAt,
    status: DTO_TO_STATUS[dto.status],
    confirmationStatus: dto.confirmationStatus,
    notes: dto.notes,
    expectedDurationMinutes: dto.expectedDurationMinutes,
    meetingPoint: dto.meetingPoint,
  };
}

export type VisitFilters = {
  status?: VisitStatus;
  startDate?: string;
  endDate?: string;
};

function filtersToParams(filters?: VisitFilters): Record<string, string> {
  if (!filters) return {};
  const params: Record<string, string> = {};
  if (filters.status != null) {
    params.status = STATUS_TO_DTO[filters.status];
  }
  if (filters.startDate != null) params.from = filters.startDate;
  if (filters.endDate != null) params.to = filters.endDate;
  return params;
}

export const visitsService = {
  async getById(id: string): Promise<Visit | undefined> {
    try {
      const { data } = await httpClient.get<VisitDto>(`${API_BASE}/${id}`);
      return data ? dtoToVisit(data) : undefined;
    } catch (e: unknown) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      if (status === 404) return undefined;
      throw e;
    }
  },

  async list(filters?: VisitFilters): Promise<Visit[]> {
    const params = filtersToParams(filters);
    const { data } = await httpClient.get<VisitDto[]>(API_BASE, { params });
    return (data ?? []).map(dtoToVisit);
  },

  async create(payload: {
    propertyId: string;
    clientId: string;
    date: string;
    expectedDurationMinutes?: number;
    meetingPoint?: string;
    notes?: string;
    status?: VisitStatus;
  }): Promise<Visit> {
    const body: CreateVisitBody = {
      propertyId: payload.propertyId,
      clientId: payload.clientId,
      scheduledAt: payload.date,
      expectedDurationMinutes: payload.expectedDurationMinutes,
      meetingPoint: payload.meetingPoint,
      notes: payload.notes,
      status: STATUS_TO_DTO[payload.status ?? 'scheduled'],
    };
    const { data } = await httpClient.post<VisitDto>(API_BASE, body);
    return dtoToVisit(data);
  },

  async update(
    id: string,
    payload: Partial<{
      date: string;
      notes: string;
      propertyId: string;
      clientId: string;
      expectedDurationMinutes: number;
      meetingPoint: string;
      status: VisitStatus;
    }>
  ): Promise<Visit> {
    const body: UpdateVisitBody = {};
    if (payload.date != null) body.scheduledAt = payload.date;
    if (payload.notes != null) body.notes = payload.notes;
    if (payload.propertyId != null) body.propertyId = payload.propertyId;
    if (payload.clientId != null) body.clientId = payload.clientId;
    if (payload.expectedDurationMinutes != null) {
      body.expectedDurationMinutes = payload.expectedDurationMinutes;
    }
    if (payload.meetingPoint != null) {
      body.meetingPoint = payload.meetingPoint;
    }
    if (payload.status != null) body.status = STATUS_TO_DTO[payload.status];
    const { data } = await httpClient.patch<VisitDto>(`${API_BASE}/${id}`, body);
    return dtoToVisit(data);
  },

  async cancel(id: string, reason?: string): Promise<Visit> {
    const { data } = await httpClient.post<VisitDto>(`${API_BASE}/${id}/cancel`, {
      reason: reason ?? undefined,
    });
    return dtoToVisit(data);
  },

  async remove(id: string): Promise<void> {
    await httpClient.delete(`${API_BASE}/${id}`);
  },
};

export { getApiErrorMessage };
