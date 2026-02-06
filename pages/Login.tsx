import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../App';
import { StorageService } from '../services/storage';
import { UserRole } from '../types';
import { Activity, Lock, Mail, ArrowLeft } from 'lucide-react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const user = StorageService.login(email, password);
    
    if (user) {
      login(user);
      const from = (location.state as any)?.from?.pathname;
      
      if (from) {
        navigate(from);
      } else {
        navigate(user.role === UserRole.ADMIN ? '/admin-dashboard' : '/patient-dashboard');
      }
    } else {
      setError('Credenciais inválidas. Tente novamente.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-brand-50">
      <div className="max-w-md w-full space-y-8 card-base p-10 relative">
        <button 
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 text-slate-400 hover:text-brand-600 transition-colors"
          title="Voltar para o início"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>

        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-brand-50 rounded-full flex items-center justify-center mb-4">
            <Activity className="h-8 w-8 text-brand-600" />
          </div>
          <h2 className="text-3xl font-serif font-bold text-slate-900">
            Bem-vindo de volta
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Acesse sua conta para gerenciar consultas.
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Ou{' '}
            <Link to="/register" className="font-semibold text-brand-700 hover:text-brand-600 underline decoration-2 decoration-brand-200 underline-offset-2">
              crie uma nova conta
            </Link>
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="form-label">Email ou Usuário</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="text"
                  autoComplete="email"
                  required
                  className="form-input pl-10"
                  placeholder="Seu email cadastrado"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="form-label">Senha</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="form-input pl-10"
                  placeholder="Sua senha segura"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700 font-medium">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full btn-primary flex justify-center py-3 text-base shadow-lg shadow-brand-500/30"
          >
            Acessar Sistema
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;