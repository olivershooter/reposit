//Interfaces
export interface Property {
  id: string;
  address: string;
  postcode: string;
  monthlyRentPence: number;
  region: string;
  capacity: number;
  tenancyEndDate: string;
}

export interface Tenant {
  id: string;
  propertyId: string;
  name: string;
  email: string;
  moveInDate: string;
}

// Types
export type RentUnit = "pence" | "pounds";

// Enums
export enum PropertyStatus {
  PROPERTY_VACANT = "PROPERTY_VACANT",
  PARTIALLY_VACANT = "PARTIALLY_VACANT",
  PROPERTY_ACTIVE = "PROPERTY_ACTIVE",
  PROPERTY_OVERDUE = "PROPERTY_OVERDUE",
}
