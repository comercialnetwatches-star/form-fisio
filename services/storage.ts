import { User, Appointment, UserRole, AppointmentStatus, Service, ClinicalNote, PatientStatus, SiteSettings } from '../types';
import { SERVICES as DEFAULT_SERVICES, AVAILABLE_HOURS } from '../constants';

const USERS_KEY = 'formfisio_users';
const APPOINTMENTS_KEY = 'formfisio_appointments';
const SERVICES_KEY = 'formfisio_services';
const NOTES_KEY = 'formfisio_notes';
const SETTINGS_KEY = 'formfisio_settings';

// Initialize
const initialize = () => {
  // Users
  const usersStr = localStorage.getItem(USERS_KEY);
  let users: User[] = usersStr ? JSON.parse(usersStr) : [];
  
  const adminExists = users.find(u => u.email === 'formfisioadm');
  if (!adminExists) {
    const admin: User = {
      id: 'admin-1',
      name: 'Administrador FormFisio',
      email: 'formfisioadm',
      role: UserRole.ADMIN,
      createdAt: new Date().toISOString()
    };
    users.push(admin);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  // Services
  const servicesStr = localStorage.getItem(SERVICES_KEY);
  if (!servicesStr) {
    const initialServices = DEFAULT_SERVICES.map(s => ({ ...s, active: true }));
    localStorage.setItem(SERVICES_KEY, JSON.stringify(initialServices));
  }
};

initialize();

export const StorageService = {
  // --- USERS / PATIENTS ---
  getUsers: (): User[] => {
    const str = localStorage.getItem(USERS_KEY);
    return str ? JSON.parse(str) : [];
  },

  getPatients: (): User[] => {
    return StorageService.getUsers().filter(u => u.role === UserRole.PATIENT);
  },

  saveUser: (user: User): void => {
    const users = StorageService.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index >= 0) {
      users[index] = user;
    } else {
      users.push(user);
    }
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  login: (email: string, password: string): User | null => {
    const users = StorageService.getUsers();
    if (email === 'formfisioadm' && password === 'adm123') {
      return users.find(u => u.role === UserRole.ADMIN) || null;
    }
    const user = users.find(u => u.email === email);
    if (user && user.role === UserRole.PATIENT) {
      return user;
    }
    return null;
  },

  register: (name: string, email: string, phone: string): User | null => {
    const users = StorageService.getUsers();
    if (users.find(u => u.email === email)) return null;

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      phone,
      role: UserRole.PATIENT,
      patientStatus: PatientStatus.EVALUATION,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return newUser;
  },

  // --- SERVICES ---
  getServices: (activeOnly = false): Service[] => {
    const str = localStorage.getItem(SERVICES_KEY);
    let services: Service[] = str ? JSON.parse(str) : [];
    if (activeOnly) {
      return services.filter(s => s.active !== false);
    }
    return services;
  },

  saveService: (service: Service): void => {
    const services = StorageService.getServices();
    const index = services.findIndex(s => s.id === service.id);
    if (index >= 0) {
      services[index] = service;
    } else {
      services.push(service);
    }
    localStorage.setItem(SERVICES_KEY, JSON.stringify(services));
  },

  // --- APPOINTMENTS ---
  getAppointments: (): Appointment[] => {
    const str = localStorage.getItem(APPOINTMENTS_KEY);
    return str ? JSON.parse(str) : [];
  },

  saveAppointment: (appointment: Appointment): void => {
    const apps = StorageService.getAppointments();
    const existingIndex = apps.findIndex(a => a.id === appointment.id);
    if (existingIndex >= 0) {
      apps[existingIndex] = appointment;
    } else {
      apps.push(appointment);
    }
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(apps));
  },

  createAppointment: (patientId: string, serviceId: string, date: string, time: string): boolean => {
    const apps = StorageService.getAppointments();
    
    // Check double booking
    const isTaken = apps.some(a => 
      a.date === date && 
      a.time === time && 
      a.status !== AppointmentStatus.CANCELED
    );

    if (isTaken) return false;

    const patient = StorageService.getUsers().find(u => u.id === patientId);
    const services = StorageService.getServices();
    const service = services.find(s => s.id === serviceId);

    if (!patient || !service) return false;

    const newApp: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      patientName: patient.name,
      serviceId,
      serviceName: service.title,
      date,
      time,
      status: AppointmentStatus.SCHEDULED,
    };

    StorageService.saveAppointment(newApp);
    return true;
  },

  updateAppointmentStatus: (id: string, status: AppointmentStatus): void => {
    const apps = StorageService.getAppointments();
    const app = apps.find(a => a.id === id);
    if (app) {
      app.status = status;
      localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(apps));
    }
  },

  getAvailableSlots: (date: string): string[] => {
    const apps = StorageService.getAppointments();
    const takenSlots = apps
      .filter(a => a.date === date && a.status !== AppointmentStatus.CANCELED)
      .map(a => a.time);
    
    return AVAILABLE_HOURS.filter(time => !takenSlots.includes(time));
  },

  // --- CLINICAL NOTES ---
  getNotes: (patientId: string): ClinicalNote[] => {
    const str = localStorage.getItem(NOTES_KEY);
    const allNotes: ClinicalNote[] = str ? JSON.parse(str) : [];
    return allNotes.filter(n => n.patientId === patientId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  addNote: (patientId: string, content: string): ClinicalNote => {
    const str = localStorage.getItem(NOTES_KEY);
    const allNotes: ClinicalNote[] = str ? JSON.parse(str) : [];
    
    const newNote: ClinicalNote = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      content,
      createdAt: new Date().toISOString(),
      createdBy: 'Admin'
    };

    allNotes.push(newNote);
    localStorage.setItem(NOTES_KEY, JSON.stringify(allNotes));
    return newNote;
  },

  // --- SITE SETTINGS ---
  getSettings: (): SiteSettings => {
    const str = localStorage.getItem(SETTINGS_KEY);
    if (str) return JSON.parse(str);
    
    // Default Settings
    return {
      logoUrl: '/logo.png',
      heroImageUrl: '/logo.png', // Defaults to logo in hero
      aboutImageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=800'
    };
  },

  saveSettings: (settings: SiteSettings): void => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
};