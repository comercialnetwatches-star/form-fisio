import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storage';
import { 
  Appointment, AppointmentStatus, User, UserRole, Service, PatientStatus, ClinicalNote, SiteSettings 
} from '../types';
import { AVAILABLE_HOURS } from '../constants';
import { 
  LayoutDashboard, Users, Calendar, Settings, Plus, Search, 
  ChevronRight, X, Save, Edit2, CheckCircle2, AlertCircle, FileText,
  Clock, Phone, Mail, ToggleLeft, ToggleRight, Trash2, Image as ImageIcon
} from 'lucide-react';

// --- COMPONENTS ---

// 1. DASHBOARD OVERVIEW
const DashboardOverview: React.FC<{ 
  setActiveView: (view: string) => void,
  appointments: Appointment[],
  patients: User[]
}> = ({ setActiveView, appointments, patients }) => {
  const today = new Date().toISOString().split('T')[0];
  
  const stats = {
    totalPatients: patients.length,
    todayAppointments: appointments.filter(a => a.date === today && a.status !== AppointmentStatus.CANCELED).length,
    pendingAppointments: appointments.filter(a => a.status === AppointmentStatus.SCHEDULED).length
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-base p-6 flex items-center justify-between hover:shadow-md transition duration-200">
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Total de Pacientes</p>
            <h3 className="text-3xl font-bold text-slate-900 mt-2">{stats.totalPatients}</h3>
          </div>
          <div className="p-4 bg-blue-50 rounded-full border border-blue-100">
            <Users className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="card-base p-6 flex items-center justify-between hover:shadow-md transition duration-200">
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Agendamentos Hoje</p>
            <h3 className="text-3xl font-bold text-slate-900 mt-2">{stats.todayAppointments}</h3>
          </div>
          <div className="p-4 bg-brand-50 rounded-full border border-brand-100">
            <Calendar className="w-8 h-8 text-brand-600" />
          </div>
        </div>
        <div className="card-base p-6 flex items-center justify-between hover:shadow-md transition duration-200">
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Pendentes</p>
            <h3 className="text-3xl font-bold text-slate-900 mt-2">{stats.pendingAppointments}</h3>
          </div>
          <div className="p-4 bg-orange-50 rounded-full border border-orange-100">
            <Clock className="w-8 h-8 text-orange-600" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button 
          onClick={() => setActiveView('patients')}
          className="card-base p-8 hover:border-brand-500 hover:ring-1 hover:ring-brand-500 transition group text-left flex items-center justify-between"
        >
          <div>
            <h4 className="text-lg font-bold text-slate-900 group-hover:text-brand-700">Novo Paciente</h4>
            <p className="text-sm text-slate-600 mt-2">Cadastrar ficha e anamnese</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-full group-hover:bg-brand-50">
            <Plus className="w-6 h-6 text-slate-400 group-hover:text-brand-600" />
          </div>
        </button>
        <button 
          onClick={() => setActiveView('appointments')}
          className="card-base p-8 hover:border-brand-500 hover:ring-1 hover:ring-brand-500 transition group text-left flex items-center justify-between"
        >
          <div>
            <h4 className="text-lg font-bold text-slate-900 group-hover:text-brand-700">Novo Agendamento</h4>
            <p className="text-sm text-slate-600 mt-2">Marcar consulta na agenda</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-full group-hover:bg-brand-50">
            <Calendar className="w-6 h-6 text-slate-400 group-hover:text-brand-600" />
          </div>
        </button>
      </div>
    </div>
  );
};

// 2. PATIENTS MODULE
const PatientsModule: React.FC = () => {
  const [patients, setPatients] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Patient Form State
  const [formData, setFormData] = useState<Partial<User>>({});
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      setNotes(StorageService.getNotes(selectedPatient.id));
      setFormData(selectedPatient);
    } else {
      setFormData({});
      setNotes([]);
    }
  }, [selectedPatient]);

  const loadPatients = () => {
    setPatients(StorageService.getPatients());
  };

  const handleSavePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    const patientToSave: User = {
      id: formData.id || Math.random().toString(36).substr(2, 9),
      name: formData.name,
      email: formData.email,
      role: UserRole.PATIENT,
      phone: formData.phone || '',
      birthDate: formData.birthDate || '',
      patientStatus: formData.patientStatus || PatientStatus.EVALUATION,
      createdAt: formData.createdAt || new Date().toISOString()
    };

    StorageService.saveUser(patientToSave);
    loadPatients();
    setIsEditing(false);
    setSelectedPatient(patientToSave);
  };

  const handleAddNote = () => {
    if (!newNote.trim() || !selectedPatient) return;
    StorageService.addNote(selectedPatient.id, newNote);
    setNotes(StorageService.getNotes(selectedPatient.id));
    setNewNote('');
  };

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="card-base min-h-[600px] flex overflow-hidden">
      {/* List Sidebar */}
      <div className={`w-full md:w-1/3 border-r border-slate-200 flex flex-col ${selectedPatient ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800">Lista de Pacientes</h3>
            <button 
              onClick={() => { setSelectedPatient(null); setIsEditing(true); setFormData({}); }}
              className="btn-primary py-1.5 px-3 text-sm flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Novo
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Buscar por nome ou email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input pl-9"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto bg-white">
          {filteredPatients.map(patient => (
            <div 
              key={patient.id}
              onClick={() => { setSelectedPatient(patient); setIsEditing(false); }}
              className={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition ${selectedPatient?.id === patient.id ? 'bg-brand-50 border-l-4 border-l-brand-600' : 'border-l-4 border-l-transparent'}`}
            >
              <h4 className="font-semibold text-slate-900">{patient.name}</h4>
              <p className="text-xs text-slate-500 mt-1">{patient.phone || patient.email}</p>
              <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider border ${
                patient.patientStatus === PatientStatus.TREATMENT ? 'bg-green-50 text-green-700 border-green-100' :
                patient.patientStatus === PatientStatus.DISCHARGED ? 'bg-slate-100 text-slate-700 border-slate-200' :
                'bg-blue-50 text-blue-700 border-blue-100'
              }`}>
                {patient.patientStatus || 'Avaliação'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Detail View */}
      <div className={`w-full md:w-2/3 flex flex-col bg-white ${!selectedPatient && !isEditing ? 'hidden md:flex' : 'flex'}`}>
        {isEditing ? (
          <div className="p-8">
            <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-4">
              <h3 className="text-2xl font-bold text-slate-900">{formData.id ? 'Editar Paciente' : 'Cadastrar Novo Paciente'}</h3>
              <button onClick={() => { setIsEditing(false); if(!formData.id) setSelectedPatient(null); }} className="text-slate-400 hover:text-slate-600"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleSavePatient} className="space-y-6">
              <div>
                <label className="form-label">Nome Completo</label>
                <input required type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="form-input" />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="form-label">Email</label>
                  <input required type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} className="form-input" />
                </div>
                <div>
                  <label className="form-label">Telefone</label>
                  <input type="tel" value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} className="form-input" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="form-label">Data de Nascimento</label>
                  <input type="date" value={formData.birthDate || ''} onChange={e => setFormData({...formData, birthDate: e.target.value})} className="form-input" />
                </div>
                <div>
                  <label className="form-label">Status do Tratamento</label>
                  <select value={formData.patientStatus || PatientStatus.EVALUATION} onChange={e => setFormData({...formData, patientStatus: e.target.value as PatientStatus})} className="form-input">
                    <option value={PatientStatus.EVALUATION}>Avaliação</option>
                    <option value={PatientStatus.TREATMENT}>Em Tratamento</option>
                    <option value={PatientStatus.DISCHARGED}>Alta</option>
                  </select>
                </div>
              </div>
              <div className="pt-6">
                <button type="submit" className="w-full btn-primary flex justify-center items-center gap-2">
                  <Save className="w-5 h-5" /> Salvar Dados do Paciente
                </button>
              </div>
            </form>
          </div>
        ) : selectedPatient ? (
          <div className="flex-1 flex flex-col h-full">
            <div className="p-8 border-b border-slate-200 bg-slate-50">
              <div className="flex justify-between items-start">
                <button onClick={() => setSelectedPatient(null)} className="md:hidden mb-4 text-slate-500"><X className="w-5 h-5" /></button>
                <div>
                  <h2 className="text-3xl font-bold font-serif text-slate-900">{selectedPatient.name}</h2>
                  <div className="flex items-center gap-6 mt-3 text-sm text-slate-600">
                    <span className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400" /> {selectedPatient.email}</span>
                    <span className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" /> {selectedPatient.phone}</span>
                  </div>
                </div>
                <button onClick={() => { setFormData(selectedPatient); setIsEditing(true); }} className="btn-secondary py-2 px-3 flex items-center gap-2">
                  <Edit2 className="w-4 h-4" /> Editar
                </button>
              </div>
              <div className="mt-6 flex gap-3">
                 <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${
                    selectedPatient.patientStatus === PatientStatus.TREATMENT ? 'bg-green-100 text-green-800 border-green-200' :
                    selectedPatient.patientStatus === PatientStatus.DISCHARGED ? 'bg-slate-100 text-slate-800 border-slate-200' :
                    'bg-blue-100 text-blue-800 border-blue-200'
                  }`}>
                    {selectedPatient.patientStatus || 'Avaliação'}
                  </span>
                  {selectedPatient.birthDate && (
                    <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs text-slate-600 font-medium shadow-sm">
                      Nascimento: {new Date(selectedPatient.birthDate).toLocaleDateString('pt-BR')}
                    </span>
                  )}
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 bg-white">
              <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-lg border-b border-slate-100 pb-2">
                <FileText className="w-5 h-5 text-brand-600" /> Evolução Clínica
              </h4>
              
              <div className="space-y-4 mb-8">
                {notes.map(note => (
                  <div key={note.id} className="bg-yellow-50 p-5 rounded-lg border border-yellow-200 shadow-sm">
                    <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">{note.content}</p>
                    <p className="text-xs text-yellow-700 mt-3 font-semibold text-right">
                      Registrado em: {new Date(note.createdAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                ))}
                {notes.length === 0 && (
                  <div className="text-center py-8 text-slate-400 border-2 border-dashed border-slate-100 rounded-lg">
                    Nenhuma nota clínica registrada ainda.
                  </div>
                )}
              </div>

              <div className="mt-auto bg-slate-50 p-4 rounded-xl border border-slate-200">
                <label className="form-label mb-2">Adicionar Nova Nota</label>
                <textarea 
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  placeholder="Descreva a evolução do paciente..."
                  className="form-input mb-3"
                  rows={3}
                />
                <div className="flex justify-end">
                  <button 
                    onClick={handleAddNote}
                    disabled={!newNote.trim()}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Salvar Nota
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 flex-col bg-slate-50">
            <Users className="w-16 h-16 mb-4 text-slate-300" />
            <p className="font-medium">Selecione um paciente para ver detalhes e prontuário</p>
          </div>
        )}
      </div>
    </div>
  );
};

// 3. APPOINTMENTS MODULE
const AppointmentsModule: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [services, setServices] = useState<Service[]>([]);
  const [patients, setPatients] = useState<User[]>([]);
  const [formData, setFormData] = useState({
    patientId: '',
    serviceId: '',
    date: '',
    time: ''
  });
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const apps = StorageService.getAppointments();
    apps.sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime());
    setAppointments(apps);
    setServices(StorageService.getServices(true)); // Active only
    setPatients(StorageService.getPatients());
  };

  useEffect(() => {
    if (formData.date) {
      setAvailableSlots(StorageService.getAvailableSlots(formData.date));
    }
  }, [formData.date]);

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!formData.patientId || !formData.serviceId || !formData.date || !formData.time) {
      setError('Preencha todos os campos.');
      return;
    }

    const success = StorageService.createAppointment(
      formData.patientId, 
      formData.serviceId, 
      formData.date, 
      formData.time
    );

    if (success) {
      setIsModalOpen(false);
      setFormData({ patientId: '', serviceId: '', date: '', time: '' });
      loadData();
    } else {
      setError('Erro ao agendar. Verifique disponibilidade.');
    }
  };

  const handleStatusChange = (id: string, status: AppointmentStatus) => {
    StorageService.updateAppointmentStatus(id, status);
    loadData();
  };

  return (
    <div className="card-base overflow-hidden">
      <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
        <h3 className="font-bold text-slate-800 text-lg">Agenda de Consultas</h3>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Novo Agendamento
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600 uppercase tracking-wider text-xs font-bold border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Data/Hora</th>
              <th className="px-6 py-4">Paciente</th>
              <th className="px-6 py-4">Serviço</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {appointments.map(app => (
              <tr key={app.id} className="hover:bg-slate-50 transition">
                <td className="px-6 py-4">
                  <div className="font-bold text-slate-900">{new Date(app.date).toLocaleDateString('pt-BR')}</div>
                  <div className="text-slate-500 font-medium">{app.time}</div>
                </td>
                <td className="px-6 py-4 font-semibold text-slate-900">{app.patientName}</td>
                <td className="px-6 py-4 text-slate-600">{app.serviceName}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                    app.status === AppointmentStatus.CONFIRMED ? 'bg-green-50 text-green-700 border-green-200' :
                    app.status === AppointmentStatus.CANCELED ? 'bg-red-50 text-red-700 border-red-200' :
                    app.status === AppointmentStatus.COMPLETED ? 'bg-slate-100 text-slate-700 border-slate-200' :
                    'bg-blue-50 text-blue-700 border-blue-200'
                  }`}>
                    {app.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  {app.status === AppointmentStatus.SCHEDULED && (
                    <div className="flex justify-end gap-2">
                       <button onClick={() => handleStatusChange(app.id, AppointmentStatus.COMPLETED)} title="Concluir" className="p-2 text-green-600 hover:bg-green-100 rounded-md transition"><CheckCircle2 className="w-5 h-5" /></button>
                       <button onClick={() => handleStatusChange(app.id, AppointmentStatus.CANCELED)} title="Cancelar" className="p-2 text-red-600 hover:bg-red-100 rounded-md transition"><X className="w-5 h-5" /></button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {appointments.length === 0 && <div className="p-12 text-center text-slate-400 font-medium">Nenhum agendamento registrado.</div>}
      </div>

      {/* New Appointment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="card-base w-full max-w-md relative z-10 shadow-modal">
            <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center rounded-t-xl">
              <h3 className="text-lg font-bold text-slate-900">Novo Agendamento</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleCreateAppointment} className="p-6 space-y-5 bg-white rounded-b-xl">
               <div>
                <label className="form-label">Paciente</label>
                <select required value={formData.patientId} onChange={e => setFormData({...formData, patientId: e.target.value})} className="form-input">
                  <option value="">Selecione...</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Serviço</label>
                <select required value={formData.serviceId} onChange={e => setFormData({...formData, serviceId: e.target.value})} className="form-input">
                  <option value="">Selecione...</option>
                  {services.map(s => <option key={s.id} value={s.id}>{s.title} ({s.durationMinutes} min)</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="form-label">Data</label>
                  <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value, time: ''})} className="form-input" />
                </div>
                <div>
                  <label className="form-label">Horário</label>
                  <select required value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} disabled={!formData.date} className="form-input disabled:bg-slate-100 disabled:cursor-not-allowed">
                    <option value="">Selecione...</option>
                    {availableSlots.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              {error && <p className="text-red-600 text-sm font-medium bg-red-50 p-3 rounded-lg border border-red-100 flex items-center gap-2"><AlertCircle className="w-4 h-4" /> {error}</p>}
              <div className="pt-2">
                <button type="submit" className="w-full btn-primary">Confirmar Agendamento</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// 4. SERVICES MODULE
const ServicesModule: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Service>>({});

  useEffect(() => { loadServices(); }, []);

  const loadServices = () => {
    setServices(StorageService.getServices(false));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newService: Service = {
      id: formData.id || Math.random().toString(36).substr(2, 9),
      title: formData.title || '',
      description: formData.description || '',
      price: Number(formData.price) || 0,
      durationMinutes: Number(formData.durationMinutes) || 60,
      active: formData.active !== false, // default true
      image: 'https://images.unsplash.com/photo-1576091160550-2187d6b36779?auto=format&fit=crop&q=80&w=800' // Placeholder
    };
    StorageService.saveService(newService);
    loadServices();
    setIsEditing(false);
    setFormData({});
  };

  const toggleStatus = (service: Service) => {
    const updated = { ...service, active: !service.active };
    StorageService.saveService(updated);
    loadServices();
  };

  return (
    <div className="card-base p-6">
       <div className="flex justify-between items-center mb-8">
        <h3 className="font-bold text-slate-800 text-lg">Catálogo de Serviços</h3>
        <button onClick={() => { setFormData({}); setIsEditing(true); }} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Novo Serviço
        </button>
      </div>

      {isEditing ? (
        <div className="mb-8 p-6 bg-slate-50 rounded-xl border border-slate-200 shadow-sm animate-fade-in">
          <div className="flex justify-between mb-6">
             <h4 className="font-bold text-slate-900 text-lg">{formData.id ? 'Editar Serviço' : 'Novo Serviço'}</h4>
             <button onClick={() => setIsEditing(false)}><X className="w-6 h-6 text-slate-400 hover:text-slate-600" /></button>
          </div>
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="form-label">Nome do Serviço</label>
              <input required type="text" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} className="form-input" />
            </div>
            <div>
              <label className="form-label">Descrição</label>
              <textarea value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} className="form-input" rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-5">
               <div>
                <label className="form-label">Preço (R$)</label>
                <input required type="number" value={formData.price || ''} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="form-input" />
              </div>
               <div>
                <label className="form-label">Duração (min)</label>
                <input required type="number" value={formData.durationMinutes || ''} onChange={e => setFormData({...formData, durationMinutes: Number(e.target.value)})} className="form-input" />
              </div>
            </div>
            <div className="pt-2">
              <button type="submit" className="btn-primary px-8">Salvar Serviço</button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="grid gap-4">
        {services.map(s => (
          <div key={s.id} className="flex items-center justify-between p-5 border border-slate-200 rounded-lg bg-white hover:shadow-md transition duration-200">
            <div>
              <h4 className={`text-lg font-bold ${!s.active ? 'text-slate-400' : 'text-slate-900'}`}>{s.title}</h4>
              <p className="text-sm text-slate-600 mt-1 font-medium">{s.durationMinutes} min • R$ {s.price},00</p>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => { setFormData(s); setIsEditing(true); }} className="text-slate-400 hover:text-brand-600 p-2 rounded-full hover:bg-slate-50 transition"><Edit2 className="w-5 h-5" /></button>
              <button onClick={() => toggleStatus(s)} className={`transition-colors ${s.active ? 'text-green-500 hover:text-green-600' : 'text-slate-300 hover:text-slate-400'}`}>
                {s.active ? <ToggleRight className="w-9 h-9" /> : <ToggleLeft className="w-9 h-9" />}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 5. SETTINGS MODULE
const SettingsModule: React.FC = () => {
  const [settings, setSettings] = useState<SiteSettings>({ logoUrl: '', heroImageUrl: '', aboutImageUrl: '' });
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setSettings(StorageService.getSettings());
  }, []);

  const handleChange = (field: keyof SiteSettings, value: string) => {
    setSettings(prev => ({ ...prev, [field]: value }));
    setIsSaved(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.saveSettings(settings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="card-base p-6">
      <div className="flex items-center justify-between mb-6">
         <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
           <ImageIcon className="w-5 h-5 text-brand-600" /> Imagens do Site
         </h3>
      </div>
      
      <form onSubmit={handleSave} className="space-y-6 max-w-2xl">
        <div className="p-4 bg-blue-50 text-blue-800 text-sm rounded-lg border border-blue-100 flex items-start gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p>Como não temos um servidor de arquivos, insira o <strong>Link (URL)</strong> direto das imagens ou use <code>/logo.png</code> para arquivos locais na raiz do projeto.</p>
        </div>

        <div>
          <label className="form-label">Logo do Site (URL ou Caminho)</label>
          <div className="flex gap-4 items-start">
            <input 
              type="text" 
              value={settings.logoUrl} 
              onChange={e => handleChange('logoUrl', e.target.value)} 
              className="form-input flex-1" 
              placeholder="/logo.png"
            />
            <div className="w-12 h-12 bg-slate-100 border border-slate-200 rounded flex items-center justify-center overflow-hidden">
               {settings.logoUrl ? <img src={settings.logoUrl} className="w-full h-full object-contain" alt="Logo preview" /> : <ImageIcon className="text-slate-300" />}
            </div>
          </div>
        </div>

        <div>
          <label className="form-label">Imagem da Capa (Hero Section)</label>
          <div className="flex gap-4 items-start">
            <input 
              type="text" 
              value={settings.heroImageUrl} 
              onChange={e => handleChange('heroImageUrl', e.target.value)} 
              className="form-input flex-1" 
              placeholder="/logo.png ou https://..."
            />
            <div className="w-12 h-12 bg-slate-100 border border-slate-200 rounded flex items-center justify-center overflow-hidden">
               {settings.heroImageUrl ? <img src={settings.heroImageUrl} className="w-full h-full object-cover" alt="Hero preview" /> : <ImageIcon className="text-slate-300" />}
            </div>
          </div>
        </div>

        <div>
          <label className="form-label">Imagem da Seção "Sobre"</label>
          <div className="flex gap-4 items-start">
            <input 
              type="text" 
              value={settings.aboutImageUrl} 
              onChange={e => handleChange('aboutImageUrl', e.target.value)} 
              className="form-input flex-1" 
              placeholder="https://..."
            />
             <div className="w-12 h-12 bg-slate-100 border border-slate-200 rounded flex items-center justify-center overflow-hidden">
               {settings.aboutImageUrl ? <img src={settings.aboutImageUrl} className="w-full h-full object-cover" alt="About preview" /> : <ImageIcon className="text-slate-300" />}
            </div>
          </div>
        </div>

        <div className="pt-4">
          <button type="submit" className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> 
            {isSaved ? 'Configurações Salvas!' : 'Salvar Alterações'}
          </button>
        </div>
      </form>
    </div>
  );
};

// --- MAIN LAYOUT ---

const AdminDashboard: React.FC = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<User[]>([]);

  useEffect(() => {
    // Basic load for dashboard stats
    setAppointments(StorageService.getAppointments());
    setPatients(StorageService.getPatients());
  }, [activeView]);

  const renderContent = () => {
    switch(activeView) {
      case 'dashboard': return <DashboardOverview setActiveView={setActiveView} appointments={appointments} patients={patients} />;
      case 'patients': return <PatientsModule />;
      case 'appointments': return <AppointmentsModule />;
      case 'services': return <ServicesModule />;
      case 'settings': return <SettingsModule />;
      default: return <DashboardOverview setActiveView={setActiveView} appointments={appointments} patients={patients} />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen bg-slate-50">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Navigation Sidebar */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="card-base p-4 sticky top-24">
            <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-4 px-3">Menu Principal</h2>
            <nav className="space-y-1">
              {[
                { id: 'dashboard', label: 'Visão Geral', icon: LayoutDashboard },
                { id: 'patients', label: 'Pacientes', icon: Users },
                { id: 'appointments', label: 'Agendamentos', icon: Calendar },
                { id: 'services', label: 'Serviços', icon: Settings },
                { id: 'settings', label: 'Configurações', icon: ImageIcon },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center px-3 py-3 text-sm font-semibold rounded-lg transition-all duration-200 ${
                    activeView === item.id 
                      ? 'bg-brand-50 text-brand-700 shadow-sm' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <item.icon className={`mr-3 h-5 w-5 ${activeView === item.id ? 'text-brand-600' : 'text-slate-400'}`} />
                  {item.label}
                  {activeView === item.id && <ChevronRight className="ml-auto h-4 w-4 text-brand-400" />}
                </button>
              ))}
            </nav>
            
            <div className="mt-8 pt-6 border-t border-slate-100 px-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white font-bold text-sm shadow-md">
                  AD
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Admin</p>
                  <p className="text-xs text-slate-500 font-medium">Gestor da Clínica</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1">
          <div className="mb-8">
             <h1 className="text-3xl font-serif font-bold text-slate-900">
               {activeView === 'dashboard' && 'Visão Geral'}
               {activeView === 'patients' && 'Gestão de Pacientes'}
               {activeView === 'appointments' && 'Controle de Agendamentos'}
               {activeView === 'services' && 'Catálogo de Serviços'}
               {activeView === 'settings' && 'Imagens do Site'}
             </h1>
             <p className="text-slate-500 mt-2 text-base">Gerencie sua clínica de forma simples, eficiente e segura.</p>
          </div>
          
          {renderContent()}
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;