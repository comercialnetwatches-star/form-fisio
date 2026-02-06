import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { UserRole } from '../types';
import { Menu, X, LogOut, User as UserIcon, Calendar, Activity } from 'lucide-react';
import { StorageService } from '../services/storage';

const Navbar: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState('/logo.png');

  useEffect(() => {
    // Check for logo updates periodically or on mount
    const settings = StorageService.getSettings();
    setLogoUrl(settings.logoUrl);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <img 
                src={logoUrl} 
                alt="FormFisio" 
                className="h-14 w-auto object-contain" 
                onError={(e) => {
                  // Fallback if image not found
                  e.currentTarget.onerror = null; 
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement?.classList.add('fallback-logo');
                }}
              />
              {/* Fallback text if image fails to load */}
              <div className="hidden fallback-logo flex items-center gap-2">
                 <Activity className="h-8 w-8 text-brand-600" />
                 <div>
                    <span className="font-serif text-2xl font-bold text-gray-800 tracking-tight">FormFisio</span>
                    <p className="text-[10px] uppercase tracking-wider text-brand-600 font-semibold">Fisioterapia & Pilates</p>
                 </div>
              </div>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-600 hover:text-brand-600 font-medium transition">Início</Link>
            <a href="/#sobre" className="text-gray-600 hover:text-brand-600 font-medium transition">Sobre</a>
            <a href="/#servicos" className="text-gray-600 hover:text-brand-600 font-medium transition">Serviços</a>
            
            {!isAuthenticated ? (
              <div className="flex items-center space-x-3 ml-4">
                <Link to="/login" className="text-brand-600 hover:text-brand-800 font-medium">Entrar</Link>
                <Link to="/register" className="bg-brand-600 text-white px-5 py-2 rounded-full font-medium hover:bg-brand-700 transition shadow-md hover:shadow-lg">
                  Agendar
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-4 ml-4">
                <span className="text-sm text-gray-500">Olá, {user?.name.split(' ')[0]}</span>
                {user?.role === UserRole.ADMIN ? (
                  <Link to="/admin-dashboard" className="flex items-center gap-1 text-brand-700 font-medium border border-brand-200 px-3 py-1 rounded-lg hover:bg-brand-50">
                    <Activity className="h-4 w-4" /> Painel Admin
                  </Link>
                ) : (
                  <Link to="/patient-dashboard" className="flex items-center gap-1 text-brand-700 font-medium border border-brand-200 px-3 py-1 rounded-lg hover:bg-brand-50">
                    <Calendar className="h-4 w-4" /> Meus Agendamentos
                  </Link>
                )}
                <button onClick={handleLogout} className="text-gray-400 hover:text-red-500">
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-600 hover:text-brand-600 focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 pb-4">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-brand-600 hover:bg-brand-50">Início</Link>
            <a href="/#sobre" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-brand-600 hover:bg-brand-50">Sobre</a>
            <a href="/#servicos" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-brand-600 hover:bg-brand-50">Serviços</a>
            
            <div className="border-t border-gray-100 my-2"></div>
            
            {!isAuthenticated ? (
              <>
                <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-brand-600 hover:bg-brand-50">Entrar</Link>
                <Link to="/register" onClick={() => setIsOpen(false)} className="block w-full text-center mt-2 bg-brand-600 text-white px-5 py-3 rounded-lg font-medium">
                  Criar Conta e Agendar
                </Link>
              </>
            ) : (
              <>
                <div className="px-3 py-2 text-sm text-gray-500 font-medium">Conta</div>
                {user?.role === UserRole.ADMIN ? (
                  <Link to="/admin-dashboard" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-brand-700 hover:bg-brand-50">Painel Administrativo</Link>
                ) : (
                  <Link to="/patient-dashboard" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-brand-700 hover:bg-brand-50">Meus Agendamentos</Link>
                )}
                <button onClick={handleLogout} className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50">
                  Sair
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;