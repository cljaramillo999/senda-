/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  HeartHandshake, 
  Home, 
  BookOpen, 
  CalendarDays, 
  UserRound, 
  LogOut, 
  Menu, 
  X, 
  Plus, 
  Bell,
  Heart,
  Smile,
  CircleCheck,
  MessageCircle,
  Mail,
  Inbox,
  ChevronRight,
  ExternalLink,
  MessageSquare,
  SlidersHorizontal,
  ClipboardCheck
} from 'lucide-react';

// Static assets & utils
import { 
  subscribeToAuthState, 
  signOutUser, 
  saveUserProfile, 
  saveAppointment, 
  subscribeToAppointments, 
  isDemoMode 
} from './firebase';
import { UserProfile, SendaAppointment, HealthRecord, ServiceType } from './types';
import { INITIAL_HEALTH_RECORDS, DEFAULT_CARE_CIRCLE } from './data';

// Subcomponents
import LoginScreen from './components/LoginScreen';
import DashboardTab from './components/DashboardTab';
import ServicesTab from './components/ServicesTab';
import AgendaTab from './components/AgendaTab';
import ProfileTab from './components/ProfileTab';
import AsistenteTab from './components/AsistenteTab';
import AdminTab from './components/AdminTab';
import DiagnosticTab from './components/DiagnosticTab';

export default function App() {
  // 1. Authentication State
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // 2. Active View State
  const [activeTab, setActiveTab] = useState<'inicio' | 'servicios' | 'agenda' | 'perfil' | 'asistente' | 'admin_central' | 'diagnostico' | 'login'>('inicio');
  const [preSelectedServiceId, setPreSelectedServiceId] = useState<ServiceType | null>(null);

  // Auto-redirect administrative profile to control center
  useEffect(() => {
    if (user?.role === 'admin') {
      setActiveTab('admin_central');
    } else if (user && user.role !== 'admin' && activeTab === 'admin_central') {
      setActiveTab('inicio');
    }
  }, [user?.role]);

  // 3. Core Reactive Data States
  const [appointments, setAppointments] = useState<SendaAppointment[]>([]);
  const [healthRecord, setHealthRecord] = useState<HealthRecord>(INITIAL_HEALTH_RECORDS);
  const [careCircle, setCareCircle] = useState(DEFAULT_CARE_CIRCLE);

  // 3b. Interactive Sandbox Mailbox & Email Dispatch states
  const [emails, setEmails] = useState<any[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<any | null>(null);
  const [isMailboxOpen, setIsMailboxOpen] = useState(false);
  const [notificationToast, setNotificationToast] = useState<any | null>(null);

  const generateSimulatedEmail = (appt: SendaAppointment) => {
    const bookerName = appt.bookerName || user?.name || 'Cliente Senda';
    const recipientEmail = appt.bookerEmail || user?.email || 'contacto@senda.co';
    const dateFormatted = appt.date;
    const pricePerHour = appt.serviceId === 'estimulacion_cognitiva' ? 40000 : 32000;
    
    return {
      id: appt.id,
      recipient: recipientEmail,
      subject: `📬 CONFIRMACIÓN SENDA: Servicio de ${appt.serviceTitle} Agendado (#${appt.id.replace('appt_', '').substring(0, 6)})`,
      sentAt: new Date(appt.createdAt || Date.now()).toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      serviceTitle: appt.serviceTitle,
      bookerName,
      appt,
      plainText: `Hola ${bookerName},\n\nNos alegra confirmarte que tu servicio de Senda S.A.S. ha sido agendado con éxito. Aquí tienes el desglose y ficha de visita:\n\n=== DATOS DEL SERVICIO ===\n- Tipo de servicio: ${appt.serviceTitle}\n- Profesional del cuidado: ${appt.professionalName}\n- Fecha de visita: ${dateFormatted}\n- Cantidad de horas: ${appt.durationHours} horas programadas\n- Costo por hora: $${pricePerHour.toLocaleString()} COP\n- VALOR TOTAL ESTIMADO: $${appt.price.toLocaleString()} COP (Sujeto a confirmación según horas reservadas)\n\n=== DATOS DEL SOLICITANTE ===\n- Solicitante de agenda: ${bookerName}\n- Cédula del solicitante: ${appt.bookerId || '1017200789'}\n- Teléfono móvil: ${appt.bookerPhone || '3002295920'}\n- Dirección de prestación: ${appt.bookerAddress || 'Calle 100 #15-30'}\n- Correo de contacto: ${recipientEmail}\n\n=== DATOS DEL BENEFICIARIO (Adulto Mayor) ===\n- Nombre completo: ${appt.beneficiaryName || 'Teresa Jaramillo'}\n- Cédula del beneficiario: ${appt.beneficiaryId || '21456001'}\n- Edad: ${appt.beneficiaryAge || 79} años\n- Evaluación de Independencia Física: ${appt.physicalIndependence === 'alta' ? 'Alta (Autónomo)' : appt.physicalIndependence === 'moderada' ? 'Media (Semidependiente)' : 'Baja (Asistido)'}\n- Evaluación de Independencia Cognitiva: ${appt.cognitiveIndependence === 'alta' ? 'Alta (Lúcido)' : appt.cognitiveIndependence === 'moderada' ? 'Media (Deterioro leve)' : 'Baja (Deterioro severo)'}\n\n=== PREEVALUACIÓN DE VISITA ===\n- ¿Mascotas en casa refugiadas/preparadas?: ${appt.preferences?.hasPets ? 'Sí, preparadas' : 'No reporta mascotas'}\n- ¿Profesional requiere transporte propio?: ${appt.preferences?.ownTransport ? 'Sí, requerido' : 'No requerido'}\n- ¿Requiere asistencia con la toma de medicamentos?: ${appt.preferences?.medicationAssistance ? 'Sí, programado en agenda' : 'No requerido'}\n\nGracias por elegir Senda.\nAnte cualquier inquietud adicional de su servicio, recuerde que puede contactarnos con asistencia WhatsApp inmediata.`
    };
  };

  // Responsive mobile menu state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Subscribe to Authentication state adaptively on boot
  useEffect(() => {
    const unsubscribe = subscribeToAuthState((profile) => {
      if (profile) {
        setUser(prev => ({
          ...prev,
          ...profile,
          // Retain saved step fields if already set in local registration
          isRegistered: prev?.isRegistered ?? profile.isRegistered ?? false,
          idNumber: prev?.idNumber ?? profile.idNumber ?? '1023456789',
          address: prev?.address ?? profile.address ?? 'Calle 100 #15-30, Barrio El Prado',
          phone: prev?.phone ?? profile.phone ?? '+57 320 1234567',
          birthDate: prev?.birthDate ?? profile.birthDate ?? '1948-08-15',
          beneficiaryName: prev?.beneficiaryName ?? profile.beneficiaryName ?? 'Teresa',
          relationship: prev?.relationship ?? profile.relationship ?? 'Madre',
        }));
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Pre-populate one confirmed initial visit to keep Dashboard Bento populated and operational
  useEffect(() => {
    if (user && appointments.length === 0) {
      const initialAppt: SendaAppointment = {
        id: 'initial_appt_123',
        userId: user.uid,
        serviceId: 'estimulacion_cognitiva',
        serviceTitle: 'Estimulación Cognitiva Especializada',
        date: '2026-05-14',
        durationHours: 4,
        price: 160000,
        professionalId: 'prof_1',
        professionalName: 'Ana Patricia Payares',
        professionalPhoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=256&auto=format&fit=crop',
        preferences: {
          hasPets: true,
          ownTransport: false,
          medicationAssistance: true
        },
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        
        bookerName: user.name || 'Carlos Jaramillo',
        bookerId: user.idNumber || '1017200789',
        bookerPhone: user.phone || '3002295920',
        bookerAddress: user.address || 'Calle 100 #15-30, Barrio El Prado',
        bookerEmail: user.email || 'cljaramillo999@gmail.com',
        beneficiaryName: user.beneficiaryName || 'Teresa Jaramillo',
        beneficiaryId: '21456001',
        beneficiaryAge: 79,
        physicalIndependence: 'moderada',
        cognitiveIndependence: 'alta'
      };

      setAppointments([initialAppt]);

      // Generate pre-loaded email
      const initialEmail = {
        id: initialAppt.id,
        recipient: initialAppt.bookerEmail || user.email || 'cljaramillo999@gmail.com',
        subject: `📬 CONFIRMACIÓN SENDA: Servicio de Estimulación Cognitiva Agendado (#123)`,
        sentAt: new Date(initialAppt.createdAt).toLocaleDateString('es-CO', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        serviceTitle: initialAppt.serviceTitle,
        bookerName: initialAppt.bookerName,
        appt: initialAppt,
        plainText: `Hola ${initialAppt.bookerName},\n\nNos alegra confirmarte que tu servicio de Senda S.A.S. ha sido agendado con éxito. Aquí tienes el desglose y ficha de visita:\n\n=== DATOS DEL SERVICIO ===\n- Tipo de servicio: Estimulación Cognitiva Especializada\n- Profesional del cuidado: Ana Patricia Payares\n- Fecha de visita: 2026-05-14\n- Cantidad de horas: 4 horas programadas\n- Costo por hora: $40.000 COP\n- VALOR TOTAL ESTIMADO: $160.000 COP\n\n=== DATOS DEL SOLICITANTE ===\n- Solicitante de agenda: ${initialAppt.bookerName}\n- Cédula del solicitante: ${initialAppt.bookerId}\n- Teléfono móvil: ${initialAppt.bookerPhone}\n- Dirección de prestación: ${initialAppt.bookerAddress}\n- Correo de contacto: ${initialAppt.bookerEmail}\n\n=== DATOS DEL BENEFICIARIO (Adulto Mayor) ===\n- Nombre completo: ${initialAppt.beneficiaryName}\n- Cédula del beneficiario: 21456001\n- Edad: 79 años\n- Evaluación de Independencia Física: Media (Semidependiente)\n- Evaluación de Independencia Cognitiva: Alta (Lúcido)\n\nGracias por elegir Senda.`
      };
      setEmails([initialEmail]);
    }
  }, [user]);

  // Log-out handler
  const handleLogOut = async () => {
    try {
      await signOutUser();
      setUser(null);
      setActiveTab('inicio');
    } catch (err) {
      console.error('Logout error', err);
    }
  };

  // Real-time Firestore or high-fidelity local storage appointments observer
  useEffect(() => {
    if (user && user.uid && !isDemoMode) {
      const unsubscribe = subscribeToAppointments(user.uid, (fetchedAppts) => {
        setAppointments(fetchedAppts);
      });
      return () => unsubscribe();
    }
  }, [user?.uid]);

  // Profile fields saving handler
  const handleUpdateProfile = async (updated: UserProfile) => {
    setUser(updated);
    // Also save simple backup in localStorage for seamless reload simulation
    localStorage.setItem('senda_user', JSON.stringify(updated));
    if (!isDemoMode) {
      try {
        await saveUserProfile(updated);
      } catch (err) {
        console.error('Error saving profile to Firestore', err);
      }
    }
  };

  // Care circles contact adding list handler
  const handleAddCareCircleContact = (contact: { name: string; role: string; photoURL: string }) => {
    const newId = `circle_${Date.now()}`;
    setCareCircle(prev => [
      ...prev,
      { id: newId, ...contact }
    ]);
  };

  // Add booking appointments catalog handler
  const handleAddAppointment = async (appt: SendaAppointment) => {
    if (isDemoMode) {
      setAppointments(prev => [appt, ...prev]);
    } else {
      try {
        await saveAppointment(appt);
      } catch (err) {
        console.error('Error saving appointment to Firestore', err);
      }
    }

    // Generate a beautiful simulated HTML email notification!
    const newEmail = generateSimulatedEmail(appt);
    setEmails(prev => [newEmail, ...prev]);
    setNotificationToast(newEmail);
  };

  // Book service handler coming from Catalogue click redirection
  const handleSelectServiceAndBook = (serviceId: ServiceType) => {
    if (!user) {
      setPreSelectedServiceId(serviceId);
      setActiveTab('login');
      setIsMobileMenuOpen(false);
      return;
    }
    setPreSelectedServiceId(serviceId);
    setActiveTab('agenda');
    setIsMobileMenuOpen(false);
  };

  // Custom navigation wrapper that purges mobile drawers
  const navigateToTab = (tabName: 'inicio' | 'servicios' | 'agenda' | 'perfil' | 'asistente' | 'admin_central' | 'diagnostico' | 'login') => {
    setActiveTab(tabName);
    setIsMobileMenuOpen(false);
  };

  // Loading page block
  if (authLoading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#FDF5E6] text-primary">
        <HeartHandshake className="w-16 h-16 animate-bounce text-secondary" />
        <h2 className="font-serif text-2xl font-bold mt-4">Abriendo Senda...</h2>
        <p className="text-gray-500 text-sm mt-1">Conectando con su plan de bienestar con propósito.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDF5E6] text-[#1a2c1f] flex flex-col md:flex-row antialiased select-none font-sans">
      
      {/* 3. DESKTOP ACCESSIBLE SIDEBAR PANEL (Spans left-side of viewport, hidden on mobile) */}
      <aside className="hidden md:flex flex-col w-72 bg-primary h-screen fixed left-0 top-0 border-r border-white/10 p-6 justify-between shrink-0 z-40 shadow-xl text-white">
        
        <div className="space-y-8">
          
          {/* Logo Brand Header */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-secondary text-white flex items-center justify-center font-bold text-xl italic shadow-md">
              <HeartHandshake className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-white leading-none tracking-tight">Senda</h1>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#ffdbca] block mt-1">
                Compañía inteligente
              </span>
            </div>
          </div>

          {/* Navigation Links (Accessible sized targets: at least 48px heights) */}
          <nav className="flex flex-col gap-2">
            {(!user
              ? [
                  { id: 'inicio', label: 'Inicio (Misión)', icon: <Home className="w-5 h-5 shrink-0" /> },
                  { id: 'servicios', label: 'Ver Portafolio', icon: <BookOpen className="w-5 h-5 shrink-0" /> },
                  { id: 'login', label: 'Acceso Familiar', icon: <UserRound className="w-5 h-5 shrink-0" /> }
                ]
              : user.role === 'admin'
              ? [
                  { id: 'admin_central', label: 'Centro de Control', icon: <SlidersHorizontal className="w-5 h-5 shrink-0" /> },
                  { id: 'diagnostico', label: 'Valoración MMSE', icon: <ClipboardCheck className="w-5 h-5 shrink-0" /> },
                  { id: 'asistente', label: 'Asistente Senda', icon: <MessageSquare className="w-5 h-5 shrink-0" /> },
                  { id: 'perfil', label: 'Ficha Directiva', icon: <UserRound className="w-5 h-5 shrink-0" /> }
                ]
              : [
                  { id: 'inicio', label: 'Inicio (Misión)', icon: <Home className="w-5 h-5 shrink-0" /> },
                  { id: 'diagnostico', label: 'Deterioro / MMSE', icon: <ClipboardCheck className="w-5 h-5 shrink-0" /> },
                  { id: 'servicios', label: 'Servicios', icon: <BookOpen className="w-5 h-5 shrink-0" /> },
                  { id: 'agenda', label: 'Mi Agenda', icon: <CalendarDays className="w-5 h-5 shrink-0" /> },
                  { id: 'asistente', label: 'Asistente Senda', icon: <MessageSquare className="w-5 h-5 shrink-0" /> },
                  { id: 'perfil', label: 'Mi Perfil', icon: <UserRound className="w-5 h-5 shrink-0" /> }
                ]
            ).map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => navigateToTab(tab.id as any)}
                  className={`w-full min-h-[48px] rounded-2xl flex items-center px-4 py-3 text-left font-bold text-base transition-all cursor-pointer ${
                    isSelected 
                      ? 'bg-white/10 text-white shadow-md scale-102 font-black translate-x-1 border-l-4 border-secondary' 
                      : 'text-white/70 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="mr-3 shrink-0">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Dynamic Shortcut Trigger button inside column */}
        <div className="space-y-4 pt-4 border-t border-white/10">
          {!user ? (
            <button
              onClick={() => navigateToTab('login')}
              className="w-full min-h-[48px] bg-secondary hover:bg-tertiary text-white font-bold rounded-full py-3.5 px-4 shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all text-sm cursor-pointer"
            >
              <span>🔑 Iniciar Sesión Familiar</span>
            </button>
          ) : user.role === 'admin' ? (
            <div className="bg-[#1A3120] text-[#86ce96] text-[10px] font-mono border border-emerald-950 p-3.5 rounded-2xl text-center font-bold tracking-wider select-none leading-relaxed">
              🛠️ SESIÓN DE CONTROL SENDA COLOMBIA
            </div>
          ) : (
            <button
              onClick={() => navigateToTab('agenda')}
              className="w-full min-h-[48px] bg-secondary hover:bg-tertiary text-white font-bold rounded-full py-3.5 px-4 shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all text-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Agendar Nueva Visita</span>
            </button>
          )}

          {/* Senda User profile HUD (Sidebar bottom) */}
          {user ? (
            <div className="bg-[#234d31] p-4 rounded-3xl border border-white/10 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3 overflow-hidden">
                <img 
                  src={user.photoURL} 
                  alt={user.name} 
                  className="w-11 h-11 rounded-full object-cover shrink-0 border-2 border-secondary shadow-sm" 
                />
                <div className="text-left overflow-hidden min-w-0">
                  <h4 className="font-bold text-white text-sm truncate leading-tight">{user.name}</h4>
                  <p className="text-white/60 text-xs truncate leading-normal">{user.email}</p>
                </div>
              </div>
              
              <button 
                onClick={handleLogOut}
                className="text-white/70 hover:text-secondary p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                title="Cerrar sesión segura"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="bg-[#234d31]/50 p-4 rounded-3xl border border-dashed border-white/15 text-center text-white/50 text-xs py-4">
              <span>Invitado Senda Colombia</span>
            </div>
          )}
        </div>

      </aside>

      {/* 4. MOBILE ACCESSIBLE HEADERS & RESPONSIVE LAYOUT */}
      <header className="md:hidden w-full h-18 bg-primary border-b border-white/10 flex items-center justify-between px-5 sticky top-0 z-50 shadow-sm text-white">
        <div className="flex items-center gap-2" onClick={() => navigateToTab('inicio')}>
          <HeartHandshake className="w-6 h-6 text-secondary" />
          <span className="font-serif font-bold text-xl text-white">Senda</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Email button count */}
          {user && (
            <button
              onClick={() => {
                setIsMailboxOpen(true);
                if (emails.length > 0 && !selectedEmail) {
                  setSelectedEmail(emails[0]);
                }
              }}
              className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white relative cursor-pointer"
              title="Senda Mailbox"
            >
              <Mail className="w-4 h-4" />
              {emails.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-secondary rounded-full text-[8px] text-white font-extrabold flex items-center justify-center border border-primary">
                  {emails.length}
                </span>
              )}
            </button>
          )}

          {/* User tiny frame */}
          {user ? (
            <img 
              src={user.photoURL} 
              alt="" 
              onClick={() => navigateToTab('perfil')}
              className="w-9 h-9 rounded-full object-cover border-2 border-secondary cursor-pointer" 
            />
          ) : (
            <button
              onClick={() => navigateToTab('login')}
              className="bg-secondary text-white font-bold text-xs py-1.5 px-3 rounded-full hover:bg-tertiary transition-all cursor-pointer"
            >
              Accesar
            </button>
          )}
          {/* Mobile hamburger menu */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-white hover:text-secondary p-1 rounded transition-colors cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile expandable drawer links */}
      {isMobileMenuOpen && (
        <div className="md:hidden id-mobile-dropdown fixed top-18 inset-x-0 bg-[#F5F2ED] border-b border-[#1A3922]/10 shadow-xl z-40 p-5 flex flex-col gap-3 animate-fade-in text-left">
          {(!user
            ? [
                { id: 'inicio', label: 'Inicio (Misión)', icon: <Home className="w-5 h-5" /> },
                { id: 'servicios', label: 'Ver Portafolio', icon: <BookOpen className="w-5 h-5" /> },
                { id: 'login', label: 'Acceso Familiar', icon: <UserRound className="w-5 h-5" /> }
              ]
            : user.role === 'admin'
            ? [
                { id: 'admin_central', label: 'Centro de Control', icon: <SlidersHorizontal className="w-5 h-5" /> },
                { id: 'diagnostico', label: 'Valoración MMSE', icon: <ClipboardCheck className="w-5 h-5" /> },
                { id: 'asistente', label: 'Asistente Senda', icon: <MessageSquare className="w-5 h-5" /> },
                { id: 'perfil', label: 'Ficha Directiva', icon: <UserRound className="w-5 h-5" /> }
              ]
            : [
                { id: 'inicio', label: 'Inicio (Misión & Bento)', icon: <Home className="w-5 h-5" /> },
                { id: 'diagnostico', label: 'Deterioro / MMSE', icon: <ClipboardCheck className="w-5 h-5" /> },
                { id: 'servicios', label: 'Catálogo de Servicios', icon: <BookOpen className="w-5 h-5" /> },
                { id: 'agenda', label: 'Agendar Visita', icon: <CalendarDays className="w-5 h-5" /> },
                { id: 'asistente', label: 'Asistente Senda', icon: <MessageSquare className="w-5 h-5" /> },
                { id: 'perfil', label: 'Ficha / Mi Perfil', icon: <UserRound className="w-5 h-5" /> }
              ]
          ).map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => navigateToTab(tab.id as any)}
                className={`min-h-[48px] rounded-xl flex items-center px-4 py-2 font-bold text-sm ${
                  isSelected ? 'bg-primary text-white' : 'text-primary hover:bg-[#1A3922]/5'
                }`}
              >
                <span className="mr-3">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
          
          <div className="pt-3 border-t border-[#1A3922]/10 flex items-center justify-between text-xs text-[#1A3922]/70">
            <span>Usuario: {user ? user.name : 'Invitado Senda'}</span>
            {user && (
              <button 
                onClick={handleLogOut} 
                className="text-secondary hover:underline flex items-center gap-1 font-bold"
              >
                <LogOut className="w-4 h-4" /> Cerrar sesión
              </button>
            )}
          </div>
        </div>
      )}

      {/* 5. PRIMARY CONTENT WORKSPACE CANVAS */}
      <main className="flex-1 md:ml-72 bg-[#FDF5E6] p-5 sm:p-8 md:p-10 w-full overflow-x-hidden min-h-[calc(100vh-4.5rem)] md:min-h-screen">
        
        {/* Header toolbar with greeting for Seniors */}
        <div className="mb-8 hidden md:flex items-center justify-between bg-white/20 backdrop-blur-md py-4 px-6 rounded-3xl border border-gray-200/40 shadow-xs">
          <div className="text-left">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Plan de Compañía Inteligente</span>
            <h2 className="font-serif text-2xl font-bold text-primary leading-tight mt-0.5">
              {user 
                ? `¡Hola, ${user.name ? user.name.split(' ')[0] : 'Usuario'}! Qué alegría tenerle aquí.`
                : '¡Le damos la bienvenida a Senda!'
              }
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-xs text-secondary-fixed text-secondary font-bold block bg-[#ffdbca]/40 px-3 py-1 rounded-full border border-[#ffdbca]">
                Atención Activa Colombia
              </span>
            </div>
            
            {/* INBOX SIMULATOR BUTTON */}
            {user && (
              <button 
                onClick={() => {
                  setIsMailboxOpen(true);
                  if (emails.length > 0 && !selectedEmail) {
                    setSelectedEmail(emails[0]);
                  }
                }}
                className="w-12 h-12 rounded-full bg-white hover:bg-gray-50 border border-gray-200 flex items-center justify-center text-primary hover:text-secondary shadow-sm transition-all relative cursor-pointer"
                title="Bandeja de Entrada (Correos)"
              >
                <Mail className="w-5 h-5" />
                {emails.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-secondary rounded-full text-[10px] text-white font-bold flex items-center justify-center border-2 border-white animate-pulse">
                    {emails.length}
                  </span>
                )}
              </button>
            )}

            {user && (
              <button className="w-12 h-12 rounded-full bg-white hover:bg-gray-50 border border-gray-200 flex items-center justify-center text-primary hover:text-secondary shadow-sm transition-all relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-secondary rounded-full" />
              </button>
            )}
          </div>
        </div>

        {/* Tab Router Switch */}
        <div className="pb-12">
          {activeTab === 'inicio' && (
            <DashboardTab 
              user={user}
              appointments={appointments}
              healthRecord={healthRecord}
              setHealthRecord={setHealthRecord}
              careCircle={careCircle}
              onAddContact={handleAddCareCircleContact}
              onNavigateToTab={navigateToTab}
              isGuest={!user}
              onOpenLogin={() => navigateToTab('login')}
            />
          )}

          {activeTab === 'servicios' && (
            <ServicesTab 
              onSelectServiceAndBook={handleSelectServiceAndBook}
            />
          )}

          {activeTab === 'login' && (
            <div className="max-w-xl mx-auto bg-white rounded-3xl overflow-hidden border border-gray-150 shadow-lg p-1">
              <LoginScreen onLoginSuccess={(u) => {
                setUser(u);
                if (preSelectedServiceId) {
                  setActiveTab('agenda');
                } else {
                  setActiveTab('inicio');
                }
              }} />
            </div>
          )}

          {activeTab === 'agenda' && user && (
            <AgendaTab 
              userId={user.uid}
              user={user}
              appointments={appointments}
              onAddAppointment={handleAddAppointment}
              preSelectedServiceId={preSelectedServiceId}
              setPreSelectedServiceId={setPreSelectedServiceId}
            />
          )}

          {activeTab === 'perfil' && user && (
            <ProfileTab 
              user={user}
              onUpdateProfile={handleUpdateProfile}
            />
          )}

          {activeTab === 'asistente' && user && (
            <AsistenteTab 
              userId={user.uid}
              user={user}
              onAddAppointment={handleAddAppointment}
              onNavigateToTab={navigateToTab as any}
              onOpenMailbox={() => setIsMailboxOpen(true)}
            />
          )}

          {activeTab === 'admin_central' && user && (
            <AdminTab 
              user={user}
              appointments={appointments}
              onAddAppointment={handleAddAppointment}
              onUpdateAppointmentsList={(updatedList) => setAppointments(updatedList)}
              onOpenMailbox={() => setIsMailboxOpen(true)}
            />
          )}

          {activeTab === 'diagnostico' && user && (
            <DiagnosticTab 
              user={user}
            />
          )}
        </div>

      </main>

      {/* 6. FLOATING WHATSAPP ASSISTANCE WIDGET */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center group">
        <a 
          href="https://wa.me/573002295920?text=Hola%20Senda%2C%20necesito%20ayuda%20con%20los%20servicios%20de%20acompa%C3%B1amiento."
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 bg-[#25D366] text-white font-bold py-3.5 px-5 rounded-full shadow-2xl hover:bg-[#20ba5a] hover:scale-105 active:scale-95 transition-all outline-none border border-white/20 focus:ring-4 focus:ring-green-400/50"
          id="senda-whatsapp-button"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
          </span>
          <MessageCircle className="w-5 h-5 fill-white text-[#25D366]" />
          <span className="text-sm tracking-wide hidden sm:inline">¿Necesita más ayuda? Chatee con nosotros</span>
          <span className="text-sm tracking-wide sm:hidden">Asistencia</span>
        </a>
      </div>

      {/* 7. FLOATING MAIL TOAST NOTIFICATION */}
      {notificationToast && (
        <div className="fixed bottom-24 right-6 z-[60] max-w-sm w-full bg-primary text-white p-5 rounded-2xl shadow-2xl border border-secondary flex flex-col gap-3 animate-fade-in font-sans">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-secondary shrink-0">
              <Mail className="w-5 h-5 text-secondary animate-pulse" />
            </div>
            <div className="flex-1 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[9px] uppercase font-bold text-secondary tracking-widest">Senda Mail Alert</span>
                <button 
                  onClick={() => setNotificationToast(null)}
                  className="text-white/50 hover:text-white text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <p className="font-bold text-xs mt-1 text-white line-clamp-1">¡Nuevo correo recibido!</p>
              <p className="text-[11px] text-white/75 mt-0.5 font-light line-clamp-2 leading-snug">
                Hemos enviado la confirmación detallada con el Test de Independencia a <strong className="font-semibold text-white">{notificationToast.recipient}</strong>.
              </p>
            </div>
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <button
              onClick={() => setNotificationToast(null)}
              className="px-3 py-1.5 text-white/70 hover:text-white text-xs font-semibold rounded-lg hover:bg-white/5 cursor-pointer"
            >
              Cerrar
            </button>
            <button
              onClick={() => {
                setSelectedEmail(notificationToast);
                setIsMailboxOpen(true);
                setNotificationToast(null);
              }}
              className="px-3 bg-secondary hover:bg-tertiary text-white font-bold text-xs py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-sm"
            >
              <span>Ver Bandeja</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 8. WEBMAIL SIMULATOR MODAL PANEL */}
      {isMailboxOpen && (
        <div className="fixed inset-0 bg-primary/45 backdrop-blur-md z-[55] flex items-center justify-center p-4 font-sans text-left">
          <div className="bg-white w-full max-w-5xl h-[85vh] rounded-3xl shadow-2xl border border-gray-150 overflow-hidden flex flex-col md:flex-row animate-scale-up">
            
            {/* Left: Message list */}
            <div className="w-full md:w-80 bg-gray-50 border-r border-gray-150 flex flex-col shrink-0">
              
              <div className="p-4 border-b border-gray-150 flex items-center justify-between bg-primary text-white">
                <div className="flex items-center gap-2">
                  <Inbox className="w-5 h-5 text-secondary" />
                  <span className="font-serif font-bold text-base">Bandeja Senda (Sandbox)</span>
                </div>
                <button
                  onClick={() => setIsMailboxOpen(false)}
                  className="text-white/70 hover:text-white text-sm font-bold block cursor-pointer px-1"
                >
                  ✕
                </button>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-gray-150">
                {emails.length === 0 ? (
                  <div className="p-6 text-center text-gray-400 text-xs">
                    No has recibido ningún correo electrónico de reserva aún.
                  </div>
                ) : (
                  emails.map((email) => {
                    const isSelected = selectedEmail?.id === email.id;
                    return (
                      <button
                        key={email.id}
                        onClick={() => setSelectedEmail(email)}
                        className={`w-full p-4 text-left transition-all flex flex-col gap-1.5 relative cursor-pointer ${
                          isSelected ? 'bg-secondary/10 border-l-4 border-secondary' : 'hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 overflow-hidden w-full">
                          <span className="text-[9px] font-bold text-[#1A3922] truncate block max-w-[150px]">A: {email.recipient}</span>
                          <span className="text-[9px] text-gray-400 shrink-0">{email.sentAt}</span>
                        </div>
                        <h4 className="font-bold text-xs text-primary line-clamp-1">{email.subject}</h4>
                        <p className="text-[11px] text-gray-500 font-light truncate leading-relaxed">
                          Servicio: {email.serviceTitle} | Agendado para {email.bookerName}
                        </p>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="p-4 bg-secondary/5 border-t border-gray-150 text-[11px] text-[#1A3922]/80 leading-normal font-sans">
                💡 Este panel simula perfectamente el envío automatizado de correos electrónicos de confirmación que realiza Senda S.A.S.
              </div>
            </div>

            {/* Right Panel: Content body */}
            <div className="flex-1 flex flex-col bg-white overflow-hidden">
              <div className="p-4 border-b border-gray-150 bg-gray-50 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-primary">Vista del Correo Electrónico Senda</h3>
                  <p className="text-[11px] text-gray-400 font-light">Sección interactiva para revisar la notificación remitida.</p>
                </div>
                
                <div className="flex items-center gap-3">
                  {selectedEmail && (
                    <button
                      onClick={() => {
                        const subject = encodeURIComponent(selectedEmail.subject);
                        const body = encodeURIComponent(selectedEmail.plainText);
                        window.location.href = `mailto:${selectedEmail.recipient}?subject=${subject}&body=${body}`;
                      }}
                      className="px-3.5 py-2 bg-secondary hover:bg-secondary-dark text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
                      title="Proyectar borrador en su cliente real de correo"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Enviar a mi correo real</span>
                    </button>
                  )}
                  
                  <button
                    onClick={() => setIsMailboxOpen(false)}
                    className="bg-gray-150 hover:bg-gray-200 text-gray-700 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cerrar Bandeja
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-100 font-sans">
                {selectedEmail ? (
                  <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden text-left">
                    
                    {/* Visual Envelope */}
                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-150 text-xs text-gray-500 space-y-1">
                      <div><strong>De:</strong> Senda Compañía de Cuidado &lt;reservas@senda.co&gt;</div>
                      <div><strong>Para:</strong> {selectedEmail.recipient}</div>
                      <div><strong>Asunto:</strong> {selectedEmail.subject}</div>
                      <div><strong>Enviado el:</strong> {selectedEmail.sentAt}</div>
                    </div>

                    {/* Styled HTML Body */}
                    <div className="p-6 md:p-8 space-y-6">
                      
                      {/* Senda Header Logo */}
                      <div className="flex items-center gap-2 pb-5 border-b border-gray-150">
                        <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm italic">
                          <span>S</span>
                        </div>
                        <div>
                          <h2 className="font-serif text-lg font-bold text-primary leading-none">Senda S.A.S.</h2>
                          <span className="text-[9px] uppercase font-bold tracking-widest text-secondary block mt-0.5">Acompañamiento Inteligente</span>
                        </div>
                      </div>

                      {/* Welcome message */}
                      <div className="space-y-3 font-sans text-sm text-gray-800 leading-relaxed">
                        <h3 className="font-bold text-base text-primary">¡Hola, {selectedEmail.bookerName}!</h3>
                        <p>
                          Nos genera enorme alegría confirmar de manera exitosa la agendación de tu reserva. 
                          En <strong>Senda</strong>, nos mueve brindar cuidado cálido, profesional y con propósito.
                        </p>
                      </div>

                      {/* Info grid block 1 */}
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-150 space-y-3.5">
                        <h4 className="font-bold text-xs uppercase tracking-wider text-[#1A3922] pb-1.5 border-b border-gray-200">
                          Resumen del Servicio Reservado
                        </h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                          <div>
                            <span className="text-gray-400 font-medium block">Servicio Solicitado:</span>
                            <span className="font-bold text-primary text-sm mt-0.5 block">{selectedEmail.serviceTitle}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium block">Profesional Asignado:</span>
                            <span className="font-bold text-primary text-sm mt-0.5 block">{selectedEmail.appt.professionalName}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium block">Fecha de Visita:</span>
                            <span className="font-bold text-primary mt-0.5 block">{selectedEmail.appt.date}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium block">Intensidad Horaria:</span>
                            <span className="font-bold text-primary mt-0.5 block">{selectedEmail.appt.durationHours} Horas Programadas</span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium block">Costo por Hora:</span>
                            <span className="font-bold text-primary mt-0.5 block">
                              ${(selectedEmail.appt.serviceId === 'estimulacion_cognitiva' ? 40000 : 32050).toLocaleString()} COP / hr
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium block">Valor Total Estimado:</span>
                            <span className="font-bold text-secondary text-sm mt-0.5 block">${selectedEmail.appt.price.toLocaleString()} COP</span>
                          </div>
                        </div>
                      </div>

                      {/* Info grid block 2 */}
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-150 space-y-3.5">
                        <h4 className="font-bold text-xs uppercase tracking-wider text-rose-800 pb-1.5 border-b border-gray-200 flex items-center gap-1.5">
                          Ficha del Solicitante y Beneficiario
                        </h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                          <div>
                            <span className="text-gray-400 font-medium block">Persona que Coordina:</span>
                            <span className="font-bold text-primary mt-0.5 block">{selectedEmail.bookerName}</span>
                            <span className="text-[10px] text-gray-500 mt-0.5 block font-light">
                              C.C. {selectedEmail.appt.bookerId || 'No registrada'} | Tel: {selectedEmail.appt.bookerPhone}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium block">Dirección de Servicio:</span>
                            <span className="font-bold text-primary mt-0.5 block">{selectedEmail.appt.bookerAddress}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium block">Adulto Mayor (Beneficiario):</span>
                            <span className="font-bold text-rose-900 mt-0.5 block">{selectedEmail.appt.beneficiaryName}</span>
                            <span className="text-[10px] text-gray-500 mt-0.5 block font-light">
                              C.C. {selectedEmail.appt.beneficiaryId || 'No registrada'} | Edad: {selectedEmail.appt.beneficiaryAge} años
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium block">Test de Autonomía Senda:</span>
                            <div className="mt-1 space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-gray-500">Movilidad Física:</span>
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                                  selectedEmail.appt.physicalIndependence === 'alta' ? 'bg-green-100 text-green-800' :
                                  selectedEmail.appt.physicalIndependence === 'moderada' ? 'bg-amber-100 text-amber-800' :
                                  'bg-rose-100 text-rose-800'
                                }`}>
                                  {selectedEmail.appt.physicalIndependence === 'alta' ? 'ALTA (Autónomo)' : selectedEmail.appt.physicalIndependence === 'moderada' ? 'MEDIA (Semi)' : 'BAJA (Asistido)'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-gray-500">Capacidad Cognitiva:</span>
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                                  selectedEmail.appt.cognitiveIndependence === 'alta' ? 'bg-green-100 text-green-800' :
                                  selectedEmail.appt.cognitiveIndependence === 'moderada' ? 'bg-amber-100 text-amber-800' :
                                  'bg-rose-100 text-rose-800'
                                }`}>
                                  {selectedEmail.appt.cognitiveIndependence === 'alta' ? 'ALTA (Lúcido)' : selectedEmail.appt.cognitiveIndependence === 'moderada' ? 'MEDIA (Leve)' : 'BAJA (Severo)'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Guidelines */}
                      <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200/50 text-xs font-sans leading-relaxed space-y-2">
                        <h5 className="font-bold text-amber-900 uppercase tracking-wide">💡 Preparación para la Visita</h5>
                        <ul className="list-disc pl-4 space-y-1 text-gray-700 font-light">
                          <li>El profesional asignado cuenta con su reporte de mascota(s) para un correcto abordaje: <strong>{selectedEmail.appt.preferences?.hasPets ? 'Sí, tiene mascotas en casa' : 'No reporta mascotas'}</strong>.</li>
                          <li>Requiere apoyo con medicamentos durante el turno: <strong>{selectedEmail.appt.preferences?.medicationAssistance ? 'Sí, la enfermera apoyará' : 'No reporta auxilio'}</strong>.</li>
                          <li>Garantice un adulto responsable durante el ingreso del profesional para el debido empalme.</li>
                        </ul>
                      </div>

                      {/* Mail Footer */}
                      <div className="pt-6 border-t border-gray-150 text-center text-[10px] text-gray-400 space-y-1 font-sans">
                        <p className="font-bold">Senda Cuidado Inteligente S.A.S.</p>
                        <p>© 2026 Senda, Medellín, Colombia. Todos los derechos reservados.</p>
                        <p className="text-[9px]">Este es un correo automatico emitido por el sistema inteligente de agendación Senda. Por favor no responda directamente.</p>
                      </div>

                    </div>
                  </div>
                ) : (
                  <div className="min-h-[50vh] flex flex-col items-center justify-center text-gray-400 space-y-3">
                    <Mail className="w-16 h-16 opacity-35 text-primary" />
                    <p className="text-sm font-medium">Seleccione una notificación de la lista para previsualizar.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
