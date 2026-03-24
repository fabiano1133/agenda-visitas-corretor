export type VisitStatus = 'scheduled' | 'done' | 'canceled';

export type Visit = {
  id: string;
  propertyId: string;
  clientId: string;
  propertyTitle: string;
  /** Observações do imóvel (property.notes) vindas do backend. */
  propertyNotes?: string;
  clientName: string;
  clientPhone?: string;
  date: string;
  status: VisitStatus;
  /** Status de confirmação vindo diretamente do backend (PENDENTE, CONFIRMADO, RECUSADO). */
  confirmationStatus?: string;
  notes?: string;
  expectedDurationMinutes?: number;
  meetingPoint?: string;
};

