/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SendaService, CareProfessional, HealthRecord } from './types';

export const SENDA_SERVICES: SendaService[] = [
  {
    id: 'estimulacion_cognitiva',
    title: 'Estimulación Cognitiva a Domicilio',
    description: 'Ejercicios personalizados para mantener y mejorar la memoria, atención y agilidad mental en casa.',
    longDescription: 'Nuestros profesionales de la salud cognitiva crean rutinas terapéuticas adaptadas que estimulan las funciones ejecutivas, memoria de trabajo y agilidad verbal. Ideal para prevenir el deterioro cognitivo y fortalecer la autonomía a través de actividades lúdicas e interactivas basadas en evidencia neuropsicológica en el hogar.',
    iconName: 'BrainCircuit',
    category: 'Cognitivo',
    durationText: 'Servicio a Domicilio (Mínimo 3 horas)',
    basePrice: 40000,
    minHours: 3,
    image: 'https://lh3.googleusercontent.com/aida/ADBb0uiR5zNYnVhNtQSLo4SMuNfMlaTwyyb1Rm2-XBhhdDCrerVRnU6XHQgBWywuoRhF_HEvAiqAcqwnRSI9YK-_O4AMPabnQg0HYb1hOQ6z8dP5_W-sNAYqA91X4KEHT5of4XuVidplsZEAKu8GUqJMnU9wAOUY5QpvydHDkO036Bvcm3NIhXcsoH6lbuiJJaEKRlpt5glDyKJAq6z4T0sK8WRM7bbQ7fYvFWYOh-nSOXeoxF4mbwbFhEXVEBc'
  },
  {
    id: 'terapia_ocupacional',
    title: 'Terapia Ocupacional a Domicilio',
    description: 'Adaptación del entorno y actividades diarias para promover la independencia y seguridad en su hogar.',
    longDescription: 'Se enfoca en facilitar el desempeño de las labores cotidianas facilitando la movilidad y previniendo caídas. El terapeuta realiza una evaluación detallada en el hogar, diseñando ejercicios prácticos de motricidad y adaptaciones simples que simplifican y embellecen la rutina familiar.',
    iconName: 'Accessibility',
    category: 'Físico',
    durationText: 'Servicio a Domicilio (Mínimo 3 horas)',
    basePrice: 40000,
    minHours: 3,
    image: 'https://lh3.googleusercontent.com/aida/ADBb0ug34JzJZl9mp3cGSpnKVWqoCV2dWoHnT1gqhbqUjBeThNmC87PWRmfDDwmSBIXrV6YuW4G2d3OT8GYwURRQ1svzNOj4qRKopmjwV-1ODNp9vi6WXGnIGbudFp7RqNxLMD4fNu5UlfXotgu_4JiZ2GVBQAFnEN3ElmZooWcBE_uMmwLbv4mL7zLQGKh6yZKttI81tvcE4a3Z1vSNViwxyvSxWJVnX0GF9ZovXkHbsmtSslFgiVLnyN53wDI'
  },
  {
    id: 'apoyo_psicologico',
    title: 'Apoyo Psicológico a Domicilio',
    description: 'Acompañamiento profesional y amoroso frente a transiciones vitales o soledad en casa.',
    longDescription: 'Un espacio íntimo y confidencial guiado por psicólogos geriátricos con alta sensibilidad humana. Orientado a abordar el estrés de adaptación, pérdidas emocionales, depresión o ansiedad, promoviendo la resiliencia y fortaleciendo el sentido de pertenencia y de valía en esta maravillosa etapa.',
    iconName: 'HeartHandshake',
    category: 'Emocional',
    durationText: 'Servicio a Domicilio (Mínimo 3 horas)',
    basePrice: 40000,
    minHours: 3,
    image: 'https://lh3.googleusercontent.com/aida/ADBb0ujuyoX003FJi4CnY_dwDjBG7_nuGgHHL73inl5ZXoEJuNF-bnKGFNAWNvoU-Ur1NO05UDG6z6rhPTTlLOVl2nAmUEjx_m29Aj5_H6IjkqKJcRohjY97mrkca2T4cK_HCddNT3AQs9yZKQweSibzfZ4o9dMIMU1TGkfPr4wGkGS6M9x_TM-p6kr-Q8RJe2Tp0btv9cD7mrPid4fD6VuP4Zp2O3Zd83eVTOUhH4Ud3YurthLoPo6aKqj0w4M'
  },
  {
    id: 'acompanamiento_citas',
    title: 'Acompañamiento a Citas Médicas',
    description: 'Acompañamiento total y cuidadoso durante sus desplazamientos y consultas de salud.',
    longDescription: 'Garantizamos un traslado seguro, puntual y completamente respaldado. El profesional acompaña al adulto mayor desde su puerta, asiste en la sala de espera, toma notas rigurosas de las prescripciones e instrucciones del consultorio, y entrega un reporte exhaustivo a la familia para su tranquilidad.',
    iconName: 'CalendarRange',
    category: 'Acompañamiento',
    durationText: 'Acompañamiento General (Mínimo 4 horas)',
    basePrice: 32000,
    minHours: 4,
    image: 'https://lh3.googleusercontent.com/aida/ADBb0uiMlY8q11Wee5lHmjrcQCzBjelZFPVdJvxnIaLRruwYOxvVLctFDgMhXUGHiIGECFA3yK8TriF-iRjVkvrYAxItUvsoVEiUH6-74k9FlRu5NZJYkG7d9TWZEBbLVitUpHLT7d7RZEz8neatmobVj-VD4VDFV5U0M3MLvKpnOSb6zVHc1AIN1e8yp5Q1qvtgcUVk63w740jkV7qPyLvFDF_nbbd-0oXeDXsuoUAwXBrP9My7PaPWGB7yLEs'
  },
  {
    id: 'paseos_terapeuticos',
    title: 'Paseos Terapéuticos y Culturales',
    description: 'Salidas enriquecedoras al aire libre diseñadas para reconectar con el entorno y su comunidad.',
    longDescription: 'Paseos adaptados en parques estimulantes o centros de interés cultural creados para promover el movimiento suave, la socialización activa y las experiencias placenteras. Ideal para romper el aislamiento del hogar de forma completamente segura con un profesional dedicado.',
    iconName: 'Compass',
    category: 'Rehabilitación',
    durationText: 'Servicio a Domicilio (Mínimo 3 horas)',
    basePrice: 40000,
    minHours: 3,
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256&auto=format&fit=crop'
  }
];

export const CARE_PROFESSIONALS: CareProfessional[] = [
  {
    id: 'prof_1',
    name: 'Ana Patricia Payares',
    specialty: 'Estimulación de Memoria y Cuidado Geriátrico',
    role: 'Enfermera Especialista',
    photoURL: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=256&auto=format&fit=crop',
    rating: 4.9,
    matchScore: 98,
    description: 'Especialista comprometida con 8 años en rehabilitación cognitiva y monitorización terapéutica integral de adultos mayores con empatía.',
    availableDays: [1, 3, 5, 10, 12, 14, 15, 20, 22, 24, 25, 26, 28]
  },
  {
    id: 'prof_2',
    name: 'Cristina Jaramillo Gómez',
    specialty: 'Acompañamiento Médico Sistémico y Consulta',
    role: 'Médica Principal Geriatra',
    photoURL: 'https://images.unsplash.com/photo-1594824813573-246434e33963?q=80&w=256&auto=format&fit=crop',
    rating: 5.0,
    matchScore: 96,
    description: 'Especialista en medicina interna y cuidados geriátricos, enfocada en el manejo amable de planes farmacológicos complejos.',
    availableDays: [2, 4, 8, 11, 14, 16, 18, 22, 23, 25, 29]
  },
  {
    id: 'prof_3',
    name: 'Nicolas Vivas Restrepo',
    specialty: 'Terapeuta Ocupacional y Adaptación del Entorno',
    role: 'Terapeuta Ocupacional y Fisioterapeuta',
    photoURL: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=256&auto=format&fit=crop',
    rating: 4.8,
    matchScore: 95,
    description: 'Dedicado a adaptar hogares y optimizar la autonomía. Cuenta con experiencia en ejercicios posturales y prevención activa de riesgos.',
    availableDays: [1, 5, 7, 9, 12, 14, 15, 19, 21, 24, 27, 30]
  },
  {
    id: 'prof_4',
    name: 'Miguel Angel Ramirez',
    specialty: 'Apoyo Logoterapéutico y Paseos Sensoriales',
    role: 'Psicólogo Clínico Geriátrico',
    photoURL: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=256&auto=format&fit=crop',
    rating: 4.9,
    matchScore: 94,
    description: 'Enfocado en logoterapia y recreación cultural. Acompaña paseos promoviendo actividades que conectan al mayor con la naturaleza y el arte.',
    availableDays: [3, 6, 9, 12, 14, 17, 20, 22, 25, 28, 31]
  },
  {
    id: 'prof_5',
    name: 'Celeste Gonzalez Rivas',
    specialty: 'Acompañamiento en Citas Médicas y Enlace de Salud',
    role: 'Auxiliar de Enfermería y Acompañante',
    photoURL: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=256&auto=format&fit=crop',
    rating: 4.9,
    matchScore: 97,
    description: 'Apasionada por el servicio humano. Brinda acompañamiento integral en citas de salud, garantizando reporte de notas médicas y seguridad en el transporte.',
    availableDays: [2, 5, 8, 12, 15, 19, 20, 23, 26, 28, 30]
  }
];

export const INITIAL_HEALTH_RECORDS: HealthRecord = {
  bloodPressure: '120/80',
  glucose: 95,
  heartRate: 72,
  statusBloodPressure: 'Normal',
  statusGlucose: 'Estable',
  lastUpdated: 'Hace un momento'
};

export const DEFAULT_CARE_CIRCLE = [
  {
    id: 'circle_1',
    name: 'Cristina Jaramillo Gómez',
    role: 'Médica Principal',
    photoURL: 'https://images.unsplash.com/photo-1594824813573-246434e33963?q=80&w=256&auto=format&fit=crop'
  },
  {
    id: 'circle_2',
    name: 'Nicolas Vivas Restrepo',
    role: 'Fisioterapeuta',
    photoURL: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=256&auto=format&fit=crop'
  }
];
