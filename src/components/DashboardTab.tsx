/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  HeartHandshake, 
  Sparkles, 
  MessageSquare,
  ShieldAlert,
  Users, 
  Plus, 
  Heart, 
  Droplets, 
  TrendingUp, 
  CheckCircle2, 
  ChevronRight,
  Activity,
  PlusCircle,
  X,
  Award
} from 'lucide-react';
import { UserProfile, HealthRecord, SendaAppointment } from '../types';

interface DashboardTabProps {
  user: UserProfile | null;
  appointments: SendaAppointment[];
  healthRecord: HealthRecord;
  setHealthRecord: React.Dispatch<React.SetStateAction<HealthRecord>>;
  careCircle: Array<{ id: string; name: string; role: string; photoURL: string }>;
  onAddContact: (contact: { name: string; role: string; photoURL: string }) => void;
  onNavigateToTab: (tabName: 'inicio' | 'servicios' | 'agenda' | 'perfil') => void;
  isGuest?: boolean;
  onOpenLogin?: () => void;
}

export default function DashboardTab({
  user,
  appointments,
  healthRecord,
  setHealthRecord,
  careCircle,
  onAddContact,
  onNavigateToTab,
  isGuest = false,
  onOpenLogin
}: DashboardTabProps) {
  // Date of registration for habits (defaults to today's local date representation "2026-05-25")
  const [habitsDate, setHabitsDate] = useState<string>('2026-05-25');

  // Dictionary of habits by registration date to keep them fully interactive per date
  const defaultActivities = [
    { id: 1, text: 'Caminata matutina por el parque', completed: true, icon: 'directions_walk' },
    { id: 2, text: 'Tomar suplementos e hidratarse', completed: true, icon: 'medication' },
    { id: 3, text: 'Lectura o juego de cartas cognitivo', completed: false, icon: 'brain' },
    { id: 4, text: 'Ejercicios de respiración profunda', completed: false, icon: 'wind' }
  ];

  const [habitsByDate, setHabitsByDate] = useState<Record<string, Array<{ id: number; text: string; completed: boolean; icon: string }>>>({
    '2026-05-25': [
      { id: 1, text: 'Caminata matutina por el parque', completed: true, icon: 'directions_walk' },
      { id: 2, text: 'Tomar suplementos e hidratarse', completed: true, icon: 'medication' },
      { id: 3, text: 'Lectura o juego de cartas cognitivo', completed: false, icon: 'brain' },
      { id: 4, text: 'Ejercicios de respiración profunda', completed: false, icon: 'wind' }
    ],
    '2026-05-24': [
      { id: 1, text: 'Caminata matutina por el parque', completed: true, icon: 'directions_walk' },
      { id: 2, text: 'Tomar suplementos e hidratarse', completed: true, icon: 'medication' },
      { id: 3, text: 'Lectura o juego de cartas cognitivo', completed: true, icon: 'brain' },
      { id: 4, text: 'Ejercicios de respiración profunda', completed: true, icon: 'wind' }
    ],
    '2026-05-23': [
      { id: 1, text: 'Caminata matutina por el parque', completed: false, icon: 'directions_walk' },
      { id: 2, text: 'Tomar suplementos e hidratarse', completed: true, icon: 'medication' },
      { id: 3, text: 'Lectura o juego de cartas cognitivo', completed: false, icon: 'brain' },
      { id: 4, text: 'Ejercicios de respiración profunda', completed: true, icon: 'wind' }
    ]
  });

  // Current active activities list mapped to selected habitsDate
  const currentActivities = habitsByDate[habitsDate] || defaultActivities.map(a => ({ ...a, completed: false }));

  // Modal control states
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isHealthModalOpen, setIsHealthModalOpen] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  
  // Form states
  const [newContactName, setNewContactName] = useState('');
  const [newContactRole, setNewContactRole] = useState('Enfermero(a)');
  const [newBp, setNewBp] = useState('120/80');
  const [newGlucose, setNewGlucose] = useState(95);
  const [newHr, setNewHr] = useState(72);
  const [newMeasurementDate, setNewMeasurementDate] = useState<string>('2026-05-25T10:00');
  const [chatMessage, setChatMessage] = useState('');
  const [chatSubmited, setChatSubmitted] = useState(false);
  const [chatStatusSuccess, setChatStatusSuccess] = useState(false);

  // Health records registration log history
  const [healthHistory, setHealthHistory] = useState<Array<HealthRecord & { id: string }>>([
    {
      id: 'h_1',
      bloodPressure: '120/80',
      glucose: 95,
      heartRate: 72,
      statusBloodPressure: 'Normal',
      statusGlucose: 'Estable',
      lastUpdated: '2026-05-25 10:00'
    },
    {
      id: 'h_2',
      bloodPressure: '135/85',
      glucose: 110,
      heartRate: 78,
      statusBloodPressure: 'Elevada',
      statusGlucose: 'Estable',
      lastUpdated: '2026-05-24 16:30'
    },
    {
      id: 'h_3',
      bloodPressure: '142/90',
      glucose: 130,
      heartRate: 85,
      statusBloodPressure: 'Alerta',
      statusGlucose: 'Alta',
      lastUpdated: '2026-05-23 09:15'
    }
  ]);

  // Toggle activity checkbox dynamically mapped to date
  const toggleActivity = (id: number) => {
    setHabitsByDate(prev => {
      const dayActivities = prev[habitsDate] || defaultActivities.map(a => ({ ...a, completed: false }));
      const updated = dayActivities.map(act => act.id === id ? { ...act, completed: !act.completed } : act);
      return {
        ...prev,
        [habitsDate]: updated
      };
    });
  };

  // Calculate completed percent
  const completedCount = currentActivities.filter(a => a.completed).length;
  const progressPercent = Math.round((completedCount / currentActivities.length) * 100);

  // Submit contact
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim()) return;
    onAddContact({
      name: newContactName,
      role: newContactRole,
      photoURL: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256&auto=format&fit=crop'
    });
    setNewContactName('');
    setIsContactModalOpen(false);
  };

  // Submit health credentials with registration date
  const handleHealthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simple statuses rules
    const bpSystolic = parseInt(newBp.split('/')[0]) || 120;
    const bpStatus = bpSystolic > 140 ? 'Alerta' : bpSystolic > 130 ? 'Elevada' : 'Normal';
    const glStatus = newGlucose > 120 ? 'Alta' : newGlucose < 70 ? 'Baja' : 'Estable';

    const cleanedDate = newMeasurementDate.replace('T', ' ');

    const newRecord: HealthRecord = {
      bloodPressure: newBp,
      glucose: Number(newGlucose),
      heartRate: Number(newHr),
      statusBloodPressure: bpStatus,
      statusGlucose: glStatus,
      lastUpdated: cleanedDate
    };

    setHealthRecord(newRecord);
    setHealthHistory(prev => [
      { id: `h_${Date.now()}`, ...newRecord },
      ...prev
    ]);

    setIsHealthModalOpen(false);
  };

  // Handle message send
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    setChatSubmitted(true);
    setTimeout(() => {
      setChatSubmitted(false);
      setChatStatusSuccess(true);
      setChatMessage('');
      setTimeout(() => {
        setChatStatusSuccess(false);
        setIsMessageModalOpen(false);
      }, 2000);
    }, 1500);
  };

  // Extract next appointment
  const nextAppt = appointments.find(a => a.status === 'confirmed' || a.status === 'pending');

  if (isGuest) {
    return (
      <div className="space-y-8 animate-fade-in text-left">
        
        {/* 1. Redemptive Mission Banner (Top of screen) */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#1A3922] via-[#21432A] to-[#142C1B] text-white rounded-3xl p-8 md:p-10 shadow-lg">
          {/* Subtle decorative shapes */}
          <div className="absolute right-0 top-0 w-80 h-80 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-emerald-950/25 rounded-full blur-2xl pointer-events-none" />
          
          <div className="relative z-10 max-w-4xl space-y-6">
            <div className="flex items-center gap-3">
              <span className="bg-[#ffdbca] text-tertiary px-4 py-1.5 rounded-full font-serif font-bold text-xs tracking-wide inline-flex items-center gap-2">
                <Award className="w-4 h-4 shrink-0 text-tertiary" />
                Nuestra Misión y Propósito
              </span>
            </div>

            <div className="space-y-4">
              <h1 className="font-serif text-3xl md:text-4xl lg:text-[40px] leading-tight font-bold text-[#FDF5E6] tracking-tight">
                Senda: Acompañamiento con propósito, humano y terapéutico
              </h1>
              
              <p className="font-sans text-lg md:text-xl text-[#F5F2ED] leading-relaxed font-light">
                &ldquo;En Senda trabajamos para combatir la soledad a través de un acompañamiento con propósito, humano y terapéutico, brindando a los adultos mayores experiencias de cuidado basadas en el amor, la empatía y la conexión significativa.&rdquo;
              </p>
              
              <p className="font-sans text-sm md:text-base text-[#ffdbca] leading-relaxed font-medium">
                Transformando la manera en que se vive el envejecimiento, ofreciendo apoyo cercano, profesional y cálido que permita a cada persona sentirse escuchada, valorada y acompañada en cada etapa de su vida.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap gap-4">
              <button 
                onClick={onOpenLogin}
                className="px-6 py-3 bg-secondary hover:bg-tertiary text-white font-bold rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 duration-200 cursor-pointer flex items-center gap-2 text-base md:text-lg"
              >
                <span>Acceder para Agendar</span>
                <ChevronRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => onNavigateToTab('servicios')}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-full border border-white/20 transition-all text-base md:text-lg cursor-pointer"
              >
                Ver Portafolio de Servicios
              </button>
            </div>
          </div>
        </section>

        {/* Guest 3 Core Pillars Section */}
        <div className="text-center max-w-3xl mx-auto space-y-3 pt-6">
          <span className="text-xs uppercase tracking-widest text-secondary font-extrabold font-mono">El Corazón de Senda</span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-primary tracking-tight">
            Pilares de la Compañía Inteligente
          </h2>
          <p className="text-gray-655 text-sm md:text-base leading-relaxed">
            Nuestra propuesta terapéutica va más allá del cuidado pasivo y convencional, transformando el día a día a través de metodologías rigurosas que combaten el aislamiento.
          </p>
        </div>

        {/* Bento Grid with Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm text-left space-y-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-primary">Acompañamiento Terapéutico</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Combatimos activamente el aislamiento social de forma empática. Fomentamos caminatas adaptadas y conversaciones estructuradas para devolver la alegría y el sentido de vitalidad diaria.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm text-left space-y-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#ffdbca]/30 flex items-center justify-center text-[#d16132]">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#1A3922]">Estimulación Cognitiva</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Ejercicios adaptados según la evaluación clínica de ingreso. Realizamos dinámicas estructuradas, juegos analógicos y actividades de memoria para ralentizar el deterioro cognitivo.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm text-left space-y-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100/60 flex items-center justify-center text-emerald-800">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-primary">Tranquilidad Familiar</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Fichas de seguimiento clínico al instante. Mantenemos informados a los familiares sobre la evolución, hábitos y signos vitales mediante bitácoras en tiempo real compartidas.
            </p>
          </div>

        </div>

        {/* Methodologies in Bento Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          <div className="col-span-1 lg:col-span-12 xl:col-span-7 bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm flex flex-col md:flex-row gap-6 text-left items-center">
            <img 
              src="https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?q=80&w=600&auto=format&fit=crop" 
              alt="Cuidado geriátrico especializado"
              className="w-full md:w-48 h-48 object-cover rounded-2xl shadow-sm shrink-0" 
            />
            <div className="space-y-3">
              <span className="bg-secondary/10 text-secondary text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">Metodología Senda</span>
              <h3 className="font-serif text-2xl font-bold text-primary">¿Cómo seleccionamos a nuestro equipo?</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Cada uno de nuestros profesionales de enfermería y psicología pasa por rigurosas pruebas de actitud geriátrica, validación clínica exhaustiva e inducción continua. Buscamos vocación profunda y calidez humana auténtica.
              </p>
            </div>
          </div>

          <div className="col-span-1 lg:col-span-12 xl:col-span-5 bg-gradient-to-br from-[#ebe8e1]/60 to-white rounded-3xl p-6 md:p-8 border border-gray-150 shadow-sm flex flex-col justify-between text-left gap-4">
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#ff6f3c] block">Ecosistema Digital Senda</span>
              <h3 className="font-serif text-xl font-bold text-primary">Acceso Privado para Clientes</h3>
              <p className="text-gray-600 text-xs leading-relaxed font-light">
                Una vez es cliente de Senda e inicia sesión, podrá consultar la bitácora diaria, registrar signos vitales como tensión o glucometría, agendar reservas de cuidado y administrar el test médico MMSE.
              </p>
            </div>
            <div className="pt-2">
              <button 
                onClick={onOpenLogin}
                className="w-full py-3 bg-[#1A3922] hover:bg-[#254f31] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md active:scale-97"
              >
                <span>🔑 Ingresar a Mi Portal Familiar</span>
              </button>
            </div>
          </div>

        </div>

        {/* Real User Testimonial Carousel simulation */}
        <section className="bg-[#FAF6F0] rounded-3xl p-6 md:p-8 border border-gray-150 text-left space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-secondary animate-pulse" />
            <h3 className="font-serif text-xl font-semibold text-primary">
              Testimonios de Familias
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="bg-white p-5 rounded-2xl border border-gray-100/60 shadow-xs space-y-3">
              <p className="text-gray-600 italic leading-relaxed text-xs">
                &ldquo;El cambio con mi madre Teresa ha sido fabuloso. Ana Patricia, su cuidadora terapéutica, realiza juegos que estimulan su memoria y atención. Nosotros como hijos nos mantenemos al día de manera muy rápida sobre su estado físico.&rdquo;
              </p>
              <div className="flex items-center gap-2.5 pt-2 border-t border-gray-50">
                <div className="w-8 h-8 rounded-full bg-secondary/80 text-white flex items-center justify-center font-bold text-xs">CJ</div>
                <div>
                  <h5 className="font-bold text-primary text-xs leading-none">Carlos Jaramillo</h5>
                  <p className="text-[10px] text-gray-400 mt-0.5">Familiar Senda - Bogotá</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-100/60 shadow-xs space-y-3">
              <p className="text-gray-600 italic leading-relaxed text-xs">
                &ldquo;Buscábamos más que cuidar la salud física, queríamos a alguien con quien hablar, caminar y hacer ejercicios de memoria. El test Mini-Mental que nos brindaron nos ayudó a enfocar el plan del mes. ¡Senda es espectacular!&rdquo;
              </p>
              <div className="flex items-center gap-2.5 pt-2 border-t border-gray-50">
                <div className="w-8 h-8 rounded-full bg-[#1c3823]/80 text-white flex items-center justify-center font-bold text-xs">MG</div>
                <div>
                  <h5 className="font-bold text-primary text-xs leading-none">María Gómez V.</h5>
                  <p className="text-[10px] text-gray-400 mt-0.5">Familiar Senda - Medellín</p>
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* 1. Redemptive Mission Banner (Top of screen) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-[#233326] text-white rounded-3xl p-8 md:p-10 ambient-shadow">
        {/* Subtle decorative shapes */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-primary-dark/20 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 max-w-4xl space-y-6">
          <div className="flex items-center gap-3">
            <span className="bg-[#ffdbca] text-tertiary px-4 py-1.5 rounded-full font-serif font-bold text-sm tracking-wide inline-flex items-center gap-2">
              <Award className="w-4 h-4 shrink-0" />
              Nuestra Misión
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="font-serif text-3xl md:text-4xl lg:text-[40px] leading-tight font-bold text-[#FDF5E6] tracking-tight">
              Senda: Acompañamiento con propósito, humano y terapéutico
            </h1>
            
            <p className="font-sans text-lg md:text-xl text-[#F5F2ED] leading-relaxed font-light">
              &ldquo;En Senda trabajamos para combatir la soledad a través de un acompañamiento con propósito, humano y terapéutico, brindando a los adultos mayores experiencias de cuidado basadas en el amor, la empatía y la conexión significativa.&rdquo;
            </p>
            
            <p className="font-sans text-base md:text-lg text-white/90 leading-relaxed font-light hidden lg:block">
              &ldquo;Creemos que cada momento compartido tiene el poder de fortalecer la vitalidad, la dignidad y el bienestar emocional de las personas, por eso creamos espacios de compañía inteligente donde el cuidado no solo atiende necesidades, sino que también nutre la vida, la autonomía y el sentido de pertenencia.&rdquo;
            </p>

            <p className="font-sans text-sm md:text-base text-[#ffdbca] leading-relaxed font-medium">
              Transformando la manera en que se vive el envejecimiento, ofreciendo apoyo cercano, profesional y cálido que permita a cada persona sentirse escuchada, valorada y acompañada en cada etapa de su vida.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap gap-4">
            <button 
              onClick={() => onNavigateToTab('agenda')}
              className="px-6 py-3 bg-secondary hover:bg-tertiary text-white font-bold rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 duration-200 cursor-pointer flex items-center gap-2 text-base md:text-lg"
            >
              <span>Reservar un Acompañamiento</span>
              <ChevronRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => onNavigateToTab('servicios')}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-full border border-white/20 transition-all text-base md:text-lg cursor-pointer"
            >
              Ver Servicios Especializados
            </button>
          </div>
        </div>
      </section>

      {/* 2. Responsive Bento Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Next Visit / Next Booking Panel (Spans 8 cols on desktop) */}
        <div className="col-span-1 lg:col-span-8 bg-white rounded-3xl ambient-shadow p-6 md:p-8 flex flex-col justify-between min-h-[340px] border border-gray-100 relative group overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-100 pb-4 mb-6">
            <div>
              <span className="bg-[#ffdbca] text-tertiary px-4 py-1.5 rounded-full text-sm font-bold inline-flex items-center gap-2">
                <span className="inline-block w-2.5 h-2.5 bg-secondary animate-pulse rounded-full" />
                Próxima Visita Agendada
              </span>
            </div>
            <span className="text-gray-500 text-sm font-medium">
              {nextAppt ? `Programada para: ${nextAppt.date}` : 'Sin visitas programadas hoy'}
            </span>
          </div>

          {nextAppt ? (
            <div className="relative z-10 space-y-5">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                <img 
                  src={nextAppt.professionalPhoto} 
                  alt={nextAppt.professionalName} 
                  className="w-24 h-24 rounded-full object-cover shadow-md border-4 border-vanilla shrink-0" 
                />
                <div className="space-y-3 flex-1">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-primary">{nextAppt.professionalName}</h3>
                    <p className="text-gray-600 font-medium text-sm flex items-center gap-1.5 mt-1">
                      <span className="w-2 h-2 rounded-full bg-secondary" />
                      {nextAppt.serviceTitle} ({nextAppt.durationHours} Horas de Acompañamiento)
                    </p>
                  </div>
                  <p className="text-gray-600 text-sm italic line-clamp-2 leading-relaxed">
                    &ldquo;Preparando una tarde especial de estimulación cognitiva, caminata terapéutica adaptada y una charla amena con té.&rdquo;
                  </p>
                  
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button 
                      onClick={() => setIsMessageModalOpen(true)}
                      className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-full text-base font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                    >
                      <MessageSquare className="w-5 h-5" />
                      <span>Enviar Mensaje</span>
                    </button>
                    <button 
                      onClick={() => onNavigateToTab('agenda')}
                      className="border-2 border-primary hover:bg-gray-50 text-primary px-5 py-2 rounded-full text-base font-bold transition-all cursor-pointer"
                    >
                      Ver detalles de agenda
                    </button>
                  </div>
                </div>
              </div>

              {/* Booker & Beneficiary Profile Records details */}
              {nextAppt.bookerName && (
                <div className="pt-5 border-t border-gray-150 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans text-primary">
                  <div className="space-y-1.5 p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
                    <span className="font-bold block text-[10px] text-gray-400 uppercase tracking-wider">Persona que Agendó (Contacto)</span>
                    <p className="font-bold text-sm text-primary">{nextAppt.bookerName}</p>
                    <ul className="space-y-1 text-gray-500 font-light text-[11px] leading-relaxed mt-1">
                      <li><strong>Cédula:</strong> {nextAppt.bookerId}</li>
                      <li><strong>Teléfono:</strong> {nextAppt.bookerPhone}</li>
                      <li><strong>Correo:</strong> {nextAppt.bookerEmail}</li>
                      <li><strong>Dirección:</strong> {nextAppt.bookerAddress}</li>
                    </ul>
                  </div>

                  <div className="space-y-1.5 p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
                    <span className="font-bold block text-[10px] text-gray-400 uppercase tracking-wider">Beneficiario (Adulto Mayor)</span>
                    <p className="font-bold text-sm text-rose-800 flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500 shrink-0" />
                      {nextAppt.beneficiaryName}
                    </p>
                    <ul className="space-y-1 text-gray-500 font-light text-[11px] leading-relaxed mt-1">
                      <li><strong>Cédula:</strong> {nextAppt.beneficiaryId}</li>
                      <li><strong>Edad:</strong> {nextAppt.beneficiaryAge} años</li>
                      <li className="flex items-center gap-1.5 mt-1.5 pt-1.5 border-t border-gray-200">
                        <span className="font-semibold text-primary">Movilidad:</span>
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                          nextAppt.physicalIndependence === 'alta' ? 'bg-green-100 text-green-800' :
                          nextAppt.physicalIndependence === 'moderada' ? 'bg-amber-100 text-amber-800' :
                          'bg-rose-100 text-rose-800'
                        }`}>
                          {nextAppt.physicalIndependence === 'alta' ? 'Alta (Autónomo)' :
                           nextAppt.physicalIndependence === 'moderada' ? 'Media (Apoyo leve)' :
                           'Baja (Asistido)'}
                        </span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <span className="font-semibold text-primary">Cognición:</span>
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                          nextAppt.cognitiveIndependence === 'alta' ? 'bg-green-100 text-green-800' :
                          nextAppt.cognitiveIndependence === 'moderada' ? 'bg-amber-100 text-amber-800' :
                          'bg-rose-100 text-rose-800'
                        }`}>
                          {nextAppt.cognitiveIndependence === 'alta' ? 'Alta (Lúcido)' :
                           nextAppt.cognitiveIndependence === 'moderada' ? 'Media (Apoyo puntual)' :
                           'Baja (Asistido continuo)'}
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-4">
              <HeartHandshake className="w-16 h-16 text-primary/30" />
              <div>
                <h4 className="text-lg font-bold text-primary">No tiene reservas activas para esta semana</h4>
                <p className="text-gray-500 text-sm max-w-md mt-1">
                  En Senda combatimos el aislamiento con compañía inteligente y enriquecedora. Agende su primera visita en segundos.
                </p>
              </div>
              <button 
                onClick={() => onNavigateToTab('agenda')}
                className="px-6 py-2.5 bg-secondary hover:bg-tertiary text-white font-bold rounded-full transition-all cursor-pointer"
              >
                Agendar Mi Primera Visita
              </button>
            </div>
          )}
        </div>

        {/* Care Circle Widget (Spans 4 cols on desktop) */}
        <div className="col-span-1 lg:col-span-4 bg-white rounded-3xl ambient-shadow p-6 md:p-8 flex flex-col justify-between min-h-[340px] border border-gray-100">
          <div className="space-y-4">
            <h3 className="font-serif text-xl font-bold text-primary flex items-center gap-2 border-b border-gray-100 pb-3">
              <Users className="w-5 h-5 text-secondary" />
              <span>Círculo de Cuidado</span>
            </h3>
            
            <p className="text-gray-500 text-xs">
              Contactos médicos y cuidadores autorizados para recibir estatus semanales del plan:
            </p>

            <div className="space-y-3">
              {careCircle.map((contact, idx) => (
                <div 
                  key={idx} 
                  className="bg-[#FDF5E6] rounded-2xl p-3 flex items-center justify-between text-left hover:scale-[1.02] transition-all cursor-pointer shadow-sm border border-gray-100"
                >
                  <div className="flex items-center gap-3">
                    <img 
                      src={contact.photoURL} 
                      alt={contact.name} 
                      className="w-11 h-11 rounded-full object-cover" 
                    />
                    <div>
                      <h4 className="font-bold text-primary text-sm leading-tight">{contact.name}</h4>
                      <p className="text-gray-500 text-xs mt-0.5">{contact.role}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={() => setIsContactModalOpen(true)}
            className="mt-4 w-full border border-dashed border-gray-300 hover:border-primary text-primary hover:bg-gray-50 rounded-2xl py-3 font-bold flex items-center justify-center gap-2 transition-all cursor-pointer text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Añadir Contacto Nuevo</span>
          </button>
        </div>

      </div>

      {/* 3. Bottom Row Bento Widgets (Health Status & Checklist Monitor) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        
        {/* Health Status Dashboard (Fully interactive, lets user update vitals) */}
        <section className="bg-white rounded-3xl ambient-shadow p-6 md:p-8 border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-serif text-2xl font-bold text-primary flex items-center gap-2">
              <Activity className="w-6 h-6 text-secondary animate-pulse" />
              <span>Estado de Salud Activo</span>
            </h3>
            
            <button 
              onClick={() => setIsHealthModalOpen(true)}
              className="text-secondary hover:text-tertiary font-bold text-sm flex items-center gap-1 cursor-pointer hover:underline"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Registrar Medición</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Blood Pressure Card */}
            <div className="bg-[#FDF5E6] p-5 rounded-2xl border border-gray-100 space-y-2 text-left">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                  <span className="font-semibold text-sm">Presión Arterial</span>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  healthRecord.statusBloodPressure === 'Normal' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {healthRecord.statusBloodPressure}
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif text-3xl font-bold text-primary">{healthRecord.bloodPressure}</span>
                <span className="text-gray-500 text-xs">mmHg</span>
              </div>
              <p className="text-xs text-gray-500 flex flex-wrap justify-between items-center">
                <span>Fecha registro:</span>
                <span className="font-semibold font-mono text-primary bg-[#FBF2E0] px-2 py-0.5 rounded-md border border-gray-150">{healthRecord.lastUpdated}</span>
              </p>
            </div>

            {/* Glucose Card */}
            <div className="bg-[#FDF5E6] p-5 rounded-2xl border border-gray-100 space-y-2 text-left">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <Droplets className="w-5 h-5 text-amber-600 fill-amber-600" />
                  <span className="font-semibold text-sm">Glucosa en sangre</span>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  healthRecord.statusGlucose === 'Estable' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {healthRecord.statusGlucose}
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif text-3xl font-bold text-primary">{healthRecord.glucose}</span>
                <span className="text-gray-500 text-xs">mg/dL</span>
              </div>
              <p className="text-xs text-gray-500 flex flex-wrap justify-between items-center">
                <span>Fecha registro:</span>
                <span className="font-semibold font-mono text-primary bg-[#FBF2E0] px-2 py-0.5 rounded-md border border-gray-150">{healthRecord.lastUpdated}</span>
              </p>
            </div>

          </div>

          {/* Historial de registros clínicos con fecha de registro */}
          <div className="mt-6 border-t border-gray-100 pt-5 space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="font-serif text-sm font-bold text-primary flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-secondary" />
                <span>Historial de Registros Clínicos</span>
              </h4>
              <span className="text-[10px] bg-secondary/10 text-secondary font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                {healthHistory.length} registros
              </span>
            </div>
            
            <div className="max-h-40 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {healthHistory.map((rec) => (
                <div key={rec.id} className="flex justify-between items-center text-xs p-3 rounded-2xl bg-gray-50/50 border border-gray-100 hover:bg-gray-100/40 transition-all text-left">
                  <div className="space-y-1">
                    <div className="font-semibold text-primary">
                      Presión: <span className="font-mono text-secondary mr-2">{rec.bloodPressure}</span>
                      Glucosa: <span className="font-mono text-amber-700 mr-2">{rec.glucose} mg/dL</span>
                      Pulso: <span className="font-mono text-red-700">{rec.heartRate} ppm</span>
                    </div>
                    <div className="text-[10px] text-gray-400 font-medium">
                      Fecha de Registro: <span className="text-gray-600 font-mono font-semibold">{rec.lastUpdated}</span>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 text-[9px] font-black rounded-md ${
                    rec.statusBloodPressure === 'Normal' && rec.statusGlucose === 'Estable'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      : 'bg-amber-50 text-amber-700 border border-amber-100'
                  }`}>
                    {rec.statusBloodPressure === 'Normal' && rec.statusGlucose === 'Estable' ? 'Normal' : 'Observación'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 p-4 bg-primary/5 rounded-2xl border border-primary/5 text-xs text-primary flex items-start gap-2 leading-relaxed">
            <span className="font-bold text-lg leading-none">i</span>
            <span>Establecer mediciones sistemáticas mantiene informado a su acompañante terapéutico asignado de Senda para optimizar dinámicamente las pausas de descanso en caminatas terapéuticas.</span>
          </div>
        </section>

        {/* Daily Checklist Tracker (Interacts with circular progress on right) */}
        <section className="bg-white rounded-3xl ambient-shadow p-6 md:p-8 border border-gray-100">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 border-b border-gray-55 pb-4">
            <div className="text-left font-sans">
              <h3 className="font-serif text-2xl font-bold text-primary">
                Control de Hábitos Saludables
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Registre y evalúe la rutina diaria para el día indicado</p>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#113822] whitespace-nowrap">Fecha de Registro:</span>
              <input 
                type="date"
                value={habitsDate}
                onChange={(e) => setHabitsDate(e.target.value)}
                className="bg-vanilla text-[#1c1c18] border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-[#1A3922] cursor-pointer shadow-xs hover:border-gray-300 transition-all font-mono"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Circular Progress Gauge */}
            <div className="w-28 h-28 rounded-full border-8 border-[#ebe8e1] flex items-center justify-center relative shrink-0">
              <span className="font-serif text-2xl font-bold text-primary">{progressPercent}%</span>
              
              {/* Highlight active sector border simply */}
              <div className="absolute inset-0 rounded-full border-8 border-secondary border-t-transparent border-l-transparent pointer-events-none" />
            </div>

            <div className="flex-1 w-full space-y-2 text-left">
              <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Hábitos de la fecha de registro:</p>
                <span className="bg-[#ffdbca] text-tertiary px-3 py-0.5 rounded-full text-xs font-bold font-mono">
                  {habitsDate}
                </span>
              </div>
              
              <div className="space-y-2.5">
                {currentActivities.map((act) => (
                  <button
                    key={act.id}
                    onClick={() => toggleActivity(act.id)}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-[#FDF5E6] transition-colors border border-transparent hover:border-gray-100 text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-3 text-sm text-gray-700 font-medium">
                      <span className={`w-2.5 h-10 shrink-0 rounded-full ${act.completed ? 'bg-secondary' : 'bg-gray-200'}`} />
                      <span className={act.completed ? 'line-through text-gray-400' : ''}>
                        {act.text}
                      </span>
                    </span>

                    {act.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

      </div>

      {/* ================= MODAL DIALOGS (FUNCTIONAL) ================= */}

      {/* 1. Add Contact Modal */}
      {isContactModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full space-y-6 animate-fade-in border border-gray-100 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-serif text-2xl font-bold text-primary">Añadir Contacto</h3>
              <button onClick={() => setIsContactModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-primary">Nombre del Contacto</label>
                <input 
                  type="text" 
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="Ej. Cristina Jaramillo Gómez"
                  className="w-full bg-vanilla text-[#1c1c18] border border-gray-200 rounded-xl p-3 text-base focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-primary">Rol / Relación</label>
                <select 
                  value={newContactRole} 
                  onChange={(e) => setNewContactRole(e.target.value)}
                  className="w-full bg-vanilla text-[#1c1c18] border border-gray-200 rounded-xl p-3 text-base focus:outline-none focus:border-primary"
                >
                  <option value="Médico de Cabecera">Médico de Cabecera</option>
                  <option value="Hijo / Familiar">Hijo / Familiar</option>
                  <option value="Enfermero Especialista">Enfermero Especialista</option>
                  <option value="Fisioterapeuta">Fisioterapeuta</option>
                  <option value="Vecino de emergencia">Vecino de emergencia</option>
                </select>
              </div>

              <button 
                type="submit" 
                className="w-full py-3.5 bg-secondary hover:bg-tertiary text-white font-bold rounded-xl shadow transition-all cursor-pointer"
              >
                Añadir al Círculo de Cuidado
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Health vitals log Modal with custom Fecha de Registro */}
      {isHealthModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full space-y-4 animate-fade-in border border-gray-100 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-serif text-2xl font-bold text-primary">Registrar Medición</h3>
              <button onClick={() => setIsHealthModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleHealthSubmit} className="space-y-4 text-left">
              <div className="space-y-1">
                <label className="text-xs font-bold text-primary block">Fecha de Registro de la Medición</label>
                <input 
                  type="datetime-local" 
                  value={newMeasurementDate}
                  onChange={(e) => setNewMeasurementDate(e.target.value)}
                  className="w-full bg-vanilla text-[#1c1c18] border border-gray-200 rounded-xl p-3 text-base focus:outline-none focus:border-primary cursor-pointer font-sans"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-primary">Presión Arterial (Sistólica/Diastólica)</label>
                <input 
                  type="text" 
                  value={newBp}
                  onChange={(e) => setNewBp(e.target.value)}
                  placeholder="Ej. 120/80"
                  className="w-full bg-vanilla text-[#1c1c18] border border-gray-200 rounded-xl p-3 text-base focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-primary">Glucosa en Sangre (mg/dL)</label>
                <input 
                  type="number" 
                  value={newGlucose}
                  onChange={(e) => setNewGlucose(Number(e.target.value))}
                  placeholder="Ej. 95"
                  className="w-full bg-vanilla text-[#1c1c18] border border-gray-200 rounded-xl p-3 text-base focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-primary">Frecuencia Cardiaca (ppm)</label>
                <input 
                  type="number" 
                  value={newHr}
                  onChange={(e) => setNewHr(Number(e.target.value))}
                  placeholder="Ej. 72"
                  className="w-full bg-vanilla text-[#1c1c18] border border-gray-200 rounded-xl p-3 text-base focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <button 
                type="submit" 
                className="w-full py-4 bg-secondary hover:bg-tertiary text-white font-bold rounded-xl shadow-md cursor-pointer text-lg mt-2"
              >
                Actualizar Estado de Salud
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Send Message Modal to Caregiver */}
      {isMessageModalOpen && nextAppt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full space-y-6 animate-fade-in border border-gray-100 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <img src={nextAppt.professionalPhoto} alt="" className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <h3 className="font-serif text-lg font-bold text-primary">Chat con {nextAppt.professionalName}</h3>
                  <span className="text-xs text-green-600 font-bold block">● En línea</span>
                </div>
              </div>
              <button onClick={() => setIsMessageModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSendMessage} className="space-y-4">
              <div className="bg-dashed border border-gray-200 p-4 rounded-2xl text-xs space-y-2 max-h-48 overflow-y-auto">
                <div className="text-left bg-gray-150 p-2 rounded-r-xl rounded-bl-xl text-gray-800">
                  <span className="font-bold block text-[10px] text-gray-500">{nextAppt.professionalName}:</span>
                  Hola Teresa, un gusto saludarte. Estoy preparando actividades sensoriales para nuestro paseo de esta tarde. ¿Hay algún parque específico al que te gustaría ir?
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-primary">Su Respuesta</label>
                <textarea 
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="Ej. Hola Ana Patricia, me gustaría ir al Jardín Botánico que está florido..."
                  rows={3}
                  className="w-full bg-vanilla text-[#1c1c18] border border-gray-200 rounded-xl p-3 text-base focus:outline-none focus:border-primary resize-none"
                  required
                />
              </div>

              {chatStatusSuccess && (
                <div className="bg-green-50 text-green-800 border border-green-200 p-3 rounded-xl text-center text-sm font-bold animate-fade-in">
                  ¡Mensaje enviado con éxito! Su acompañante de Senda le responderá de inmediato.
                </div>
              )}

              <button 
                type="submit" 
                disabled={chatSubmited || chatStatusSuccess}
                className="w-full py-3.5 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-md cursor-pointer disabled:opacity-50"
              >
                {chatSubmited ? 'Transmitiendo...' : 'Enviar mensaje seguro'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
