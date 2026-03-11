// ---- Auth ----
export type AuthProvider = 'GOOGLE' | 'APPLE' | 'EMAIL';

export type AuthUserDto = {
  id: string;
  email: string;
  name: string;
  provider: AuthProvider;
};

export type AuthResponse = {
  accessToken: string;
  user: AuthUserDto;
  /**
   * Opcional: se o backend enviar refreshToken no body (além do cookie).
   */
  refreshToken?: string | null;
};

// ---- Users/me ----
export type SubscriptionPlan = 'FREE' | 'PRO_MONTHLY' | 'PRO_YEARLY';
export type SubscriptionStatus = 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED';

export type SubscriptionDto = {
  id: string;
  userId: string;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  status: SubscriptionStatus;
  plan: SubscriptionPlan;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  createdAt: string;
  updatedAt: string;
};

export type UserMeDto = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  provider: AuthProvider;
  providerId: string | null;
  emailVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  subscription: SubscriptionDto | null;
};

export type UpdateUserMeBody = {
  phone: string;
};

// ---- Properties ----
export type PropertyType = 'APARTAMENTO' | 'CASA' | 'SALA_COMERCIAL';
export type PropertyPurpose = 'VENDA' | 'ALUGUEL';

export type PropertyDto = {
  id: string;
  userId: string;
  title: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  /**
   * A API pode retornar número ou string (ex.: "4000").
   */
  price: number | string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type CreatePropertyBody = {
  title: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  price: number;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  notes?: string;
};

export type UpdatePropertyBody = Partial<CreatePropertyBody>;

// ---- Clients ----
export type ClientDto = {
  id: string;
  userId: string;
  name: string;
  phone?: string;
  email?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateClientBody = {
  name: string;
  phone?: string;
  email?: string;
  notes?: string;
};

export type UpdateClientBody = Partial<CreateClientBody>;

// ---- Visits ----
export enum VisitStatus {
  AGENDADA = 'AGENDADA',
  CONFIRMADA = 'CONFIRMADA',
  CANCELADA = 'CANCELADA',
  REALIZADA = 'REALIZADA',
}

/** Alias para uso em DTOs; preferir enum VisitStatus. */
export type VisitStatusDto = VisitStatus;

export type VisitConfirmationStatusDto = 'PENDENTE' | 'CONFIRMADO' | 'RECUSADO';

export type VisitDto = {
  id: string;
  userId: string;
  propertyId: string;
  clientId: string;
  scheduledAt: string;
  expectedDurationMinutes?: number;
  meetingPoint?: string;
  notes?: string;
  status: VisitStatus;
  confirmationStatus?: VisitConfirmationStatusDto;
  createdAt: string;
  updatedAt: string;
  property?: PropertyDto;
  client?: ClientDto;
};

export type CreateVisitBody = {
  propertyId: string;
  clientId: string;
  scheduledAt: string;
  expectedDurationMinutes?: number;
  meetingPoint?: string;
  notes?: string;
  status?: VisitStatus;
  confirmationStatus?: VisitConfirmationStatusDto;
};

export type UpdateVisitBody = Partial<CreateVisitBody>;

// ---- API Error ----
export type ApiErrorBody = {
  message?: string | string[];
  statusCode?: number;
  error?: string;
};

// ---- Dashboard ----
export type DashboardDto = {
  propertiesCount: number;
  scheduledVisitsCount: number;
  visitsThisMonth: number;
  visitsCompleted: number;
  cancelledVisitsCount: number;
  clientsCount: number;
};

// ---- WhatsApp / Evolution API ----
export type WhatsappEvolutionSetupResponse = {
  instanceName: string;
  status: 'QRCODE_PENDING' | 'CONNECTED' | string;
  qrcode: string;
};

export type WhatsappEvolutionStatusResponse = {
  instanceName?: string;
  connected: boolean;
  status: 'CONNECTED' | 'DISCONNECTED' | string;
  connectionState?: string | null;
};

