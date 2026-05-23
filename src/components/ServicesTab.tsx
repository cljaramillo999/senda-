/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Brain, 
  Accessibility, 
  HeartHandshake, 
  CalendarRange, 
  Compass,
  ArrowRight,
  Shield,
  HelpCircle,
  Clock,
  CheckCircle,
  X
} from 'lucide-react';
import { SENDA_SERVICES } from '../data';
import { SendaService, ServiceType } from '../types';

interface ServicesTabProps {
  onSelectServiceAndBook: (serviceId: ServiceType) => void;
}

// Helper to map string to beautiful active Lucide icons
export function renderServiceIcon(name: string, className: string = "w-6 h-6") {
  switch (name) {
    case 'BrainCircuit':
      return <Brain className={`${className} text-secondary`} />;
    case 'Accessibility':
      return <Accessibility className={`${className} text-secondary`} />;
    case 'HeartHandshake':
      return <HeartHandshake className={`${className} text-secondary`} />;
    case 'CalendarRange':
      return <CalendarRange className={`${className} text-secondary`} />;
    case 'Compass':
      return <Compass className={`${className} text-secondary`} />;
    default:
      return <HeartHandshake className={`${className} text-secondary`} />;
  }
}

export default function ServicesTab({ onSelectServiceAndBook }: ServicesTabProps) {
  const [selectedInfoService, setSelectedInfoService] = useState<SendaService | null>(null);

  return (
    <div className="space-y-12 animate-fade-in">
      
      {/* 1. Header Section */}
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary tracking-tight">
          Catálogo de Servicios Especializados
        </h1>
        <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
          Cada uno de nuestros servicios está guiado por la empatía, el conocimiento clínico avanzado y el amor auténtico. Diseñados para potenciar la dignidad, independencia y bienestar emocional de las personas mayores.
        </p>
      </section>

      {/* 2. Interactive Services Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {SENDA_SERVICES.map((service) => (
          <div 
            key={service.id} 
            className="bg-white rounded-3xl overflow-hidden ambient-shadow border border-gray-100 flex flex-col hover:-translate-y-1.5 transition-all duration-300 group"
          >
            {/* Header Image with Tag */}
            <div className="h-52 overflow-hidden relative">
              <img 
                src={service.image} 
                alt={service.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              />
              <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full flex items-center gap-2 border border-gray-200 shadow-sm">
                {renderServiceIcon(service.iconName, "w-4 h-4 shrink-0")}
                <span className="font-sans font-bold text-xs text-primary">{service.category}</span>
              </div>
            </div>

            {/* Service Details */}
            <div className="p-6 md:p-8 flex flex-col flex-grow space-y-4 text-left">
              <h3 className="font-serif text-xl font-bold text-primary tracking-tight leading-tight group-hover:text-secondary transition-colors">
                {service.title}
              </h3>
              
              <p className="text-gray-600 text-sm leading-relaxed flex-grow">
                {service.description}
              </p>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span className="flex items-center gap-1 font-medium">
                  <Clock className="w-4 h-4 text-gray-400" />
                  {service.durationText}
                </span>
                <div className="text-right">
                  <span className="font-bold text-base text-secondary block">
                    ${service.basePrice.toLocaleString()} / hr
                  </span>
                  <span className="text-[10px] text-gray-400 font-semibold block">
                    Mínimo {service.minHours} hrs
                  </span>
                </div>
              </div>

              {/* Action Buttons (Non-decorative) */}
              <div className="pt-3 grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setSelectedInfoService(service)}
                  className="py-2.5 px-3 border border-gray-200 text-gray-700 hover:border-primary hover:text-primary rounded-xl font-bold text-xs transition-colors cursor-pointer text-center"
                >
                  Saber Más
                </button>
                <button 
                  onClick={() => onSelectServiceAndBook(service.id)}
                  className="py-2.5 px-3 bg-secondary hover:bg-tertiary text-white rounded-xl font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <span>Agendar Ahora</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          </div>
        ))}
      </section>

      {/* 3. Personalized Core Support Banner */}
      <section className="bg-vanilla-dark rounded-3xl p-8 md:p-10 border border-gray-200/50 flex flex-col lg:flex-row items-center gap-8 shadow-sm">
        <div className="flex-1 space-y-4 text-left">
          <span className="bg-[#ffdbca] text-tertiary px-3 py-1 rounded-full text-xs font-bold inline-block">
            Atención Centrada en la Persona
          </span>
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-primary">
            Acompañamiento a la Medida
          </h2>
          <p className="text-gray-700 text-base leading-relaxed">
            Entendemos que cada individuo posee ritmos, gustos y necesidades únicas. Nuestro equipo realiza una evaluación integral para asignar al profesional de acompañamiento con el perfil idóneo para su ser querido, garantizando una conexión humana extraordinaria.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm text-gray-700 font-medium">
            <div className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
              <span>Acompañamiento 100% Personalizado</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
              <span>Coordinación Semanal con Familiares</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
              <span>Bitácora de Eventos Terapéuticos</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
              <span>Reevaluación de Metas del Plan</span>
            </div>
          </div>

          <div className="pt-4">
            <button 
              onClick={() => onSelectServiceAndBook('estimulacion_cognitiva')}
              className="py-3 px-6 bg-primary hover:bg-primary-dark text-white font-bold rounded-full text-base transition-all shadow cursor-pointer inline-flex items-center gap-2"
            >
              <span>Solicitar Evaluación Profesional</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 w-full h-80 rounded-2xl bg-white border border-gray-200/70 p-6 flex flex-col justify-between items-center text-center relative overflow-hidden group shadow-inner">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-secondary/10 rounded-full blur-2xl" />
          <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
          
          <div className="my-auto space-y-4 relative z-10">
            <Shield className="w-16 h-16 text-primary mx-auto animate-pulse" />
            <div className="space-y-1">
              <h4 className="font-serif text-lg font-bold text-primary">Profesionales Verificados Senda</h4>
              <p className="text-gray-500 text-xs max-w-xs mx-auto">
                Todos nuestros profesionales pasan por pruebas de control, verificación de antecedentes y capacitaciones estrictas en gerontología clínica.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SABER MÁS DIALOG (FUNCTIONAL MODAL) ================= */}
      {selectedInfoService && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full space-y-6 animate-scale-up border border-gray-100 shadow-2xl overflow-y-auto max-h-[90vh]">
            
            <div className="flex justify-between items-start border-b border-gray-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-vanilla rounded-2xl">
                  {renderServiceIcon(selectedInfoService.iconName, "w-8 h-8")}
                </div>
                <div>
                  <h3 className="font-serif text-2xl font-bold text-primary leading-tight">
                    {selectedInfoService.title}
                  </h3>
                  <span className="text-sm font-semibold text-secondary">{selectedInfoService.category}</span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedInfoService(null)} 
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4 text-left font-sans text-gray-700 leading-relaxed">
              <img 
                src={selectedInfoService.image} 
                alt="" 
                className="w-full h-56 object-cover rounded-2xl" 
              />
              
              <div className="space-y-3">
                <h4 className="font-semibold text-primary text-base">Descripción Detallada</h4>
                <p className="text-sm leading-relaxed">{selectedInfoService.longDescription}</p>
              </div>

              <div className="bg-[#FDF5E6] p-4 rounded-2xl border border-gray-150 space-y-2 text-sm text-gray-650 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                  <span className="font-semibold text-primary block">Costo Recomendado:</span>
                  <span className="text-xs text-gray-500">No incluye insumos adicionales del cuidado diario Senda.</span>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg text-primary">
                    ${selectedInfoService.basePrice.toLocaleString()} COP / Hora
                  </div>
                  <div className="text-xs text-secondary font-bold">
                    Reserva mínima: {selectedInfoService.minHours} horas
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => setSelectedInfoService(null)}
                className="w-full py-3 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 rounded-xl font-bold text-gray-700 cursor-pointer text-sm"
              >
                Cerrar consulta
              </button>
              <button 
                onClick={() => {
                  const id = selectedInfoService.id;
                  setSelectedInfoService(null);
                  onSelectServiceAndBook(id);
                }}
                className="w-full py-3 bg-secondary hover:bg-tertiary text-white font-bold rounded-xl shadow-md transition-all cursor-pointer text-sm"
              >
                Agendar Acompañamiento
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
