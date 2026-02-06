export enum UserRole {
  ADMIN = 'ADMIN',
  PATIENT = 'PATIENT',
}

export enum AppointmentStatus {
  SCHEDULED = 'Agendado',
  CONFIRMED = 'Confirmado',
  COMPLETED = 'Concluído',
  CANCELED = 'Cancelado',
}

export enum PatientStatus {
  EVALUATION = 'Avaliação',
  TREATMENT = 'Em tratamento',
  DISCHARGED = 'Alta',
}

export interface User {
  id: string;
  name: string;
  email: string; // Used as username
  role: UserRole;
  phone?: string;
  birthDate?: string; // YYYY-MM-DD
  patientStatus?: PatientStatus;
  createdAt: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  price: number;
  image?: string;
  active?: boolean;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  serviceId: string;
  serviceName: string;
  date: string; // ISO String
  time: string; // HH:mm
  status: AppointmentStatus;
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  content: string;
  createdAt: string;
  createdBy: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export interface DayAvailability {
  date: string; // YYYY-MM-DD
  slots: string[]; // ["09:00", "10:00", ...]
}

export interface SiteSettings {
  logoUrl: string;
  heroImageUrl: string;
  aboutImageUrl: string;
}