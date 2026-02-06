import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Star, Activity } from 'lucide-react';
import { SERVICES, COMPANY_INFO } from '../constants';
import { StorageService } from '../services/storage';

// Component to handle scroll animations
const FadeIn: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (domRef.current) observer.unobserve(domRef.current);
        }
      });
    }, { threshold: 0.1 });

    const currentRef = domRef.current;
    if (currentRef) observer.observe(currentRef);

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, []);

  return (
    <div
      ref={domRef}
      className={`transition-all duration-1000 transform ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

const Home: React.FC = () => {
  const [images, setImages] = useState({
    hero: '/logo.png',
    about: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=800'
  });

  useEffect(() => {
    const settings = StorageService.getSettings();
    setImages({
      hero: settings.heroImageUrl,
      about: settings.aboutImageUrl
    });
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-brand-50 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-brand-50 sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <FadeIn>
                <div className="sm:text-center lg:text-left">
                  <div className="inline-flex items-center px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-sm font-medium mb-4">
                    <Star className="w-4 h-4 mr-1 fill-current" /> Nota 5.0 no Google
                  </div>
                  <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl font-serif">
                    <span className="block xl:inline">Saúde, Movimento e</span>{' '}
                    <span className="block text-brand-600 xl:inline">Qualidade de Vida</span>
                  </h1>
                  <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                    Fisioterapia personalizada e Pilates Clínico em Betim. Cuide do seu corpo em um ambiente seguro, acolhedor e com profissionais qualificados.
                  </p>
                  <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start gap-4">
                    <div className="rounded-md shadow">
                      <Link to="/register" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-brand-600 hover:bg-brand-700 md:py-4 md:text-lg transition-all transform hover:scale-105">
                        Agendar Consulta
                      </Link>
                    </div>
                    <div className="mt-3 sm:mt-0 sm:ml-3">
                      <a href={`https://wa.me/${COMPANY_INFO.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-brand-700 bg-brand-100 hover:bg-brand-200 md:py-4 md:text-lg transition-all">
                        Falar no WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </FadeIn>
            </main>
          </div>
        </div>
        
        {/* Right side Image/Logo Area */}
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 bg-white flex items-center justify-center p-8 lg:p-16">
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-white to-brand-50 rounded-3xl lg:rounded-none lg:rounded-bl-[100px] overflow-hidden shadow-inner">
            {/* Decorative background circles */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-brand-100 opacity-30 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-blue-100 opacity-30 blur-3xl"></div>
            
            {/* Dynamic Image Display */}
            <img
              className="relative z-10 w-auto h-auto max-h-[400px] max-w-full object-contain drop-shadow-xl transform hover:scale-105 transition duration-500"
              src={images.hero}
              alt="FormFisio Destaque"
              onError={(e) => {
                e.currentTarget.onerror = null; 
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement?.querySelector('.logo-fallback')?.classList.remove('hidden');
              }}
            />
            
            {/* Fallback if image is missing */}
            <div className="logo-fallback hidden flex flex-col items-center justify-center text-center p-8 border-4 border-brand-100 border-dashed rounded-full h-64 w-64">
              <Activity className="h-16 w-16 text-brand-400 mb-2" />
              <span className="text-brand-800 font-serif font-bold text-xl">FormFisio</span>
              <p className="text-xs text-brand-600 mt-1">Imagem não carregada</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="servicos" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <FadeIn>
              <h2 className="text-base text-brand-600 font-semibold tracking-wide uppercase">Nossas Especialidades</h2>
              <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl font-serif">
                Como podemos ajudar você
              </p>
              <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
                Abordagens modernas baseadas em evidências para sua reabilitação e bem-estar.
              </p>
            </FadeIn>
          </div>

          <div className="mt-12 grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service, index) => (
              <FadeIn key={service.id} delay={index * 150}>
                <div className="flex flex-col h-full rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  <div className="flex-shrink-0">
                    <img className="h-48 w-full object-cover" src={service.image} alt={service.title} />
                  </div>
                  <div className="flex-1 bg-white p-6 flex flex-col justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900">{service.title}</h3>
                      <p className="mt-3 text-base text-gray-500">{service.description}</p>
                    </div>
                    <div className="mt-6 flex items-center">
                      <Link to="/register" className="text-base font-semibold text-brand-600 hover:text-brand-500 flex items-center">
                        Agendar agora <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="sobre" className="py-16 bg-brand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
            <FadeIn>
              <div className="relative">
                <div className="aspect-w-3 aspect-h-4 rounded-2xl overflow-hidden shadow-2xl">
                   {/* Representing Angélica Bruna based on description */}
                  <img 
                    src={images.about} 
                    alt="Dra. Angélica Bruna Fisioterapeuta" 
                    className="object-cover w-full h-full transform hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-xl shadow-xl max-w-xs hidden md:block">
                  <p className="font-serif italic text-gray-600">"Cuidar sempre foi meu propósito. Amo a simplicidade e a natureza."</p>
                  <p className="mt-2 font-bold text-brand-600">- Dra. Angélica Bruna</p>
                </div>
              </div>
            </FadeIn>
            
            <div className="mt-10 lg:mt-0">
              <FadeIn delay={200}>
                <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl font-serif mb-6">
                  Sobre a FormFisio
                </h2>
                <div className="prose text-gray-500 text-lg">
                  <p className="mb-4">
                    A FormFisio nasceu do sonho de proporcionar um atendimento humanizado e detalhista. Liderada pela fisioterapeuta Angélica Bruna, mineira nascida em 1999, nossa clínica combina técnica e acolhimento.
                  </p>
                  <ul className="space-y-4 mb-8">
                    <li className="flex items-start">
                      <CheckCircle2 className="h-6 w-6 text-brand-500 mr-2 flex-shrink-0" />
                      <span><strong>Fisioterapeuta Especializada:</strong> Detalhista, organizada e apaixonada pela profissão.</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle2 className="h-6 w-6 text-brand-500 mr-2 flex-shrink-0" />
                      <span><strong>Instrutora de Pilates:</strong> Aulas personalizadas focadas na sua necessidade.</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle2 className="h-6 w-6 text-brand-500 mr-2 flex-shrink-0" />
                      <span><strong>Ambiente Acolhedor:</strong> Espaço equipado com aparelhos de ponta (Metalife) e climatizado.</span>
                    </li>
                  </ul>
                  <p>
                    Trabalhamos com o público desde cedo e entendemos que cada paciente é único. Nossa missão é restaurar sua mobilidade e autoestima.
                  </p>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="h-96 w-full relative">
        <iframe 
          src={COMPANY_INFO.mapsUrl}
          width="100%" 
          height="100%" 
          style={{border:0}} 
          allowFullScreen 
          loading="lazy"
          title="Localização FormFisio"
          className="filter grayscale opacity-80 hover:filter-none hover:opacity-100 transition-all duration-500"
        ></iframe>
        <div className="absolute bottom-4 left-4 bg-white p-4 rounded-lg shadow-lg max-w-sm">
          <h4 className="font-bold text-gray-900">Visite-nos</h4>
          <p className="text-gray-600 text-sm mt-1">{COMPANY_INFO.address}</p>
        </div>
      </section>
    </div>
  );
};

export default Home;