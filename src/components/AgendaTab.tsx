/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  User, 
  Check, 
  Sparkles, 
  Heart, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight,
  BookmarkCheck,
  CheckCircle,
  HelpCircle,
  Footprints
} from 'lucide-react';
import { SENDA_SERVICES, CARE_PROFESSIONALS } from '../data';
import { SendaService, CareProfessional, SendaAppointment, ServiceType, UserProfile } from '../types';
import { renderServiceIcon } from './ServicesTab';

interface AgendaTabProps {
  userId: string;
  user: UserProfile | null;
  appointments: SendaAppointment[];
  onAddAppointment: (appointment: SendaAppointment) => void;
  preSelectedServiceId: ServiceType | null;
  setPreSelectedServiceId: React.Dispatch<React.SetStateAction<ServiceType | null>>;
}

export default function AgendaTab({
  userId,
  user,
  appointments,
  onAddAppointment,
  preSelectedServiceId,
  setPreSelectedServiceId
}: AgendaTabProps) {
  
  // 1. Core Selection States and Dynamic Professionals List
  const [professionalsList, setProfessionalsList] = useState<CareProfessional[]>(() => {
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

  const initialService = SENDA_SERVICES.find(s => s.id === preSelectedServiceId) || SENDA_SERVICES[0];
  const [selectedService, setSelectedService] = useState<SendaService>(initialService);
  
  const [selectedDate, setSelectedDate] = useState<number>(14); // default 14 of May
  const [selectedDuration, setSelectedDuration] = useState<number>(initialService.minHours); // default to minimum of initialized service
  const [selectedPrepPets, setSelectedPrepPets] = useState<boolean>(true);
  const [selectedPrepTransport, setSelectedPrepTransport] = useState<boolean>(false);
  const [selectedPrepMedications, setSelectedPrepMedications] = useState<boolean>(true);

  // Dynamic filter based on service association
  const availableProfessionals = professionalsList.filter(prof => {
    if (prof.associatedServices && prof.associatedServices.length > 0) {
      return prof.associatedServices.includes(selectedService.id);
    }
    return true;
  });

  const [selectedProfessional, setSelectedProfessional] = useState<CareProfessional>(() => {
    const saved = localStorage.getItem('senda_admin_professionals');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as CareProfessional[];
        const filtered = parsed.filter(prof => {
          if (prof.associatedServices && prof.associatedServices.length > 0) {
            return prof.associatedServices.includes(initialService.id);
          }
          return true;
        });
        if (filtered.length > 0) return filtered[0];
      } catch (e) {}
    }
    return CARE_PROFESSIONALS[0];
  });

  // Ensure selectedProfessional changes to a valid one if filtering excludes it
  useEffect(() => {
    if (availableProfessionals.length > 0) {
      if (!availableProfessionals.some(p => p.id === selectedProfessional.id)) {
        setSelectedProfessional(availableProfessionals[0]);
      }
    }
  }, [selectedService.id, professionalsList]);
  
  // UI States
  const [bookingSuccess, setBookingSuccess] = useState<boolean>(false);
  const [showHelperTooltip, setShowHelperTooltip] = useState<boolean>(false);
  const [currentMonthName, setCurrentMonthName] = useState<string>('Mayo 2026');

  // Form states for booking and beneficiary details
  const [bookerName, setBookerName] = useState<string>(user?.name || '');
  const [bookerId, setBookerId] = useState<string>(user?.idNumber || '');
  const [bookerPhone, setBookerPhone] = useState<string>(user?.phone || '');
  const [bookerAddress, setBookerAddress] = useState<string>(user?.address || '');
  const [bookerEmail, setBookerEmail] = useState<string>(user?.email || '');

  const [beneficiaryName, setBeneficiaryName] = useState<string>(user?.beneficiaryName || '');
  const [beneficiaryId, setBeneficiaryId] = useState<string>('');
  const [beneficiaryAge, setBeneficiaryAge] = useState<string>('');

  // Independence evaluation levels
  const [physicalIndependence, setPhysicalIndependence] = useState<'alta' | 'moderada' | 'severa'>('alta');
  const [cognitiveIndependence, setCognitiveIndependence] = useState<'alta' | 'moderada' | 'severa'>('alta');

  // Input validation state
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sync with loaded profile
  useEffect(() => {
    if (user) {
      if (!bookerName) setBookerName(user.name || '');
      if (!bookerId) setBookerId(user.idNumber || '');
      if (!bookerPhone) setBookerPhone(user.phone || '');
      if (!bookerAddress) setBookerAddress(user.address || '');
      if (!bookerEmail) setBookerEmail(user.email || '');
      if (!beneficiaryName) setBeneficiaryName(user.beneficiaryName || '');
    }
  }, [user]);

  // React to pre-selected services navigation (e.g. if arriving from Catalog click)
  useEffect(() => {
    if (preSelectedServiceId) {
      const match = SENDA_SERVICES.find(s => s.id === preSelectedServiceId);
      if (match) {
        setSelectedService(match);
        // Correct duration if it violates the minimum restriction
        setSelectedDuration(prev => Math.max(prev, match.minHours));
      }
    }
  }, [preSelectedServiceId]);

  // Handle service change
  const handleServiceChange = (serviceId: ServiceType) => {
    const match = SENDA_SERVICES.find(s => s.id === serviceId);
    if (match) {
      setSelectedService(match);
      setPreSelectedServiceId(serviceId); // keep sync with parent
      // Correct duration if it violates the minimum restriction
      setSelectedDuration(prev => Math.max(prev, match.minHours));
    }
  };

  // Helper calculation for total cost
  const calculatedTotal = selectedService.basePrice * selectedDuration;

  // Handle book confirm
  const handleConfirmBooking = () => {
    setValidationError(null);

    // Validate Booker details
    if (!bookerName.trim()) {
      setValidationError("Por favor ingrese el nombre de la persona que agenda.");
      return;
    }
    if (!bookerId.trim()) {
      setValidationError("Por favor ingrese la cédula de la persona que agenda.");
      return;
    }
    if (!bookerPhone.trim()) {
      setValidationError("Por favor ingrese el teléfono de la persona que agenda.");
      return;
    }
    if (!bookerAddress.trim()) {
      setValidationError("Por favor ingrese la dirección donde se brindará el servicio.");
      return;
    }
    if (!bookerEmail.trim()) {
      setValidationError("Por favor ingrese el correo electrónico de contacto.");
      return;
    }

    // Validate Beneficiary details
    if (!beneficiaryName.trim()) {
      setValidationError("Por favor ingrese el nombre del usuario beneficiario.");
      return;
    }
    if (!beneficiaryId.trim()) {
      setValidationError("Por favor ingrese la cédula del usuario beneficiario.");
      return;
    }
    if (!beneficiaryAge.trim() || isNaN(Number(beneficiaryAge)) || Number(beneficiaryAge) <= 0) {
      setValidationError("Por favor ingrese una edad válida para el beneficiario.");
      return;
    }

    const newBooking: SendaAppointment = {
      id: `appt_${Date.now()}`,
      userId,
      serviceId: selectedService.id,
      serviceTitle: selectedService.title,
      date: `2026-05-${selectedDate < 10 ? '0' + selectedDate : selectedDate}`,
      durationHours: selectedDuration,
      price: calculatedTotal,
      professionalId: selectedProfessional.id,
      professionalName: selectedProfessional.name,
      professionalPhoto: selectedProfessional.photoURL,
      preferences: {
        hasPets: selectedPrepPets,
        ownTransport: selectedPrepTransport,
        medicationAssistance: selectedPrepMedications
      },
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      
      // Booker & Beneficiary profile fields
      bookerName: bookerName.trim(),
      bookerId: bookerId.trim(),
      bookerPhone: bookerPhone.trim(),
      bookerAddress: bookerAddress.trim(),
      bookerEmail: bookerEmail.trim(),
      beneficiaryName: beneficiaryName.trim(),
      beneficiaryId: beneficiaryId.trim(),
      beneficiaryAge: Number(beneficiaryAge),
      physicalIndependence,
      cognitiveIndependence
    };

    onAddAppointment(newBooking);
    setBookingSuccess(true);
    setValidationError(null);
    
    // Auto-reset state after delay
    setTimeout(() => {
      setBookingSuccess(false);
    }, 4000);
  };

  // Helper calendar renderer
  const renderCalendarDay = (dayNum: number, isEmpty: boolean = false) => {
    if (isEmpty) {
      return (
        <div key={`empty-${dayNum}`} className="p-2.5 text-gray-300 pointer-events-none font-sans text-sm">
          {dayNum}
        </div>
      );
    }

    const isAvailableForCaregiver = selectedProfessional.availableDays.includes(dayNum);
    const isChosen = selectedDate === dayNum;

    return (
      <button
        key={`day-${dayNum}`}
        onClick={() => setSelectedDate(dayNum)}
        type="button"
        className={`p-2.5 rounded-full font-sans text-sm font-semibold relative transition-all cursor-pointer flex flex-col items-center justify-center ${
          isChosen 
            ? 'bg-primary text-white scale-105 shadow-md font-bold' 
            : isAvailableForCaregiver 
              ? 'bg-secondary/10 hover:bg-secondary/20 text-primary border border-secondary/30' 
              : 'hover:bg-gray-150 text-gray-700'
        }`}
      >
        <span>{dayNum}</span>
        {isAvailableForCaregiver && !isChosen && (
          <span className="w-1.5 h-1.5 rounded-full bg-secondary absolute bottom-1" />
        )}
      </button>
    );
  };

  return (
    <div className="space-y-10 animate-fade-in text-left">
      
      {/* Visual Success Feedback Block */}
      {bookingSuccess && (
        <div className="bg-[#F5F2ED] border border-secondary text-primary p-6 rounded-3xl shadow-lg flex flex-col md:flex-row items-center gap-5 justify-between animate-scale-up">
          <div className="flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold">¡Su Visita Senda ha sido Confirmada!</h3>
              <p className="text-gray-700 text-sm mt-1">
                Hemos reservado su servicio de <strong className="font-bold text-primary">{selectedService.title}</strong> con <strong className="font-bold text-primary">{selectedProfessional.name}</strong> para el día 14 de Mayo, 2026.
              </p>
            </div>
          </div>
          <button 
            onClick={() => setBookingSuccess(false)}
            className="px-6 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold text-sm cursor-pointer"
          >
            Aceptar
          </button>
        </div>
      )}

      {/* Intro Header */}
      <div>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-primary tracking-tight">
          Agendamiento Familiar Inteligente
        </h1>
        <p className="text-gray-600 font-sans text-base max-w-2xl mt-1.5">
          Planifique sus citas y acompañamientos. Nuestro sistema de recomendación gerontológica de Senda empata su necesidad con el profesional perfecto.
        </p>
      </div>

      {/* Main 3-Column Working Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* COLUMN 1: Servicio, Calendarios y Profesionales */}
        <section className="lg:col-span-4 space-y-8">
          
          {/* A. Choose Service (Radio box styled) */}
          <div className="space-y-4">
            <h2 className="font-serif text-lg font-bold text-primary flex items-center gap-2">
              <span className="w-2.5 h-6 rounded-full bg-secondary" />
              1. Tipo de Servicio
            </h2>
            
            <div className="space-y-3">
              {SENDA_SERVICES.slice(0, 3).map((s) => {
                const isSelected = selectedService.id === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => handleServiceChange(s.id)}
                    className={`w-full group rounded-2xl p-4 border text-left flex justify-between items-start transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-white border-2 border-primary shadow-md' 
                        : 'bg-white/80 border-gray-150 hover:border-gray-300'
                    }`}
                  >
                    <div className="space-y-1 max-w-[85%]">
                      <div className="flex items-center gap-2">
                        {renderServiceIcon(s.iconName, "w-4.5 h-4.5")}
                        <span className="font-sans font-bold text-base text-primary">{s.title}</span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed font-light">
                        {s.description}
                      </p>
                    </div>
                    {isSelected ? (
                      <CheckCircle className="w-5 h-5 text-secondary shrink-0 mt-0.5 fill-current" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-gray-300 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}

              {/* Show remaining services as toggle option if needed */}
              {SENDA_SERVICES.slice(3).map((s) => {
                const isSelected = selectedService.id === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => handleServiceChange(s.id)}
                    className={`w-full group rounded-2xl p-4 border text-left flex justify-between items-start transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-white border-2 border-primary shadow-md' 
                        : 'bg-white/80 border-gray-150 hover:border-gray-300'
                    }`}
                  >
                    <div className="space-y-1 max-w-[85%]">
                      <div className="flex items-center gap-2">
                        {renderServiceIcon(s.iconName, "w-4.5 h-4.5")}
                        <span className="font-sans font-bold text-base text-primary">{s.title}</span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed font-light">
                        {s.description}
                      </p>
                    </div>
                    {isSelected ? (
                      <CheckCircle className="w-5 h-5 text-secondary shrink-0 mt-0.5 fill-current" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-gray-300 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* B. Calendar Picker */}
          <div className="space-y-4">
            <h2 className="font-serif text-lg font-bold text-primary flex items-center gap-2">
              <span className="w-2.5 h-6 rounded-full bg-secondary" />
              2. Programación de Fecha
            </h2>

            <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4">
              <div className="flex justify-between items-center sm:px-2">
                <button 
                  type="button" 
                  onClick={() => setCurrentMonthName('Abril 2026')}
                  className="p-1.5 hover:bg-gray-50 rounded-full transition-colors cursor-pointer text-gray-500"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="font-serif font-bold text-[#1c1c18]">{currentMonthName}</span>
                <button 
                  type="button" 
                  onClick={() => setCurrentMonthName('Junio 2026')}
                  className="p-1.5 hover:bg-gray-50 rounded-full transition-colors cursor-pointer text-gray-500"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Day headers */}
              <div className="grid grid-cols-7 gap-1 text-center font-sans font-semibold text-xs text-secondary tracking-widest uppercase border-b border-gray-100 pb-2">
                <div>Lun</div><div>Mar</div><div>Mie</div><div>Jue</div><div>Vie</div><div>Sab</div><div>Dom</div>
              </div>

              {/* Day values */}
              <div className="grid grid-cols-7 gap-1.5 text-center font-sans">
                {/* Empty spacers */}
                {renderCalendarDay(29, true)}
                {renderCalendarDay(30, true)}
                
                {/* Real Days of month */}
                {[...Array(31)].map((_, i) => renderCalendarDay(i + 1))}
              </div>
              
              <div className="flex items-center gap-2 pt-2 border-t border-gray-100 text-[11px] text-gray-500">
                <div className="w-2.5 h-2.5 rounded-full bg-secondary" />
                <span>Puntos naranjas indican días con alta coincidencia del profesional seleccionado.</span>
              </div>
            </div>
          </div>

        </section>

        {/* COLUMN 2: Duración, Preferencias y Coincidencias de Acompañante */}
        <section className="lg:col-span-4 space-y-8">
          
          {/* A. Duration Selector */}
          <div className="space-y-4">
            <h2 className="font-serif text-lg font-bold text-primary flex items-center gap-2">
              <span className="w-2.5 h-6 rounded-full bg-secondary" />
              3. Duración de la Visita
            </h2>

            <div className="space-y-4 font-sans">
              {/* Dynamic counter control */}
              <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-gray-500 font-bold block uppercase tracking-wider">Duración exacta</span>
                  <span className="text-xl font-bold text-primary">{selectedDuration} Horas</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedDuration > selectedService.minHours) {
                        setSelectedDuration(selectedDuration - 1);
                      }
                    }}
                    disabled={selectedDuration <= selectedService.minHours}
                    className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-805 font-bold flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer text-lg"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDuration(selectedDuration + 1);
                    }}
                    className="w-10 h-10 rounded-xl bg-primary text-white font-bold flex items-center justify-center hover:bg-primary-dark transition-colors cursor-pointer text-lg"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Dynamic popular options shortcut */}
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider mb-1.5">Accesos Rápidos</span>
                <div className="grid grid-cols-2 lg:grid-cols-2 gap-2">
                  {[
                    { label: '3 Horas', val: 3 },
                    { label: '4 Horas', val: 4 },
                    { label: '6 Horas', val: 6 },
                    { label: '8 Horas', val: 8 },
                    { label: '12 Horas', val: 12 }
                  ]
                    .filter(dur => dur.val >= selectedService.minHours)
                    .map((dur) => {
                      const isSelected = selectedDuration === dur.val;
                      return (
                        <button
                          key={dur.val}
                          onClick={() => setSelectedDuration(dur.val)}
                          type="button"
                          className={`py-2.5 px-3 rounded-xl font-bold text-xs text-center border-2 transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-primary border-primary text-white shadow-sm font-bold' 
                              : 'bg-white border-gray-200 text-[#1c1c18] hover:border-gray-300'
                          }`}
                        >
                          <span>{dur.label}</span>
                        </button>
                      );
                    })
                  }
                </div>
              </div>

              {/* Informative alert tag */}
              <div className="text-[11px] text-amber-900 leading-relaxed bg-amber-50/80 p-3 rounded-xl border border-amber-200/50">
                <span className="font-bold block text-amber-950">Regla de Reserva Senda:</span>
                Este servicio {selectedService.id === 'acompanamiento_citas' ? 'de citas médicas' : 'a domicilio'} tiene un costo de <strong>${selectedService.basePrice.toLocaleString()} COP/hora</strong> y requiere una reserva mínima de <strong>{selectedService.minHours} horas</strong> consecutivos.
              </div>
            </div>
          </div>

          {/* B. Specific Preferences Checklist */}
          <div className="space-y-4">
            <h2 className="font-serif text-lg font-bold text-primary flex items-center gap-2">
              <span className="w-2.5 h-6 rounded-full bg-secondary" />
              4. Preferencias de Movilidad
            </h2>

            <div className="space-y-3 font-sans text-sm">
              <button
                type="button"
                onClick={() => setSelectedPrepPets(!selectedPrepPets)}
                className="w-full flex items-start gap-3 p-4 bg-white border border-gray-100 rounded-2xl hover:bg-[#FDF5E6] text-left transition-colors cursor-pointer"
              >
                <div className={`w-5 h-5 rounded border-2 shrink-0 mt-0.5 flex items-center justify-center ${
                  selectedPrepPets ? 'border-primary bg-primary text-white' : 'border-gray-300'
                }`}>
                  {selectedPrepPets && <Check className="w-3.5 h-3.5" />}
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-bold text-primary leading-none">Mascotas amigables en casa</h4>
                  <p className="text-xs text-gray-500 leading-normal">El profesional debe ser afín con gatos o perros.</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPrepTransport(!selectedPrepTransport)}
                className="w-full flex items-start gap-3 p-4 bg-white border border-gray-100 rounded-2xl hover:bg-[#FDF5E6] text-left transition-colors cursor-pointer"
              >
                <div className={`w-5 h-5 rounded border-2 shrink-0 mt-0.5 flex items-center justify-center ${
                  selectedPrepTransport ? 'border-primary bg-primary text-white' : 'border-gray-300'
                }`}>
                  {selectedPrepTransport && <Check className="w-3.5 h-3.5" />}
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-bold text-primary leading-none">Requiere transporte propio</h4>
                  <p className="text-xs text-gray-500 leading-normal">Indispensable si se contemplan salidas a citas o paseos lejanos.</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPrepMedications(!selectedPrepMedications)}
                className="w-full flex items-start gap-3 p-4 bg-white border border-gray-100 rounded-2xl hover:bg-[#FDF5E6] text-left transition-colors cursor-pointer"
              >
                <div className={`w-5 h-5 rounded border-2 shrink-0 mt-0.5 flex items-center justify-center ${
                  selectedPrepMedications ? 'border-primary bg-primary text-white' : 'border-gray-300'
                }`}>
                  {selectedPrepMedications && <Check className="w-3.5 h-3.5" />}
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-bold text-primary leading-none">Apoyo para tomar medicamentos</h4>
                  <p className="text-xs text-gray-500 leading-normal">Recordatorio sistemático y cuidadoso de la prescripción.</p>
                </div>
              </button>
            </div>
          </div>

          {/* C. Caregiver Professionals Choose list */}
          <div className="space-y-4">
            <h2 className="font-serif text-lg font-bold text-primary flex items-center gap-2">
              <span className="w-2.5 h-6 rounded-full bg-secondary" />
              5. Asistentes Clínicos / Profesionales
            </h2>

            <p className="text-xs text-gray-500">
              Coincidencias disponibles para Mayo:
            </p>

            <div className="space-y-3">
              {availableProfessionals.map((prof) => {
                const isSelected = selectedProfessional.id === prof.id;
                const matchesDate = prof.availableDays.includes(selectedDate);

                return (
                  <button
                    key={prof.id}
                    onClick={() => setSelectedProfessional(prof)}
                    type="button"
                    className={`w-full group rounded-2xl p-4 border text-left flex gap-3 transition-all cursor-pointer relative overflow-hidden ${
                      isSelected 
                        ? 'bg-primary text-white border-primary shadow-md' 
                        : 'bg-white hover:border-gray-300 border-gray-100 text-primary'
                    }`}
                  >
                    <img 
                      src={prof.photoURL} 
                      alt="" 
                      className="w-12 h-12 rounded-full object-cover shadow-sm shrink-0 border border-gray-100" 
                    />
                    
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className={`font-bold truncate text-sm sm:text-base ${isSelected ? 'text-white' : 'text-primary'}`}>
                          {prof.name}
                        </h4>
                        
                        <div className={`px-2 py-0.5 rounded-full font-sans text-[10px] font-bold flex items-center gap-0.5 ${
                          isSelected ? 'bg-white/25 text-white' : 'bg-[#ffcb15] text-[#241a00]'
                        }`}>
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>{prof.matchScore}%</span>
                        </div>
                      </div>

                      <p className={`text-xs truncate ${isSelected ? 'text-white/85' : 'text-gray-500'}`}>
                        {prof.specialty}
                      </p>

                      <div className="flex items-center justify-between text-[10px] pt-1">
                        <span className={isSelected ? 'text-[#ffdbca]' : 'text-secondary-fixed text-secondary'}>
                          ★ {prof.rating} Calificación
                        </span>
                        
                        <span className={`font-bold ${
                          matchesDate 
                            ? isSelected ? 'text-white' : 'text-green-700'
                            : isSelected ? 'text-white/60' : 'text-amber-700'
                        }`}>
                          {matchesDate ? '✓ Disponible este día' : '◦ No disponible este día'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* D. Booker, Beneficiary forms & Independence Test */}
          <div className="space-y-6">
            <h2 className="font-serif text-lg font-bold text-primary flex items-center gap-2">
              <span className="w-2.5 h-6 rounded-full bg-secondary" />
              6. Datos del Solicitante y Beneficiario
            </h2>

            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6 font-sans">
              
              {/* Solicite Booker Fields */}
              <div className="space-y-4">
                <div className="border-b border-gray-100 pb-2">
                  <h3 className="font-bold text-[#1c1c18] text-sm uppercase tracking-wider flex items-center gap-2">
                    <User className="w-4 h-4 text-secondary" />
                    Quién Agenda (Datos de Contacto)
                  </h3>
                  <p className="text-xs text-gray-400 font-light mt-0.5">La persona que coordina y recibe notificaciones Senda.</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Nombre Completo *</label>
                    <input 
                      type="text" 
                      placeholder="Ej. Carlos Jaramillo"
                      value={bookerName}
                      onChange={(e) => setBookerName(e.target.value)}
                      className="w-full text-sm px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-300"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-primary mb-1">Cédula de Identidad *</label>
                      <input 
                        type="text" 
                        placeholder="Ej. 1017200789"
                        value={bookerId}
                        onChange={(e) => setBookerId(e.target.value)}
                        className="w-full text-sm px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-primary mb-1">Teléfono Móvil *</label>
                      <input 
                        type="tel" 
                        placeholder="Ej. 3001234567"
                        value={bookerPhone}
                        onChange={(e) => setBookerPhone(e.target.value)}
                        className="w-full text-sm px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-primary mb-1">Correo Electrónico *</label>
                      <input 
                        type="email" 
                        placeholder="carlos@example.com"
                        value={bookerEmail}
                        onChange={(e) => setBookerEmail(e.target.value)}
                        className="w-full text-sm px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-primary mb-1">Dirección de Servicio *</label>
                      <input 
                        type="text" 
                        placeholder="Ej. Calle 10 # 43A - 12"
                        value={bookerAddress}
                        onChange={(e) => setBookerAddress(e.target.value)}
                        className="w-full text-sm px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-300"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Beneficiary user fields */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="border-b border-gray-100 pb-2">
                  <h3 className="font-bold text-[#1c1c18] text-sm uppercase tracking-wider flex items-center gap-2">
                    <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                    Datos del Adulto Mayor (Beneficiario)
                  </h3>
                  <p className="text-xs text-gray-400 font-light mt-0.5">La persona que recibirá el cuidado terapéutico o acompañamiento.</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Nombre Completo del Beneficiario *</label>
                    <input 
                      type="text" 
                      placeholder="Ej. Sofia de Jaramillo"
                      value={beneficiaryName}
                      onChange={(e) => setBeneficiaryName(e.target.value)}
                      className="w-full text-sm px-3 py-2 border border-gray-250 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-300"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-primary mb-1">Cédula del Beneficiario *</label>
                      <input 
                        type="text" 
                        placeholder="Ej. 21456789"
                        value={beneficiaryId}
                        onChange={(e) => setBeneficiaryId(e.target.value)}
                        className="w-full text-sm px-3 py-2 border border-gray-250 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-primary mb-1">Edad (Años) *</label>
                      <input 
                        type="number" 
                        placeholder="Ej. 78"
                        value={beneficiaryAge}
                        onChange={(e) => setBeneficiaryAge(e.target.value)}
                        className="w-full text-sm px-3 py-2 border border-gray-250 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-300"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* INDEPENDENCE ASSESSMENT TEST SECTION */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="border-b border-gray-100 pb-2 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-[#1c1c18] text-sm uppercase tracking-wider flex items-center gap-1.5 leading-none">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      Test de Independencia Senda
                    </h3>
                    <p className="text-[11px] text-gray-500 font-light mt-0.5">Permite adecuar el enfoque clínico y preventivo durante su reserva.</p>
                  </div>
                </div>

                {/* 1. Physical test */}
                <div className="space-y-2">
                  <span className="block text-xs font-bold text-primary">A. Independencia Física (Movilidad y Autonomía)</span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'alta', label: 'Alta', desc: 'Independiente' },
                      { key: 'moderada', label: 'Media', desc: 'Semidependiente' },
                      { key: 'severa', label: 'Baja', desc: 'Dependiente' }
                    ].map((opt) => {
                      const active = physicalIndependence === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setPhysicalIndependence(opt.key as any)}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            active 
                              ? 'bg-secondary/15 border-secondary text-secondary font-bold shadow-xs' 
                              : 'bg-gray-50 border-gray-200 text-gray-650 hover:border-gray-200'
                          }`}
                        >
                          <span className="block text-xs font-bold leading-none">{opt.label}</span>
                          <span className="block text-[9px] font-medium text-gray-500 leading-tight mt-1">{opt.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Cognitive test */}
                <div className="space-y-2 pt-2">
                  <span className="block text-xs font-bold text-primary">B. Independencia Cognitiva (Capacidad Mental y Memoria)</span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'alta', label: 'Alta', desc: 'Lúcido / Alerta' },
                      { key: 'moderada', label: 'Media', desc: 'Deterioro Leve' },
                      { key: 'severa', label: 'Baja', desc: 'Deterioro Severo' }
                    ].map((opt) => {
                      const active = cognitiveIndependence === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setCognitiveIndependence(opt.key as any)}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            active 
                              ? 'bg-secondary/15 border-secondary text-secondary font-bold shadow-xs' 
                              : 'bg-gray-50 border-gray-200 text-gray-650 hover:border-gray-200'
                          }`}
                        >
                          <span className="block text-xs font-bold leading-none">{opt.label}</span>
                          <span className="block text-[9px] font-medium text-gray-500 leading-tight mt-1">{opt.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Red warning bar if error is present */}
              {validationError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-950 rounded-xl text-xs flex items-center gap-2 font-medium">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

            </div>
          </div>

        </section>

        {/* COLUMN 3: Resumen y Matching Inteligente */}
        <section className="lg:col-span-4 sticky top-24">
          <div className="space-y-6">
            
            {/* Intel Matching Card */}
            <div className="bg-[#4a5d4e] text-[#FDF5E6] rounded-3xl p-6 relative overflow-hidden border border-primary-dark shadow-sm">
              <div className="absolute right-0 top-0 w-36 h-36 bg-[#1A3922] rounded-full blur-2xl pointer-events-none opacity-40" />
              
              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-bold flex items-center gap-1.5">
                    <Sparkles className="w-5 h-5 text-[#ffdbca] shrink-0" />
                    <span>Algoritmo de Matching Senda</span>
                  </h3>
                  
                  <span className="bg-[#1A3922] text-white px-3 py-1 rounded-full text-xs font-bold leading-none">
                    98% Match
                  </span>
                </div>

                <p className="text-xs text-white/95 leading-relaxed font-light">
                  Basado en las necesidades cognitivas y físicas seleccionadas, pre-filtradas con sus preferencias de seguridad, <strong className="font-semibold">{selectedProfessional.name}</strong> es el cuidador ideal gracias a sus amplias facultades gerontológicas en <span className="underline decoration-[#ffdbca]">{selectedService.title}</span>.
                </p>
              </div>
            </div>

            {/* Price Calculations & Schedule Confirmation Box */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-md space-y-6">
              <h3 className="font-serif text-xl font-bold text-primary border-b border-gray-100 pb-3">
                Resumen de Reserva
              </h3>

              <div className="space-y-4 text-sm font-sans">
                
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-primary leading-tight">{selectedService.title}</h4>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <Calendar className="w-4.5 h-4.5 text-gray-400 shrink-0" />
                      Sesión: 2026-05-{selectedDate}
                    </p>
                  </div>
                  <span className="font-bold text-primary">${selectedService.basePrice.toLocaleString()} / hr</span>
                </div>

                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>Acompañante asignado</span>
                  <span className="font-bold text-primary">{selectedProfessional.name}</span>
                </div>

                <div className="flex justify-between items-center text-xs text-gray-500 border-b border-gray-150 pb-3">
                  <span>Horas totales ({selectedDuration} horas)</span>
                  <span className="font-semibold text-primary">{selectedDuration} hr</span>
                </div>

                <div className="flex justify-between items-baseline pt-2">
                  <span className="font-serif text-lg font-bold text-primary">Total Estimado</span>
                  <div className="text-right">
                    <span className="font-serif text-3xl font-bold text-secondary">${calculatedTotal.toLocaleString()}</span>
                    <span className="text-gray-500 block text-[10px] mt-0.5">COP / Pesos equivalentes</span>
                  </div>
                </div>

              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleConfirmBooking}
                  className="w-full py-4 bg-secondary hover:bg-tertiary text-white font-bold rounded-2xl shadow-md transition-all active:scale-95 duration-200 text-center text-base cursor-pointer flex items-center justify-center gap-2"
                >
                  Confirmar Agenda Senda
                  <ArrowRight className="w-5 h-5" />
                </button>
                
                <p className="text-center text-[11px] text-gray-500 max-w-xs mx-auto leading-relaxed">
                  No se realizarán cobros adicionales en este sandbox. La confirmación es inmediata y se agenda localmente.
                </p>
              </div>

            </div>

          </div>
        </section>

      </div>

    </div>
  );
}
