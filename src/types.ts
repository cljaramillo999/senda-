/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  isRegistered?: boolean;
  idNumber?: string;
  address?: string;
  phone?: string;
  beneficiaryName?: string;
  relationship?: string;
  birthDate?: string;
  role?: 'client' | 'admin';
}

export type ServiceType = 
  | 'estimulacion_cognitiva'
  | 'terapia_ocupacional'
  | 'apoyo_psicologico'
  | 'acompanamiento_citas'
  | 'paseos_terapeuticos';

export interface SendaService {
  id: ServiceType;
  title: string;
  description: string;
  longDescription: string;
  iconName: string;
  category: 'Cognitivo' | 'Físico' | 'Emocional' | 'Acompañamiento' | 'Rehabilitación';
  durationText: string;
  basePrice: number; // Price in CLP / COP / USD (represented simply as $)
  minHours: number; // Minimum booking duration hours
  image: string;
}

export interface CareProfessional {
  id: string;
  name: string;
  specialty: string;
  role: string;
  photoURL: string;
  rating: number;
  matchScore: number;
  description: string;
  availableDays: number[]; // Day of month or week index
  cedula?: string;
  address?: string;
  email?: string;
  phone?: string;
  associatedServices?: ServiceType[];
}

export interface SendaAppointment {
  id: string;
  userId: string;
  serviceId: ServiceType;
  serviceTitle: string;
  date: string; // ISO format or YYYY-MM-DD
  durationHours: number;
  price: number;
  professionalId: string;
  professionalName: string;
  professionalPhoto: string;
  preferences: {
    hasPets: boolean;
    ownTransport: boolean;
    medicationAssistance: boolean;
  };
  status: 'pending' | 'confirmed' | 'completed';
  createdAt: string;
  
  // Booker and Beneficiary care records
  bookerName?: string;
  bookerId?: string;
  bookerPhone?: string;
  bookerAddress?: string;
  bookerEmail?: string;
  beneficiaryName?: string;
  beneficiaryId?: string;
  beneficiaryAge?: number;
  physicalIndependence?: 'alta' | 'moderada' | 'severa';
  cognitiveIndependence?: 'alta' | 'moderada' | 'severa';
}

export interface HealthRecord {
  bloodPressure: string; // e.g. "120/80"
  glucose: number; // e.g. 95
  heartRate: number; // e.g. 72
  statusBloodPressure: 'Normal' | 'Elevada' | 'Alerta';
  statusGlucose: 'Estable' | 'Baja' | 'Alta';
  lastUpdated: string;
}
