import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { StorageService } from '../services/storage';
import { Appointment, AppointmentStatus } from '../types';
import { SERVICES } from '../constants';
import { Calendar, Clock, Plus, X, CheckCircle2, AlertCircle, FileText } from 'lucide-react';

const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');

  // Booking State
  const [selectedService, setSelectedService] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');

  useEffect(() => {
    if (user) {
      const allApps = StorageService.getAppointments();
      const userApps = allApps.filter(a => a.patientId === user.id);
      // Sort by date/time descending
      userApps.sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime());
      setAppointments(userApps);
    }
  }, [user, bookingSuccess]); // Reload when booking changes

  useEffect(() => {
    if (selectedDate) {
      const slots = StorageService.getAvailableSlots(selectedDate);
      setAvailableSlots(slots);
      setSelectedTime(''); // Reset time when date changes
    }
  }, [selectedDate]);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');

    if (!user || !selectedService || !selectedDate || !selectedTime) {
      setBookingError('Por favor, preencha todos os campos.');
      return;
    }

    const success = StorageService.createAppointment(user.id, selectedService, selectedDate, selectedTime);

    if (success) {
      setBookingSuccess('Agendamento realizado com sucesso!');
      setTimeout(() => {
        setShowModal(false);
        setBookingSuccess('');
        setSelectedService('');
        setSelectedDate('');
        setSelectedTime('');
      }, 2000);
    } else {
      setBookingError('Este horário não está mais disponível. Tente outro.');
    }
  };

  const today = new Date().toISOString().split('T')[0];

  const upcomingAppointments = appointments.filter(a => 
    new Date(`${a.date}T${a.time}`) >= new Date() && a.status !== AppointmentStatus.CANCELED
  ).reverse(); // Show soonest first

  const historyAppointments = appointments.filter(a => 
    new Date(`${a.date}T${a.time}`) < new Date() || a.status === AppointmentStatus.CANCELED
  );

  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case AppointmentStatus.CONFIRMED: 
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">Confirmado</span>;
      case AppointmentStatus.SCHEDULED: 
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">Agendado</span>;
      case AppointmentStatus.COMPLETED: 
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200">Concluído</span>;
      case AppointmentStatus.CANCELED: 
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">Cancelado</span>;
      default: 
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-800">Indefinido</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-slate-900">Olá, {user?.name.split(' ')[0]}</h1>
          <p className="text-slate-600 mt-1">Bem-vindo ao seu portal de saúde.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center shadow-lg shadow-brand-500/20"
        >
          <Plus className="w-5 h-5 mr-2" /> Novo Agendamento
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 mb-8">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`${activeTab === 'upcoming' ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'} whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-sm transition-colors`}
          >
            Próximas Consultas
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`${activeTab === 'history' ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'} whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-sm transition-colors`}
          >
            Histórico de Atendimentos
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="grid gap-6">
        {(activeTab === 'upcoming' ? upcomingAppointments : historyAppointments).length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-200 border-dashed">
            <div className="mx-auto h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center mb-4">
              <Calendar className="h-6 w-6 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium text-slate-900">Nenhum agendamento encontrado</h3>
            <p className="mt-1 text-slate-500">Você não tem consultas nesta categoria no momento.</p>
            {activeTab === 'upcoming' && (
              <button onClick={() => setShowModal(true)} className="mt-4 text-brand-700 hover:text-brand-800 font-semibold text-sm">
                + Agendar agora
              </button>
            )}
          </div>
        ) : (
          (activeTab === 'upcoming' ? upcomingAppointments : historyAppointments).map((apt) => (
            <div key={apt.id} className="card-base p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 hover:shadow-md transition duration-200">
              <div className="flex items-start gap-5">
                <div className={`p-4 rounded-xl flex-shrink-0 ${
                  apt.status === AppointmentStatus.CANCELED ? 'bg-red-50 text-red-600' : 'bg-brand-50 text-brand-700'
                }`}>
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{apt.serviceName}</h3>
                  <div className="flex flex-col sm:flex-row sm:items-center text-slate-600 mt-2 space-y-1 sm:space-y-0 sm:space-x-6 text-sm">
                    <span className="flex items-center font-medium"><Calendar className="w-4 h-4 mr-2 text-slate-400" /> {new Date(apt.date).toLocaleDateString('pt-BR')}</span>
                    <span className="flex items-center font-medium"><Clock className="w-4 h-4 mr-2 text-slate-400" /> {apt.time}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                {getStatusBadge(apt.status)}
                {apt.status === AppointmentStatus.SCHEDULED && (
                   <span className="text-xs text-slate-500 font-medium">Aguardando confirmação</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Appointment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
              onClick={() => setShowModal(false)}
              aria-hidden="true"
            ></div>

            {/* Modal Panel */}
            <div className="relative inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-modal transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              
              {/* Header */}
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900">Agendar Nova Consulta</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-full hover:bg-slate-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="px-6 py-6">
                {bookingSuccess ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                      <CheckCircle2 className="h-6 w-6 text-green-600" />
                    </div>
                    <h3 className="text-lg font-medium text-green-900">Agendado com sucesso!</h3>
                    <p className="mt-2 text-sm text-green-700">{bookingSuccess}</p>
                  </div>
                ) : (
                  <form onSubmit={handleBook} className="space-y-6">
                    <div>
                      <label className="form-label">Serviço Desejado</label>
                      <select
                        required
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value)}
                        className="form-input bg-white text-slate-900"
                      >
                        <option value="">Selecione um serviço...</option>
                        {SERVICES.map(s => (
                          <option key={s.id} value={s.id}>{s.title} - R$ {s.price},00</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="form-label">Data da Consulta</label>
                      <input
                        type="date"
                        required
                        min={today}
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="form-input"
                      />
                    </div>

                    {selectedDate && (
                      <div className="animate-fade-in">
                        <label className="form-label">Horários Disponíveis</label>
                        <div className="grid grid-cols-3 gap-3 mt-2">
                          {availableSlots.length > 0 ? (
                            availableSlots.map(time => (
                              <button
                                key={time}
                                type="button"
                                onClick={() => setSelectedTime(time)}
                                className={`px-3 py-2 text-sm font-semibold rounded-lg border transition-all ${
                                  selectedTime === time
                                    ? 'bg-brand-600 text-white border-brand-600 ring-2 ring-brand-200 ring-offset-1'
                                    : 'bg-white text-slate-700 border-slate-300 hover:border-brand-400 hover:text-brand-700 hover:bg-brand-50'
                                }`}
                              >
                                {time}
                              </button>
                            ))
                          ) : (
                            <p className="col-span-3 text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100 flex items-center">
                              <AlertCircle className="w-4 h-4 mr-2" />
                              Sem horários para esta data.
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {bookingError && (
                      <div className="flex items-center p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
                        <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                        {bookingError}
                      </div>
                    )}

                    <div className="pt-4 flex gap-3">
                      <button
                        type="button"
                        className="flex-1 btn-secondary"
                        onClick={() => setShowModal(false)}
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={!selectedTime}
                        className={`flex-1 btn-primary ${!selectedTime ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        Confirmar
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;