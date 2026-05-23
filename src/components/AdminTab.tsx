import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Calendar, 
  UserCheck, 
  MapPin, 
  Phone, 
  Mail, 
  Search, 
  Filter, 
  Clock, 
  Activity, 
  SlidersHorizontal,
  FileCode,
  CheckCircle,
  Clock3,
  XCircle,
  PartyPopper,
  BookmarkPlus,
  ArrowRightLeft,
  CalendarDays,
  RefreshCw,
  Eye,
  Lock,
  HeartHandshake,
  Trash2,
  UserPlus
} from 'lucide-react';
import { SendaAppointment, CareProfessional, UserProfile, ServiceType } from '../types';
import { CARE_PROFESSIONALS, SENDA_SERVICES } from '../data';
import { motion, AnimatePresence } from 'motion/react';

interface AdminTabProps {
  user: UserProfile;
  appointments: SendaAppointment[];
  onAddAppointment: (appt: SendaAppointment) => void;
  onUpdateAppointmentsList: (appts: SendaAppointment[]) => void;
  onOpenMailbox: () => void;
}

// Pre-seeded company-wide mock visits for other professionals if not already present
const SYSTEM_ADMIN_MOCK_APPOINTMENTS: SendaAppointment[] = [
  {
    id: 'appt_adm_mock_1',
    userId: 'mock_user_alfonso',
    serviceId: 'apoyo_psicologico',
    serviceTitle: 'Apoyo Psicológico a Domicilio',
    date: '2026-05-25',
    durationHours: 3,
    price: 120000,
    professionalId: 'prof_2', // Cristina Jaramillo Gómez
    professionalName: 'Cristina Jaramillo Gómez',
    professionalPhoto: 'https://images.unsplash.com/photo-1594824813573-246434e33963?q=80&w=256&auto=format&fit=crop',
    preferences: {
      hasPets: false,
      ownTransport: true,
      medicationAssistance: true
    },
    status: 'confirmed',
    createdAt: '2026-05-20T10:30:00.000Z',
    
    bookerName: 'Juan Carlos Alarcón',
    bookerId: '71458992',
    bookerPhone: '+57 301 4455889',
    bookerAddress: 'Carrera 43A #16-95, El Poblado, Medellín',
    bookerEmail: 'juanchocare@outlook.com',
    beneficiaryName: 'Héctor Alarcón',
    beneficiaryId: '10239011',
    beneficiaryAge: 82,
    physicalIndependence: 'moderada',
    cognitiveIndependence: 'alta'
  },
  {
    id: 'appt_adm_mock_2',
    userId: 'mock_user_leonor',
    serviceId: 'terapia_ocupacional',
    serviceTitle: 'Terapia Ocupacional a Domicilio',
    date: '2026-05-26',
    durationHours: 4,
    price: 160000,
    professionalId: 'prof_3', // Nicolas Vivas Restrepo
    professionalName: 'Nicolas Vivas Restrepo',
    professionalPhoto: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=256&auto=format&fit=crop',
    preferences: {
      hasPets: true,
      ownTransport: false,
      medicationAssistance: false
    },
    status: 'confirmed',
    createdAt: '2026-05-21T08:15:00.000Z',
    
    bookerName: 'Sofía Restrepo',
    bookerId: '1017329481',
    bookerPhone: '+57 312 9900112',
    bookerAddress: 'Transversal 39B #8-40, Laureles, Medellín',
    bookerEmail: 'sofia.restre@gmail.com',
    beneficiaryName: 'Leonor Restrepo',
    beneficiaryId: '32115600',
    beneficiaryAge: 76,
    physicalIndependence: 'moderada',
    cognitiveIndependence: 'moderada'
  },
  {
    id: 'appt_adm_mock_3',
    userId: 'mock_user_gustavo',
    serviceId: 'paseos_terapeuticos',
    serviceTitle: 'Paseos Terapéuticos y Culturales',
    date: '2026-05-27',
    durationHours: 3,
    price: 120000,
    professionalId: 'prof_4', // Miguel Angel Ramirez
    professionalName: 'Miguel Angel Ramirez',
    professionalPhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=256&auto=format&fit=crop',
    preferences: {
      hasPets: false,
      ownTransport: false,
      medicationAssistance: true
    },
    status: 'pending',
    createdAt: '2026-05-22T14:20:00.000Z',
    
    bookerName: 'Marcela Restrepo',
    bookerId: '43992850',
    bookerPhone: '+57 300 6655443',
    bookerAddress: 'Circular 4 #74-20, Laureles, Medellín',
    bookerEmail: 'marce_restre@hotmail.com',
    beneficiaryName: 'Gustavo Restrepo',
    beneficiaryId: '8221500',
    beneficiaryAge: 88,
    physicalIndependence: 'severa',
    cognitiveIndependence: 'alta'
  }
];

export default function AdminTab({
  user,
  appointments,
  onAddAppointment,
  onUpdateAppointmentsList,
  onOpenMailbox
}: AdminTabProps) {
  // Initialize internal state with merged appointments
  const [adminAppointments, setAdminAppointments] = useState<SendaAppointment[]>(() => {
    // Read from localStorage to preserve edits during turn transitions
    const saved = localStorage.getItem('senda_admin_appointments');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error loading admin appointments", e);
      }
    }
    
    // Default: Merge visual client appointments with administrative pre-seeded professional agendas
    const initialMerged = [...appointments];
    SYSTEM_ADMIN_MOCK_APPOINTMENTS.forEach(mock => {
      if (!initialMerged.some(a => a.id === mock.id)) {
        initialMerged.push(mock);
      }
    });
    return initialMerged;
  });

  // Keep track of edited appointments
  const syncWithAppState = (updatedList: SendaAppointment[]) => {
    setAdminAppointments(updatedList);
    localStorage.setItem('senda_admin_appointments', JSON.stringify(updatedList));
    // Propagate up to App.tsx so client views match administrative configurations instantly
    onUpdateAppointmentsList(updatedList);
  };

  const [professionals, setProfessionals] = useState<CareProfessional[]>(() => {
    const saved = localStorage.getItem('senda_admin_professionals');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error reading saved professionals", e);
      }
    }
    return CARE_PROFESSIONALS;
  });

  const syncProfessionals = (updatedList: CareProfessional[]) => {
    setProfessionals(updatedList);
    localStorage.setItem('senda_admin_professionals', JSON.stringify(updatedList));
  };

  const [isAddingProfessional, setIsAddingProfessional] = useState(false);
  const [newProf, setNewProf] = useState({
    name: '',
    cedula: '',
    address: '',
    email: '',
    phone: '',
    specialty: 'Cuidado Integral Geriátrico',
    role: 'Auxiliar de Enfermería',
    description: '',
    photoURL: '',
    associatedServices: [] as ServiceType[]
  });

  const handleDeleteProfessional = (id: string, name: string) => {
    if (window.confirm(`¿Está seguro de que desea eliminar al/la profesional ${name}?`)) {
      const updated = professionals.filter(p => p.id !== id);
      syncProfessionals(updated);
      if (selectedProfessionalId === id) {
        setSelectedProfessionalId('all');
      }
    }
  };

  const handleCreateProfessional = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProf.name) {
      alert('Por favor, ingrese el nombre completo.');
      return;
    }

    const defaultPhoto = newProf.photoURL || (
      newProf.role.toLowerCase().includes('médic') || newProf.role.toLowerCase().includes('terapeut')
        ? 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=256&auto=format&fit=crop'
        : 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=256&auto=format&fit=crop'
    );

    const generatedId = `prof_${Date.now()}`;
    const newProfessionalItem: CareProfessional = {
      id: generatedId,
      name: newProf.name,
      cedula: newProf.cedula,
      address: newProf.address,
      email: newProf.email,
      phone: newProf.phone,
      specialty: newProf.specialty || 'Estimulación Geriátrica',
      role: newProf.role || 'Auxiliar de Enfermería',
      photoURL: defaultPhoto,
      rating: 5.0,
      matchScore: 95 + Math.floor(Math.random() * 5),
      description: newProf.description || 'Profesional de soporte geriátrico con sólida vocación de servicio y calidez humana.',
      availableDays: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31],
      associatedServices: newProf.associatedServices.length > 0 ? newProf.associatedServices : ['estimulacion_cognitiva']
    };

    const updated = [...professionals, newProfessionalItem];
    syncProfessionals(updated);
    setIsAddingProfessional(false);
    
    // Reset state
    setNewProf({
      name: '',
      cedula: '',
      address: '',
      email: '',
      phone: '',
      specialty: 'Cuidado Integral Geriátrico',
      role: 'Auxiliar de Enfermería',
      description: '',
      photoURL: '',
      associatedServices: [] as ServiceType[]
    });
  };

  const [selectedProfessionalId, setSelectedProfessionalId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAppt, setSelectedAppt] = useState<SendaAppointment | null>(null);
  
  // Custom manual reservation builder
  const [isAddingBooking, setIsAddingBooking] = useState(false);
  const [newBooking, setNewBooking] = useState({
    serviceId: 'estimulacion_cognitiva' as ServiceType,
    professionalId: 'prof_1',
    date: '2026-05-26',
    durationHours: 3,
    bookerName: '',
    bookerId: '',
    bookerPhone: '',
    bookerAddress: '',
    bookerEmail: '',
    beneficiaryName: '',
    beneficiaryId: '',
    beneficiaryAge: 80,
    physicalIndependence: 'moderada' as 'alta' | 'moderada' | 'severa',
    cognitiveIndependence: 'alta' as 'alta' | 'moderada' | 'severa'
  });

  // Calculate statistics for visual KPI counters
  const totalAgendas = adminAppointments.length;
  const pendingCount = adminAppointments.filter(a => a.status === 'pending').length;
  const confirmedCount = adminAppointments.filter(a => a.status === 'confirmed').length;
  const totalHours = adminAppointments.reduce((sum, a) => sum + (a.durationHours || 0), 0);
  const totalPayrollEstimate = adminAppointments.reduce((sum, a) => sum + (a.price || 0), 0);

  // Filter professionals and queries
  const filteredAppointments = adminAppointments.filter(appt => {
    const matchesProfessional = selectedProfessionalId === 'all' || appt.professionalId === selectedProfessionalId;
    const searchString = `${appt.bookerName} ${appt.beneficiaryName} ${appt.serviceTitle} ${appt.id}`.toLowerCase();
    const matchesSearch = searchString.includes(searchQuery.toLowerCase());
    return matchesProfessional && matchesSearch;
  });

  // Admin interactive controls
  const handleUpdateStatus = (apptId: string, status: 'pending' | 'confirmed' | 'completed') => {
    const updated = adminAppointments.map(a => {
      if (a.id === apptId) {
        return { ...a, status };
      }
      return a;
    });
    syncWithAppState(updated);
    if (selectedAppt && selectedAppt.id === apptId) {
      setSelectedAppt(prev => prev ? { ...prev, status } : null);
    }
  };

  const handleChangeProfessional = (apptId: string, profId: string) => {
    const targetProf = professionals.find(p => p.id === profId);
    if (!targetProf) return;

    const updated = adminAppointments.map(a => {
      if (a.id === apptId) {
        return { 
          ...a, 
          professionalId: targetProf.id, 
          professionalName: targetProf.name, 
          professionalPhoto: targetProf.photoURL 
        };
      }
      return a;
    });
    
    syncWithAppState(updated);
    if (selectedAppt && selectedAppt.id === apptId) {
      setSelectedAppt(prev => prev ? { 
        ...prev, 
        professionalId: targetProf.id, 
        professionalName: targetProf.name, 
        professionalPhoto: targetProf.photoURL 
      } : null);
    }
  };

  const handleUpdateDate = (apptId: string, newDate: string) => {
    if (!newDate) return;
    const updated = adminAppointments.map(a => {
      if (a.id === apptId) {
        return { ...a, date: newDate };
      }
      return a;
    });
    syncWithAppState(updated);
    if (selectedAppt && selectedAppt.id === apptId) {
      setSelectedAppt(prev => prev ? { ...prev, date: newDate } : null);
    }
  };

  const handleCreateAdministrativeBooking = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Quick validation
    if (!newBooking.bookerName || !newBooking.beneficiaryName || !newBooking.bookerAddress) {
      alert('Por favor complete los campos obligatorios del paciente y dirección.');
      return;
    }

    const serviceObj = SENDA_SERVICES.find(s => s.id === newBooking.serviceId) || SENDA_SERVICES[0];
    const professionalObj = professionals.find(p => p.id === newBooking.professionalId) || professionals[0];

    const price = serviceObj.basePrice * newBooking.durationHours;

    const appt: SendaAppointment = {
      id: `appt_adm_created_${Date.now()}`,
      userId: 'admin_manual_booking',
      serviceId: newBooking.serviceId,
      serviceTitle: serviceObj.title,
      date: newBooking.date,
      durationHours: Number(newBooking.durationHours),
      price: price,
      professionalId: professionalObj.id,
      professionalName: professionalObj.name,
      professionalPhoto: professionalObj.photoURL,
      preferences: {
        hasPets: true,
        ownTransport: false,
        medicationAssistance: true
      },
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      
      bookerName: newBooking.bookerName,
      bookerId: newBooking.bookerId || '1017882991',
      bookerPhone: newBooking.bookerPhone || '3015549021',
      bookerAddress: newBooking.bookerAddress,
      bookerEmail: newBooking.bookerEmail || 'cliente.geriatrico@mail.co',
      beneficiaryName: newBooking.beneficiaryName,
      beneficiaryId: newBooking.beneficiaryId || '21550992',
      beneficiaryAge: Number(newBooking.beneficiaryAge),
      physicalIndependence: newBooking.physicalIndependence,
      cognitiveIndependence: newBooking.cognitiveIndependence
    };

    const updated = [appt, ...adminAppointments];
    syncWithAppState(updated);
    setIsAddingBooking(false);

    // Reset Form
    setNewBooking({
      serviceId: 'estimulacion_cognitiva',
      professionalId: 'prof_1',
      date: '2026-05-26',
      durationHours: 3,
      bookerName: '',
      bookerId: '',
      bookerPhone: '',
      bookerAddress: '',
      bookerEmail: '',
      beneficiaryName: '',
      beneficiaryId: '',
      beneficiaryAge: 80,
      physicalIndependence: 'moderada',
      cognitiveIndependence: 'alta'
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 text-left animate-fade-in font-sans">
      
      {/* Admin Central Header */}
      <div className="bg-gradient-to-r from-[#1A3922] via-[#244C2E]/95 to-[#1c3021] text-white p-6 md:p-8 rounded-3xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden border border-emerald-950">
        <div className="absolute right-0 top-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="bg-amber-500 text-primary font-bold text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-wider">
              <Lock className="w-2.5 h-2.5" /> Senda Control
            </span>
            <span className="text-white/60 text-xs">Directorio Administrativo Activo</span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-extrabold tracking-tight">Centro de Control de Agendas S.A.S.</h2>
          <p className="text-white/80 font-light text-xs md:text-sm max-w-2xl leading-relaxed">
            Ecosistema de monitoreo geriátrico corporativo. Administre asignaciones de terapeutas, 
            consulte la ficha médica de adultos mayores, pre-evalúe niveles de autonomía y garantice servicios seguros.
          </p>
        </div>

        {/* Dispatch manual buttons */}
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            onClick={() => setIsAddingBooking(true)}
            className="px-4 py-2 bg-secondary hover:bg-tertiary text-white font-bold text-xs rounded-xl flex items-center gap-2 transition-all shadow-md active:scale-97 cursor-pointer"
          >
            <BookmarkPlus className="w-4 h-4" />
            <span>Emitir Visita de Oficina</span>
          </button>
          <button
            onClick={onOpenMailbox}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition-all active:scale-97 cursor-pointer"
          >
            <Mail className="w-4 h-4" />
            <span>Ver Bandeja de Envío</span>
          </button>
        </div>
      </div>

      {/* KPI Counters Board */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5 text-[#1A3922]" />
          </div>
          <div>
            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">Agendas Totales</div>
            <div className="text-xl font-bold font-mono text-primary">{totalAgendas}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Clock3 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">Pendientes</div>
            <div className="text-xl font-bold font-mono text-amber-700">{pendingCount}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">Confirmadas</div>
            <div className="text-xl font-bold font-mono text-green-700">{confirmedCount}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">Horas Totales</div>
            <div className="text-xl font-bold font-mono text-blue-700">{totalHours}h</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs flex items-center gap-3 col-span-2 lg:col-span-1">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">Valor de la Agenda</div>
            <div className="text-lg font-bold font-mono text-emerald-800 truncate">${totalPayrollEstimate.toLocaleString()} COP</div>
          </div>
        </div>

      </div>

      {/* Main Workspace: Professional Selection on left, Agendas + Patient cards on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Filter Care Professionals Deck (3 cols on desktop) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-xs text-left space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs text-primary uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-secondary" />
                <span>Equipo de Cuidado</span>
              </h3>
              <span className="text-[10px] bg-gray-100 px-2.5 py-1 rounded-full text-gray-500 font-semibold">
                {professionals.length} Profesionales
              </span>
            </div>

            <p className="text-xs text-gray-500 font-light leading-relaxed">
              Seleccione un terapeuta o enfermera para filtrar su agenda de visitas, ver los adultos mayores asignados y consultar su expediente completo.
            </p>

            <button
              onClick={() => setIsAddingProfessional(true)}
              className="w-full mt-1.5 py-2.5 px-3 bg-[#1A3922] hover:bg-[#234d31] text-secondary hover:text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer border border-[#1A3922]/10"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>+ Registrar Nuevo Profesional</span>
            </button>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => setSelectedProfessionalId('all')}
                className={`w-full p-3.5 rounded-xl flex items-center justify-between transition-all font-bold text-xs border text-left cursor-pointer ${
                  selectedProfessionalId === 'all'
                    ? 'bg-[#1A3922] text-white border-transparent shadow-md font-extrabold scale-101'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-3 h-3 rounded-full ${selectedProfessionalId === 'all' ? 'bg-secondary' : 'bg-[#1A3922]'}`} />
                  <span>Todos los Profesionales</span>
                </div>
                <span className="font-mono text-[10px]">{adminAppointments.length}</span>
              </button>

              {professionals.map((prof) => {
                const isSelected = selectedProfessionalId === prof.id;
                const profApptsCount = adminAppointments.filter(a => a.professionalId === prof.id).length;

                return (
                  <div key={prof.id} className="relative group">
                    <button
                      onClick={() => setSelectedProfessionalId(prof.id)}
                      className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all border text-left cursor-pointer pr-10 ${
                        isSelected
                          ? 'bg-[#1A3922] text-white border-transparent shadow-md scale-101'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <img 
                        src={prof.photoURL} 
                        alt={prof.name} 
                        className="w-10 h-10 rounded-full object-cover border-2 border-secondary/50 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h4 className={`text-xs font-bold leading-tight truncate ${isSelected ? 'text-white' : 'text-primary'}`}>{prof.name}</h4>
                        <p className={`text-[10px] truncate ${isSelected ? 'text-white/75' : 'text-gray-500'}`}>{prof.role}</p>
                      </div>
                      <span className={`font-mono text-[10px] px-2 py-0.5 rounded-full shrink-0 ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-650'
                      }`}>
                        {profApptsCount}
                      </span>
                    </button>

                    {/* Delete Professional Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteProfessional(prof.id, prof.name);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-rose-50 text-rose-600 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-100 cursor-pointer border border-rose-200/50 z-10"
                      title="Eliminar profesional del equipo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detailed Inspector Card for Care Professionals */}
          {selectedProfessionalId !== 'all' && (() => {
            const currentProf = professionals.find(p => p.id === selectedProfessionalId);
            if (!currentProf) return null;
            return (
              <div className="bg-[#FAF7F3] rounded-2xl p-5 border border-amber-950/15 text-left text-xs text-primary space-y-4 shadow-sm animate-fade-in">
                <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                  <h4 className="font-bold uppercase text-[10px] tracking-wider text-[#1A3922] flex items-center gap-1.5 font-sans">
                    <ShieldAlert className="w-4 h-4 text-secondary shrink-0" />
                    <span>Expediente de Personal</span>
                  </h4>
                  <button
                    onClick={() => setSelectedProfessionalId('all')}
                    className="text-gray-400 hover:text-[#1A3922] font-semibold text-[10px]"
                  >
                    Salir
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-gray-400 block text-[9px] uppercase tracking-wider font-bold">Nombre Completo</span>
                    <p className="font-extrabold text-sm text-[#1A3922] leading-tight mt-0.5">{currentProf.name}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-gray-400 block text-[9px] uppercase tracking-wider font-bold">Cédula / ID</span>
                      <p className="font-mono font-bold text-xs text-gray-800 mt-0.5">{currentProf.cedula || 'C.C. 1017329481'}</p>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[9px] uppercase tracking-wider font-bold">Teléfono</span>
                      <p className="font-bold text-[#1A3922] mt-0.5">{currentProf.phone || '+57 321 990 0112'}</p>
                    </div>
                  </div>

                  <div>
                    <span className="text-gray-400 block text-[9px] uppercase tracking-wider font-bold">Correo Electrónico</span>
                    <p className="font-semibold text-gray-700 truncate mt-0.5">{currentProf.email || 'contacto.senda@mail.com'}</p>
                  </div>

                  <div>
                    <span className="text-gray-400 block text-[9px] uppercase tracking-wider font-bold">Dirección</span>
                    <p className="text-gray-650 font-light leading-tight mt-0.5">{currentProf.address || 'Carrera 45 #8-32, Medellín'}</p>
                  </div>

                  {/* Associated Services */}
                  <div>
                    <span className="text-gray-400 block text-[9px] uppercase tracking-wider font-bold mb-1.5">Servicios Autorizados Senda</span>
                    <div className="flex flex-wrap gap-1">
                      {currentProf.associatedServices && currentProf.associatedServices.length > 0 ? (
                        currentProf.associatedServices.map(srvId => {
                          const srv = SENDA_SERVICES.find(s => s.id === srvId);
                          return (
                            <span key={srvId} className="bg-emerald-100 text-emerald-800 border border-emerald-200/40 rounded-lg px-2.5 py-0.5 text-[9px] font-bold">
                              {srv ? srv.title.replace(' a Domicilio', '') : srvId}
                            </span>
                          );
                        })
                      ) : (
                        <span className="bg-gray-100 text-rose-900 border border-gray-200 rounded-lg px-2.5 py-0.5 text-[9px] font-bold">
                          Estimulación Cognitiva (General)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-gray-200/60 pt-3 text-gray-500 font-light text-[11px] italic leading-normal">
                    "{currentProf.description || 'Terapeuta Senda con enfoque paliativo, asertivo y comprometido en la dignidad de la vida geriátrica.'}"
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Senda Administrative guidelines */}
          <div className="bg-[#FAF7F3] rounded-2xl p-4 border border-gray-250/65 text-xs text-primary leading-relaxed text-left space-y-2.5">
            <h4 className="font-bold flex items-center gap-1.5 uppercase text-[10px] tracking-wider text-[#1A3922]">
              <ShieldAlert className="w-3.5 h-3.5 text-secondary" />
              <span>Instrucciones de Auditoría</span>
            </h4>
            <ul className="list-disc pl-4 space-y-1 font-light text-gray-700">
              <li>Valide la cédula del adulto mayor antes de autorizar la visita.</li>
              <li>Consulte con el terapeuta si requiere transporte corporativo.</li>
              <li>Asegure el cargue de la Ficha de Autonomía antes de las 24 horas del servicio.</li>
            </ul>
          </div>
        </div>

        {/* Right Side: Agenda Central (8 cols on desktop) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Filters Ribbon */}
          <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              <input
                type="text"
                placeholder="Buscar por cuidador o paciente..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs min-h-[40px] border border-gray-200 rounded-xl pl-9 pr-3 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A3922]"
              />
            </div>

            <div className="flex gap-2 w-full md:w-auto overflow-x-auto justify-end">
              <button
                onClick={() => setSearchQuery('')}
                className="text-gray-500 hover:text-primary font-bold text-[10px] px-3 py-1 bg-gray-100 rounded-lg cursor-pointer"
              >
                Limpiar Filtros
              </button>
              <div className="text-[10px] text-gray-500 self-center font-bold font-mono">
                Mostrando: {filteredAppointments.length} de {totalAgendas} agenda(s)
              </div>
            </div>
          </div>

          {/* List of Scheduled Appointments */}
          {filteredAppointments.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-3xl border border-gray-150 shadow-xs space-y-3">
              <Calendar className="w-12 h-12 text-gray-350 mx-auto" />
              <h3 className="font-serif text-lg font-bold text-primary">No se encontraron visitas programadas</h3>
              <p className="text-gray-500 text-xs max-w-sm mx-auto font-light">
                No hay agendas registradas que cumplan con los criterios de búsqueda o profesional seleccionados.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((appt) => {
                const isSelected = selectedAppt?.id === appt.id;
                
                return (
                  <div
                    key={appt.id}
                    className={`bg-white rounded-2xl border transition-all text-left shadow-xs p-5 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      isSelected 
                        ? 'border-secondary ring-2 ring-secondary/45 bg-gray-50/20' 
                        : 'border-gray-150 hover:border-gray-200 hover:shadow-md'
                    }`}
                  >
                    {/* Visual left bar based on status */}
                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                      appt.status === 'confirmed' ? 'bg-green-600' :
                      appt.status === 'completed' ? 'bg-blue-600' : 'bg-amber-500'
                    }`} />

                    {/* Patient & service primary details */}
                    <div className="space-y-2.5 max-w-md w-full">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                          appt.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          appt.status === 'completed' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {appt.status === 'confirmed' ? '✓ Confirmado Senda' :
                           appt.status === 'completed' ? '◉ Completado' : '⏳ Pendiente Aprobación'}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          ID: #{appt.id.replace('appt_asistente_', '').replace('appt_adm_created_', '').substring(0, 6)}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-serif text-base font-bold text-primary">{appt.serviceTitle}</h4>
                        <p className="text-xs text-secondary-fixed text-gray-600 mt-0.5">
                          Adulto Mayor: <strong className="font-bold text-rose-950">{appt.beneficiaryName}</strong> ({appt.beneficiaryAge} años)
                        </p>
                        <p className="text-[11px] text-gray-500 font-light flex items-center gap-1.5 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-secondary shrink-0" />
                          <span className="truncate">{appt.bookerAddress}</span>
                        </p>
                      </div>
                    </div>

                    {/* Assignment details (Professional & Date indicators) */}
                    <div className="grid grid-cols-2 md:flex md:items-center gap-4 text-left">
                      
                      <div className="space-y-0.5">
                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Fecha de Visita</span>
                        <div className="flex items-center gap-1.5 text-xs text-[#1A3922] font-semibold">
                          <Calendar className="w-4 h-4 text-secondary" />
                          <span>{appt.date}</span>
                        </div>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Profesional Asignado</span>
                        <div className="flex items-center gap-1.5">
                          <img 
                            src={appt.professionalPhoto} 
                            alt={appt.professionalName} 
                            className="w-5 h-5 rounded-full object-cover shrink-0"
                          />
                          <span className="text-xs text-gray-700 truncate max-w-[100px]">{appt.professionalName}</span>
                        </div>
                      </div>

                    </div>

                    {/* Action Panel: Inspect User details click button */}
                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                      <button
                        onClick={() => setSelectedAppt(appt)}
                        className="px-3 py-2 bg-primary hover:bg-[#234d31] text-white font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspeccionar Datos</span>
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>

      {/* EXPANDED DRAWER/MODAL: Comprehensive Patient & Booker Data Audit Drawer */}
      <AnimatePresence>
        {selectedAppt && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#1A3922]/40 backdrop-blur-xs flex justify-end p-0 md:p-4"
          >
            {/* Dark background clicker anchor */}
            <div className="absolute inset-0" onClick={() => setSelectedAppt(null)} />

            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-white w-full max-w-2xl h-full md:h-[95vh] rounded-none md:rounded-3xl shadow-2xl relative z-10 flex flex-col overflow-hidden text-left"
            >
              
              {/* Drawer Top Header Banner */}
              <div className="p-5 bg-gradient-to-r from-[#1A3922] to-[#2B5436] text-white flex items-center justify-between">
                <div>
                  <span className="text-[9px] bg-secondary text-white uppercase font-serif font-extrabold px-3 py-0.5 rounded-full tracking-widest">
                    Expediente Gerontológico Senda
                  </span>
                  <h3 className="font-serif text-lg md:text-xl font-bold mt-1 text-white">Inspección de Visita Médica</h3>
                </div>
                <button
                  onClick={() => setSelectedAppt(null)}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Drawer Interactive Audit body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Visual state selector */}
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-150 space-y-3.5">
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Estado Administrativo de la Visita</span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'pending', label: '⏳ En Espera', bg: 'hover:bg-amber-100', activeBg: 'bg-amber-500 text-white' },
                      { id: 'confirmed', label: '✓ Confirmar Cita', bg: 'hover:bg-green-100', activeBg: 'bg-green-600 text-white' },
                      { id: 'completed', label: '◉ Completada', bg: 'hover:bg-blue-100', activeBg: 'bg-blue-600 text-white' }
                    ].map((st) => (
                      <button
                        key={st.id}
                        onClick={() => handleUpdateStatus(selectedAppt.id, st.id as any)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border border-gray-200 ${st.bg} ${
                          selectedAppt.status === st.id ? st.activeBg : 'bg-white text-gray-700'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grid layout for full data display: BOOKER & BENEFICIARY */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  {/* Solicitante / Booker (Basic Client Data) */}
                  <div className="space-y-3 bg-gray-50/50 p-4 rounded-2xl border border-gray-200">
                    <h4 className="font-serif text-xs font-extrabold uppercase text-primary border-b border-gray-200 pb-2 tracking-wider flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-secondary shrink-0" />
                      <span>Ficha del Solicitante / Cuidador</span>
                    </h4>

                    <div className="space-y-2.5 text-xs text-primary leading-normal">
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase tracking-wider">Nombre Completo</span>
                        <p className="font-bold text-sm text-primary">{selectedAppt.bookerName || 'No reporta'}</p>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase tracking-wider">Documento de Identidad (Cédula)</span>
                        <p className="font-bold font-mono">C.C. {selectedAppt.bookerId || '1017200789'}</p>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase tracking-wider">Teléfono de Enlace</span>
                        <p className="font-bold text-[#1A3922] flex items-center gap-1 mt-0.5">
                          <Phone className="w-3.5 h-3.5 text-secondary shrink-0" />
                          <span>{selectedAppt.bookerPhone || 'No reporta'}</span>
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase tracking-wider">Email registrado</span>
                        <p className="font-semibold text-gray-750 flex items-center gap-1 mt-0.5 truncate">
                          <Mail className="w-3.5 h-3.5 text-secondary shrink-0" />
                          <span>{selectedAppt.bookerEmail || 'No reporta'}</span>
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase tracking-wider">Dirección Suministrada (Servicio)</span>
                        <p className="font-bold text-[#1A3922] leading-tight mt-0.5">{selectedAppt.bookerAddress || 'No registrada'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Beneficiario / Adulto Mayor a Visitar (Medical/Terapéutico) */}
                  <div className="space-y-3 bg-rose-50/20 p-4 rounded-2xl border border-rose-100">
                    <h4 className="font-serif text-xs font-extrabold uppercase text-rose-950 border-b border-rose-100 pb-2 tracking-wider flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-rose-700 shrink-0 animate-pulse" />
                      <span>Paciente Beneficiario (Adulto Mayor)</span>
                    </h4>

                    <div className="space-y-2.5 text-xs text-primary leading-normal">
                      <div>
                        <span className="text-rose-900/60 block text-[9px] uppercase tracking-wider">Nombre del Adulto Mayor</span>
                        <p className="font-bold text-sm text-rose-950">{selectedAppt.beneficiaryName || 'Teresa Jaramillo'}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <span className="text-rose-900/60 block text-[9px] uppercase tracking-wider">Cédula Adulto</span>
                          <p className="font-bold font-mono text-xs">C.C. {selectedAppt.beneficiaryId || '21456001'}</p>
                        </div>
                        <div>
                          <span className="text-rose-900/60 block text-[9px] uppercase tracking-wider">Edad del Adulto</span>
                          <p className="font-bold text-rose-950 text-xs">{selectedAppt.beneficiaryAge || 79} años</p>
                        </div>
                      </div>

                      {/* Autonomías Clinicas */}
                      <div>
                        <span className="text-rose-900/60 block text-[9px] uppercase tracking-wider">Autonomía Física o Motriz</span>
                        <span className={`inline-block mt-1.5 px-3 py-1 rounded-full text-[10px] font-bold ${
                          selectedAppt.physicalIndependence === 'alta' ? 'bg-green-100 text-green-800' :
                          selectedAppt.physicalIndependence === 'moderada' ? 'bg-amber-100 text-amber-800' :
                          'bg-rose-100 text-rose-800'
                        }`}>
                          {selectedAppt.physicalIndependence === 'alta' ? 'Autónomo (Alta)' :
                           selectedAppt.physicalIndependence === 'moderada' ? 'Semidependiente (Peligro Caídas)' :
                           'Dependiente Severo (Asistido)'}
                        </span>
                      </div>

                      <div>
                        <span className="text-rose-900/60 block text-[9px] uppercase tracking-wider">Autonomía Cognitiva / Alerta</span>
                        <span className={`inline-block mt-1.5 px-3 py-1 rounded-full text-[10px] font-bold ${
                          selectedAppt.cognitiveIndependence === 'alta' ? 'bg-green-100 text-green-800' :
                          selectedAppt.cognitiveIndependence === 'moderada' ? 'bg-amber-100 text-amber-800' :
                          'bg-rose-100 text-rose-800'
                        }`}>
                          {selectedAppt.cognitiveIndependence === 'alta' ? 'Lúcido / Alerta total (Alta)' :
                           selectedAppt.cognitiveIndependence === 'moderada' ? 'Deterioro Cognitivo Leve/Moderado' :
                           'Deterioro Cognitivo Severo'}
                        </span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Service Details & Schedule Controls */}
                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200/80 space-y-4">
                  <h4 className="font-bold text-xs uppercase text-primary tracking-wider border-b border-gray-200 pb-2">
                    🛠️ Controles de Cronograma de la Visita
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    
                    {/* Date Editor */}
                    <div className="space-y-1.5">
                      <label className="font-bold text-gray-500 block">Cambiar Fecha Programada</label>
                      <input
                        type="date"
                        value={selectedAppt.date}
                        onChange={(e) => handleUpdateDate(selectedAppt.id, e.target.value)}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 focus:outline-none focus:ring-1 focus:ring-[#1A3922]"
                      />
                    </div>

                    {/* Re-assign Professional */}
                    <div className="space-y-1.5">
                      <label className="font-bold text-gray-500 block">Re-asignar Profesional</label>
                      <select
                        value={selectedAppt.professionalId}
                        onChange={(e) => handleChangeProfessional(selectedAppt.id, e.target.value)}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-2 focus:outline-none focus:ring-1 focus:ring-[#1A3922]"
                      >
                        {professionals.map(prof => (
                          <option key={prof.id} value={prof.id}>
                            {prof.name} ({prof.role.split(' ')[0]})
                          </option>
                        ))}
                      </select>
                    </div>

                  </div>

                  {/* Summary of Service Plan Cost */}
                  <div className="bg-[#FAF7F3] rounded-xl p-4 flex items-center justify-between border border-gray-200">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-gray-400 block font-bold">Servicio contratado</span>
                      <strong className="text-xs text-primary">{selectedAppt.serviceTitle}</strong>
                    </div>
                    <div className="space-y-0.5 text-right">
                      <span className="text-[10px] text-gray-400 block font-bold">Horas y Liquidación</span>
                      <strong className="text-sm font-mono text-emerald-800">{selectedAppt.durationHours} horas • ${selectedAppt.price.toLocaleString()} COP</strong>
                    </div>
                  </div>

                </div>

                {/* Care Preferences details */}
                <div className="bg-gray-50/50 rounded-2xl p-4 border border-gray-150 space-y-2.5 text-xs text-primary leading-relaxed">
                  <span className="font-bold text-[10px] uppercase tracking-wider text-gray-500">Preevaluación de Seguridad y Confort en Casa</span>
                  <ul className="space-y-1.5 font-light">
                    <li className="flex items-center gap-1.5">
                      <span className={`w-2' h-2 rounded-full ${selectedAppt.preferences?.hasPets ? 'bg-emerald-500':'bg-gray-300'} w-2 h-2`} />
                      <span>¿Mascotas en el domicilio?: <strong>{selectedAppt.preferences?.hasPets ? 'Sí, y se encuentran aseguradas en otra habitación para comodidad de la terapeuta' : 'No reporta'}</strong></span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className={`w-2' h-2 rounded-full ${selectedAppt.preferences?.medicationAssistance ? 'bg-emerald-500':'bg-gray-300'} w-2 h-2`} />
                      <span>¿Requiere plan de administración de medicinas geriátricas?: <strong>{selectedAppt.preferences?.medicationAssistance ? 'Sí, programado y registrado en agenda de enfermería' : 'No reporta'}</strong></span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className={`w-2' h-2 rounded-full ${selectedAppt.preferences?.ownTransport ? 'bg-emerald-500':'bg-gray-300'} w-2 h-2`} />
                      <span>¿El profesional asignado requiere transporte propio?: <strong>{selectedAppt.preferences?.ownTransport ? 'Sí, contratado' : 'No requerido, se desplaza en transporte Senda'}</strong></span>
                    </li>
                  </ul>
                </div>

              </div>

              {/* Drawer Footer controls */}
              <div className="p-4 bg-gray-50 border-t border-gray-150 flex gap-2 justify-end">
                <button
                  onClick={() => setSelectedAppt(null)}
                  className="px-5 py-2.5 bg-[#1a2c1f] hover:bg-[#2e4d35] text-white font-bold text-xs rounded-xl cursor-pointer active:scale-97 transition-all leading-normal"
                >
                  Concluir Auditoría
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL WINDOW: Create new Administrative Manual booking directly */}
      <AnimatePresence>
        {isAddingBooking && (
          <div className="fixed inset-0 z-50 bg-[#1A3922]/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="absolute inset-0" onClick={() => setIsAddingBooking(false)} />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-2xl relative z-10 flex flex-col max-h-[90vh]"
            >
              
              {/* Form Window Header */}
              <div className="p-5 bg-gradient-to-r from-primary to-[#2B5436] text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookmarkPlus className="w-5 h-5 text-secondary shrink-0" />
                  <h3 className="font-serif text-lg font-bold">Emitir Nueva Visita Geriátrica</h3>
                </div>
                <button
                  onClick={() => setIsAddingBooking(false)}
                  className="text-white hover:text-secondary font-bold text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Form Body */}
              <form onSubmit={handleCreateAdministrativeBooking} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs text-left">
                
                {/* 1. Service & Assignee Segment */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-2xl border border-gray-150">
                  <h4 className="font-bold font-serif text-xs text-[#1A3922] uppercase tracking-wider">1. Especificaciones de Servicio y Profesional</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Tipo de Servicio Cuidado</label>
                      <select
                        value={newBooking.serviceId}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, serviceId: e.target.value as ServiceType }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-2 text-xs"
                      >
                        {SENDA_SERVICES.map(srv => (
                          <option key={srv.id} value={srv.id}>{srv.title} (${srv.basePrice.toLocaleString()}/hr)</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-500 font-sans">Elegir Profesional del Cuidado</label>
                      <select
                        value={newBooking.professionalId}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, professionalId: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-2 text-xs"
                      >
                        {professionals.map(prof => (
                          <option key={prof.id} value={prof.id}>{prof.name} - {prof.role}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Fecha del Servicio</label>
                      <input
                        type="date"
                        value={newBooking.date}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, date: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Cantidad de horas deseadas</label>
                      <input
                        type="number"
                        min="3"
                        max="12"
                        value={newBooking.durationHours}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, durationHours: Number(e.target.value) }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. basic Booker Data Segment */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-2xl border border-gray-150">
                  <h4 className="font-bold font-serif text-xs text-[#1A3922] uppercase tracking-wider">2. Datos Básicos del Solicitante (Cuidador Enlace)</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Nombre Completo del Cuidador *</label>
                      <input
                        type="text"
                        placeholder="Ej. Juan de Dios"
                        value={newBooking.bookerName}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, bookerName: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Cédula del Cuidador</label>
                      <input
                        type="text"
                        placeholder="C.C. 1017..."
                        value={newBooking.bookerId}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, bookerId: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Teléfono Móvil</label>
                      <input
                        type="text"
                        placeholder="+57 301..."
                        value={newBooking.bookerPhone}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, bookerPhone: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Correo Electrónico</label>
                      <input
                        type="email"
                        placeholder="enlace@correo.com"
                        value={newBooking.bookerEmail}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, bookerEmail: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-bold text-gray-500">Dirección Completa de Prestación *</label>
                      <input
                        type="text"
                        placeholder="Calle, Carrera o Transversal, Barrio/Edificio"
                        value={newBooking.bookerAddress}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, bookerAddress: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Beneficiary adult mayor Segment */}
                <div className="space-y-3 p-4 bg-rose-50/20 rounded-2xl border border-rose-100">
                  <h4 className="font-bold font-serif text-xs text-rose-950 uppercase tracking-wider">3. Datos Clínicos del Beneficiario (Adulto Mayor)</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-rose-900/75">Nombre del Adulto Mayor *</label>
                      <input
                        type="text"
                        placeholder="Nombre completo del abuelo"
                        value={newBooking.beneficiaryName}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, beneficiaryName: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="font-bold text-rose-900/75">Cédula Adulto</label>
                        <input
                          type="text"
                          placeholder="C.C. 21..."
                          value={newBooking.beneficiaryId}
                          onChange={(e) => setNewBooking(prev => ({ ...prev, beneficiaryId: e.target.value }))}
                          className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-rose-900/75">Edad (Años)</label>
                        <input
                          type="number"
                          value={newBooking.beneficiaryAge}
                          onChange={(e) => setNewBooking(prev => ({ ...prev, beneficiaryAge: Number(e.target.value) }))}
                          className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-rose-900/75">Autonomía Física</label>
                      <select
                        value={newBooking.physicalIndependence}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, physicalIndependence: e.target.value as any }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-2 text-xs"
                      >
                        <option value="alta">Alta (Autónomo)</option>
                        <option value="moderada">Moderada (Semidependiente)</option>
                        <option value="severa">Severa (Asistido en cama)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-rose-900/75">Autonomía Cognitiva</label>
                      <select
                        value={newBooking.cognitiveIndependence}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, cognitiveIndependence: e.target.value as any }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-2 text-xs"
                      >
                        <option value="alta">Alta (Lúcido)</option>
                        <option value="moderada">Media (Deterioro leve)</option>
                        <option value="severa">Baja (Deterioro severo)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="p-4 bg-gray-50 border-t border-gray-150 flex gap-2 justify-end rounded-b-3xl">
                  <button
                    type="button"
                    onClick={() => setIsAddingBooking(false)}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-350 text-gray-700 font-bold rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-secondary hover:bg-tertiary text-white font-bold rounded-xl cursor-pointer"
                  >
                    Agendar Cita en Calendario
                  </button>
                </div>

              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL WINDOW: Create new Care Professional directly with all details */}
      <AnimatePresence>
        {isAddingProfessional && (
          <div className="fixed inset-0 z-50 bg-[#1A3922]/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="absolute inset-0" onClick={() => setIsAddingProfessional(false)} />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-2xl relative z-10 flex flex-col max-h-[90vh]"
            >
              
              {/* Form Window Header */}
              <div className="p-5 bg-gradient-to-r from-primary to-[#2B5436] text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-secondary shrink-0" />
                  <h3 className="font-serif text-lg font-bold">Registrar Nuevo Profesional de Cuidado</h3>
                </div>
                <button
                  onClick={() => setIsAddingProfessional(false)}
                  className="text-white hover:text-secondary font-bold text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Form Body */}
              <form onSubmit={handleCreateProfessional} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs text-left font-sans">
                
                {/* 1. Datos Personales Obligatorios */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-2xl border border-gray-150">
                  <h4 className="font-bold font-serif text-xs text-[#1A3922] uppercase tracking-wider">1. Información Personal e Identificación</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Nombre Completo *</label>
                      <input
                        type="text"
                        placeholder="Ej. Ana Patricia Gómez"
                        value={newProf.name}
                        onChange={(e) => setNewProf(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#1A3922]"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Documento de Identidad (Cédula) *</label>
                      <input
                        type="text"
                        placeholder="Ej. C.C. 1045920140"
                        value={newProf.cedula}
                        onChange={(e) => setNewProf(prev => ({ ...prev, cedula: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#1A3922]"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Número de Teléfono / Celular *</label>
                      <input
                        type="text"
                        placeholder="Ej. +57 321 445 9291"
                        value={newProf.phone}
                        onChange={(e) => setNewProf(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#1A3922]"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Correo Electrónico *</label>
                      <input
                        type="email"
                        placeholder="Ej. ana.gomez@senda.co"
                        value={newProf.email}
                        onChange={(e) => setNewProf(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#1A3922]"
                        required
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-bold text-gray-500">Dirección Residencial *</label>
                      <input
                        type="text"
                        placeholder="Ej. Calle 10 Sur #34-12, El Poblado, Medellín"
                        value={newProf.address}
                        onChange={(e) => setNewProf(prev => ({ ...prev, address: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#1A3922]"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Credentials & Role Segment */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-2xl border border-gray-150">
                  <h4 className="font-bold font-serif text-xs text-[#1A3922] uppercase tracking-wider">2. Perfil Profesional y Especialidades</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Rol Clínico Principal</label>
                      <select
                        value={newProf.role}
                        onChange={(e) => setNewProf(prev => ({ ...prev, role: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#1A3922]"
                      >
                        <option value="Auxiliar de Enfermería">Auxiliar de Enfermería</option>
                        <option value="Enfermera Profesional">Enfermera Profesional</option>
                        <option value="Terapeuta Ocupacional">Terapeuta Ocupacional</option>
                        <option value="Fisioterapeuta Recreativo">Fisioterapeuta Recreativo</option>
                        <option value="Psicólogo Clínico Geriátrico">Psicólogo Clínico Geriátrico</option>
                        <option value="Acompañante de Citas Médicas">Acompañante de Citas Médicas</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-500">Especialidad Destacada</label>
                      <input
                        type="text"
                        placeholder="Ej. Estimulación cognitiva, Rehabilitación física"
                        value={newProf.specialty}
                        onChange={(e) => setNewProf(prev => ({ ...prev, specialty: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#1A3922]"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-bold text-gray-500 font-sans">Enlace de Foto de Perfil (Opcional)</label>
                      <input
                        type="text"
                        placeholder="Ej. https://images.unsplash.com/..."
                        value={newProf.photoURL}
                        onChange={(e) => setNewProf(prev => ({ ...prev, photoURL: e.target.value }))}
                        className="w-full min-h-[40px] border border-gray-250 bg-white rounded-xl px-3 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-[#1A3922]"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-bold text-gray-500">Biografía / Descripción del Cuidador</label>
                      <textarea
                        rows={2}
                        placeholder="Pequeña descripción sobre su experiencia, carisma o trayectoria con adultos mayores..."
                        value={newProf.description}
                        onChange={(e) => setNewProf(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full border border-gray-255 bg-white rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#1A3922]"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Associated Services Segment */}
                <div className="space-y-3 p-4 bg-emerald-50/20 rounded-2xl border border-emerald-600/10">
                  <h4 className="font-bold font-serif text-xs text-[#1A3922] uppercase tracking-wider">3. Asociación Directa con Servicios Senda</h4>
                  <p className="text-[11px] text-gray-500 -mt-1 leading-normal">
                    Seleccione uno o varios tipos de servicios con los cuales este profesional estará capacitado y habilitado para prestar servicio:
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {SENDA_SERVICES.map(srv => {
                      const checked = newProf.associatedServices.includes(srv.id);
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => {
                            if (checked) {
                              setNewProf(prev => ({ ...prev, associatedServices: prev.associatedServices.filter(id => id !== srv.id) }));
                            } else {
                              setNewProf(prev => ({ ...prev, associatedServices: [...prev.associatedServices, srv.id] }));
                            }
                          }}
                          className={`flex items-center gap-2.5 p-3 rounded-xl border text-left cursor-pointer transition-all ${
                            checked 
                              ? 'bg-emerald-100/40 border-emerald-600/30 text-emerald-900 font-bold' 
                              : 'bg-white border-gray-150 text-gray-650 hover:border-gray-250'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                            checked ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-gray-300'
                          }`}>
                            {checked && <span className="text-[9px]">✓</span>}
                          </div>
                          <div>
                            <span className="block text-xs font-semibold">{srv.title}</span>
                            <span className="block text-[10px] text-gray-400 font-normal">{srv.category}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="p-4 bg-gray-50 border-t border-gray-150 flex gap-2 justify-end rounded-b-3xl">
                  <button
                    type="button"
                    onClick={() => setIsAddingProfessional(false)}
                    className="px-4 py-2 bg-gray-250 hover:bg-gray-350 text-gray-700 font-bold rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#1A3922] hover:bg-[#234d31] text-white font-bold rounded-xl cursor-pointer shadow-sm"
                  >
                    Guardar Profesional
                  </button>
                </div>

              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
