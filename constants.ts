import { Service } from './types';

export const SERVICES: Service[] = [
  {
    id: 's1',
    title: 'Fisioterapia Convencional',
    description: 'Tratamento de lesões musculoesqueléticas, recuperação pós-cirúrgica e alívio de dores crônicas.',
    durationMinutes: 60,
    price: 150,
    image: 'https://images.unsplash.com/photo-1576091160550-2187d6b36779?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 's2',
    title: 'Pilates Clínico',
    description: 'Método focado em reabilitação postural, fortalecimento do core e flexibilidade com acompanhamento fisioterapêutico.',
    durationMinutes: 50,
    price: 120,
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 's3',
    title: 'Liberação Miofascial',
    description: 'Técnica manual para relaxar músculos tensos, melhorar a circulação e aliviar dores.',
    durationMinutes: 45,
    price: 130,
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 's4',
    title: 'Avaliação Postural',
    description: 'Análise biomecânica completa para identificar desvios posturais e prescrever o melhor tratamento.',
    durationMinutes: 60,
    price: 180,
    image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=800'
  }
];

export const COMPANY_INFO = {
  name: 'FormFisio',
  phone: '+55 31 99338-9258',
  address: 'R. Maria dos Anjos Ribeiro de Jesus, 220 – Betim – MG',
  mapsUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3751.446863375836!2d-44.1982!3d-19.9555!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTnCsDU3JzE5LjgiUyA0NMKwMTEnNTMuNSJX!5e0!3m2!1spt-BR!2sbr!4v1620000000000!5m2!1spt-BR!2sbr'
};

export const AVAILABLE_HOURS = [
  '08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'
];