import type { PropertyType, PropertyPurpose } from '../../core/api/types';

export type Property = {
  id: string;
  userId: string;
  title: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  /**
   * Preço numérico para uso na UI (a API pode enviar string, convertido no service).
   */
  price: number;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  /**
   * Endereço formatado para exibição rápida na UI.
   */
  address: string;
};

