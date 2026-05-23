/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  User, 
  MapPin, 
  Phone, 
  FileText, 
  Sparkles, 
  Heart, 
  CheckCircle, 
  ChevronRight, 
  ArrowLeft,
  X,
  ShieldCheck,
  CalendarDays
} from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileTabProps {
  user: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
}

export default function ProfileTab({ user, onUpdateProfile }: ProfileTabProps) {
  // Wizard steps control: 'form_step_1' | 'form_step_2' | 'card_view'
  const [activeScreen, setActiveScreen] = useState<'step1' | 'step2' | 'view'>(
    user.isRegistered ? 'view' : 'step1'
  );

  // Form states initialized with current user props
  const [fullName, setFullName] = useState(user.name || 'María Teresa Gómez');
  const [idNumber, setIdNumber] = useState(user.idNumber || '1023456789');
  const [address, setAddress] = useState(user.address || 'Calle 100 #15-30, Barrio El Prado');
  const [phone, setPhone] = useState(user.phone || '+57 320 1234567');
  const [birthDate, setBirthDate] = useState(user.birthDate || '1948-08-15');
  const [beneficiaryName, setBeneficiaryName] = useState(user.beneficiaryName || 'Teresa');
  const [relationship, setRelationship] = useState(user.relationship || 'Madre');

  // Trigger next step
  const handleGoToStep2 = () => {
    setActiveScreen('step2');
  };

  // Trigger submit & save
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Save to parent state handler
    onUpdateProfile({
      ...user,
      name: fullName,
      idNumber,
      address,
      phone,
      birthDate,
      beneficiaryName,
      relationship,
      isRegistered: true
    });

    setActiveScreen('view');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in text-left font-sans">
      
      {/* HEADER CONTROLS */}
      <div className="flex justify-between items-baseline border-b border-gray-150 pb-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-primary">Perfil del Beneficiario</h1>
          <p className="text-gray-500 text-sm mt-1">
            Administre la ficha médica de Senda e información de contacto seguro.
          </p>
        </div>
        
        {activeScreen === 'view' && (
          <button 
            onClick={() => setActiveScreen('step1')}
            className="text-secondary hover:text-tertiary text-sm font-bold bg-[#ffdbca] px-4 py-2 rounded-full shadow-sm hover:shadow transition-all cursor-pointer"
          >
            Modificar Datos
          </button>
        )}
      </div>

      {/* RENDER SCREENS */}

      {/* SCREEN A: STEP 1 - Personal Information */}
      {activeScreen === 'step1' && (
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-bold text-primary">
              <span>Paso 1 de 2</span>
              <span>Información Personal</span>
            </div>
            <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-primary w-1/2 rounded-full transition-all duration-300" />
            </div>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-md space-y-6">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-bold text-primary">Información Principal</h2>
              <p className="text-gray-500 text-sm">
                Por favor, ingrese sus datos principales para establecer su identificador habilitado en Senda.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-primary block">Nombre Completo</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ej. María Teresa Gómez"
                    className="w-full bg-vanilla text-gray-800 border border-gray-200 rounded-xl py-3 pl-11 pr-4 text-base focus:outline-none focus:border-primary focus:ring-0 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-primary block">Número de Cédula / ID</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input 
                      type="text" 
                      value={idNumber}
                      onChange={(e) => setIdNumber(e.target.value)}
                      placeholder="Sin puntos ni guiones"
                      className="w-full bg-vanilla text-gray-800 border border-gray-200 rounded-xl py-3 pl-11 pr-4 text-base focus:outline-none focus:border-primary focus:ring-0 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-primary block">Teléfono de Acompañamiento</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input 
                      type="text" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-vanilla text-gray-800 border border-gray-200 rounded-xl py-3 pl-11 pr-4 text-base focus:outline-none focus:border-primary focus:ring-0 transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-primary block">Dirección de Residencia</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Calle, número, barrio"
                    className="w-full bg-vanilla text-gray-800 border border-gray-200 rounded-xl py-3 pl-11 pr-4 text-base focus:outline-none focus:border-primary focus:ring-0 transition-colors"
                  />
                </div>
              </div>

              <button 
                type="button"
                onClick={handleGoToStep2}
                disabled={!fullName.trim() || !idNumber.trim()}
                className="w-full h-14 bg-secondary hover:bg-tertiary text-white font-bold text-lg rounded-full flex justify-center items-center gap-2 transition-all cursor-pointer shadow-sm hover:shadow disabled:opacity-50 mt-6"
              >
                <span>Continuar al Paso 2</span>
                <ChevronRight className="w-5 h-5" />
              </button>

            </div>
          </div>
        </div>
      )}

      {/* SCREEN B: STEP 2 - Medical Details & Verification */}
      {activeScreen === 'step2' && (
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-bold text-primary">
              <span>Paso 2 de 2</span>
              <span>Información Familiar y Médica</span>
            </div>
            <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-primary w-full rounded-full transition-all duration-300" />
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-md space-y-6">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-bold text-primary">Datos del Plan Senda</h2>
              <p className="text-gray-500 text-sm">
                Conecte la ficha con la información del adulto mayor y familiar del cuidado.
              </p>
            </div>

            <div className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-primary block">Nombre de Referencia del Mayor</label>
                  <input 
                    type="text" 
                    value={beneficiaryName}
                    onChange={(e) => setBeneficiaryName(e.target.value)}
                    placeholder="Ej. Tía Teresa"
                    className="w-full bg-vanilla text-gray-800 border border-gray-200 rounded-xl p-3 text-base focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-primary block">Parentezco / Relación</label>
                  <input 
                    type="text" 
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    placeholder="Ej. Madre, Abuela..."
                    className="w-full bg-vanilla text-gray-800 border border-gray-200 rounded-xl p-3 text-base focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-primary block">Fecha de Nacimiento del Mayor</label>
                <div className="relative">
                  <CalendarDays className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input 
                    type="date" 
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full bg-vanilla text-gray-800 border border-gray-200 rounded-xl py-3 pl-11 pr-4 text-base focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 text-xs text-primary leading-relaxed space-y-1">
                <span className="font-bold flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> Encriptación Médica Segura Senda
                </span>
                <p>La información recopilada se maneja de acuerdo al Tratamiento de Datos Médicos Sensibles (Colombia Ley Habeas Data), sirviendo como apoyo para que su cuidador identifique alertas inmediatas.</p>
              </div>

              <div className="pt-4 grid grid-cols-2 gap-4">
                <button 
                  type="button"
                  onClick={() => setActiveScreen('step1')}
                  className="py-3.5 border border-gray-200 hover:border-gray-300 rounded-full font-bold text-gray-700 flex justify-center items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Atrás</span>
                </button>
                
                <button 
                  type="submit"
                  className="py-3.5 bg-secondary hover:bg-tertiary text-white font-bold rounded-full flex justify-center items-center gap-2 cursor-pointer shadow-sm shadow-secondary/25 text-base"
                >
                  <span>Guardar Mi Perfil</span>
                  <CheckCircle className="w-5 h-5" />
                </button>
              </div>

            </div>
          </form>
        </div>
      )}

      {/* SCREEN C: VIEW SAVED PROFILE & SENIOR BENEFICIAL SECURITY CARD */}
      {activeScreen === 'view' && (
        <div className="space-y-8">
          
          {/* Official Senda Geriátric Pass Card */}
          <section className="bg-gradient-to-br from-primary to-[#233326] text-white rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-xl border border-primary-dark">
            <div className="absolute right-0 bottom-0 w-80 h-80 bg-secondary/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute left-1/3 top-0 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row gap-6 items-center">
              
              {/* User Avatar with Verification Seal */}
              <div className="relative">
                <img 
                  src={user.photoURL} 
                  alt={fullName} 
                  className="w-28 h-28 rounded-full object-cover border-4 border-[#F5F2ED] shadow-md shrink-0" 
                />
                <span className="absolute -bottom-1 -right-1 bg-secondary text-white w-7 h-7 rounded-full flex items-center justify-center border-2 border-[#FDF5E6] shadow">
                  ✓
                </span>
              </div>

              {/* Identity Details */}
              <div className="space-y-3 flex-1 text-center md:text-left">
                <div className="space-y-1">
                  <span className="text-xs uppercase tracking-widest text-[#ffdbca] font-bold">Tarjeta de Beneficiario Senda</span>
                  <h2 className="font-serif text-3xl font-bold leading-tight">{fullName}</h2>
                  <p className="text-white/80 font-medium text-sm flex justify-center md:justify-start items-center gap-1">
                    <User className="w-4 h-4" />
                    Familiar: {beneficiaryName} ({relationship})
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 pt-2 border-t border-white/10 text-xs text-white/90">
                  <div className="flex items-center justify-center md:justify-start gap-1.5">
                    <FileText className="w-4 h-4 text-[#ffdbca] shrink-0" />
                    <span>Cédula: <strong className="font-bold">{idNumber}</strong></span>
                  </div>
                  <div className="flex items-center justify-center md:justify-start gap-1.5">
                    <Phone className="w-4 h-4 text-[#ffdbca] shrink-0" />
                    <span>Contacto: <strong className="font-bold">{phone}</strong></span>
                  </div>
                  <div className="flex items-center justify-center md:justify-start gap-1.5 col-span-1 sm:col-span-2">
                    <MapPin className="w-4 h-4 text-[#ffdbca] shrink-0" />
                    <span>Dirección: <strong className="font-bold truncate max-w-xs sm:max-w-md">{address}</strong></span>
                  </div>
                </div>
              </div>

              {/* QR / Security Badge Frame */}
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center space-y-1 shrink-0 select-none">
                <div className="w-16 h-16 bg-[#F5F2ED] rounded-xl flex items-center justify-center mx-auto text-primary font-serif font-black text-2xl tracking-tighter">
                  S
                </div>
                <span className="text-[10px] uppercase font-bold tracking-widest block text-white/80">Senda VIP</span>
                <span className="text-[9px] text-[#ffdbca] block">Verificado</span>
              </div>

            </div>
          </section>

          {/* Quick Stats Summary */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-6">
            <h3 className="font-serif text-xl font-bold text-primary flex items-center gap-2 border-b border-gray-100 pb-3">
              <Sparkles className="w-5 h-5 text-secondary animate-bounce" />
              <span>Diagnóstico de Cuidado Seleccionado</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 font-sans text-sm">
              <div className="space-y-1 text-left">
                <span className="text-gray-500 font-semibold block text-xs">Alergias / Contraindicaciones</span>
                <p className="text-primary font-bold">Ninguna registrada</p>
                <span className="text-[10px] text-gray-500 block">Modificable por el médico principal.</span>
              </div>

              <div className="space-y-1 text-left">
                <span className="text-gray-500 font-semibold block text-xs">Nivel de Autonomía Activa</span>
                <p className="text-secondary font-bold">Moderado - Requiere apoyo suave</p>
                <span className="text-[10px] text-gray-500 block">Apto para caminata terapéutica.</span>
              </div>

              <div className="space-y-1 text-left">
                <span className="text-gray-500 font-semibold block text-xs">Días de Visita Óptimos</span>
                <p className="text-primary font-bold">Martes & Jueves</p>
                <span className="text-[10px] text-gray-500 block">Basado en sus preferencias cognitivas.</span>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
