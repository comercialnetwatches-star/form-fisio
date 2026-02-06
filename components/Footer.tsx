import React from 'react';
import { Phone, MapPin, Instagram } from 'lucide-react';
import { COMPANY_INFO } from '../constants';

const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-900 text-white pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="font-serif text-2xl font-bold mb-4">FormFisio</h3>
            <p className="text-brand-100 text-sm leading-relaxed max-w-xs">
              Cuidando da sua saúde com excelência através da Fisioterapia e do Pilates Clínico em Betim.
            </p>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4 text-brand-300">Contato</h4>
            <div className="space-y-3">
              <a href={`https://wa.me/${COMPANY_INFO.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-brand-50 hover:text-white transition">
                <Phone className="h-4 w-4" /> {COMPANY_INFO.phone}
              </a>
              <div className="flex items-start gap-2 text-brand-50">
                <MapPin className="h-4 w-4 mt-1 flex-shrink-0" /> 
                <span className="text-sm">{COMPANY_INFO.address}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4 text-brand-300">Horário de Atendimento</h4>
            <ul className="text-sm text-brand-50 space-y-2">
              <li className="flex justify-between max-w-[200px]">
                <span>Segunda - Sexta</span>
                <span>08:00 - 19:00</span>
              </li>
              <li className="flex justify-between max-w-[200px]">
                <span>Sábado</span>
                <span>08:00 - 12:00</span>
              </li>
              <li className="flex justify-between max-w-[200px]">
                <span>Domingo</span>
                <span>Fechado</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-brand-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-brand-300">
          <p>&copy; {new Date().getFullYear()} FormFisio. Todos os direitos reservados.</p>
          <div className="mt-4 md:mt-0 flex space-x-4">
            <a href="#" className="hover:text-white transition"><Instagram className="h-5 w-5" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;