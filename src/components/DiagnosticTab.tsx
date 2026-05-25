import React, { useState, useEffect } from 'react';
import { 
  ClipboardCheck, 
  Activity, 
  BrainCircuit, 
  Calendar, 
  UserCheck, 
  CheckCircle, 
  Sliders, 
  ChevronRight, 
  ChevronLeft, 
  Save, 
  Plus, 
  FileText, 
  BookOpen, 
  Check, 
  User, 
  Heart, 
  AlertCircle,
  HelpCircle,
  Trophy,
  ArrowRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface DiagnosticResult {
  id: string;
  patientName: string;
  patientId: string;
  patientAge: number;
  date: string;
  professionalName: string;
  scores: {
    temporal: number; // max 5
    spatial: number; // max 5
    registration: number; // max 3
    attention: number; // max 5
    recall: number; // max 3
    language: number; // max 9
  };
  attentionMethod: 'letters' | 'subtraction';
  totalScore: number; // max 30
  category: 'Normal' | 'Leve' | 'Moderado' | 'Moderado-Severo' | 'Severo';
  comments: string;
}

interface DiagnosticTabProps {
  user: UserProfile;
}

// Initial pre-loaded assessments to populate the dashboard organically
const INITIAL_DIAGNOSTICS: DiagnosticResult[] = [
  {
    id: 'mmse_1',
    patientName: 'María Teresa Gómez',
    patientId: '21456001',
    patientAge: 79,
    date: '2026-04-10',
    professionalName: 'Ana Patricia Payares (Terapista Senda)',
    scores: {
      temporal: 4,
      spatial: 4,
      registration: 3,
      attention: 3,
      recall: 2,
      language: 8
    },
    attentionMethod: 'subtraction',
    totalScore: 24,
    category: 'Leve',
    comments: 'Paciente atenta durante el test inicial. Muestra leve vacilación en calcular las restas secuenciales (falló en la tercera resta a partir de 79). El recuerdo diferido de palabras mejoró con claves fonéticas. Presenta buena actitud frente a los cuidadores.'
  },
  {
    id: 'mmse_2',
    patientName: 'María Teresa Gómez',
    patientId: '21456001',
    patientAge: 79,
    date: '2026-05-12',
    professionalName: 'Ana Patricia Payares (Terapista Senda)',
    scores: {
      temporal: 5,
      spatial: 4,
      registration: 3,
      attention: 4,
      recall: 2,
      language: 8
    },
    attentionMethod: 'subtraction',
    totalScore: 26,
    category: 'Leve',
    comments: 'Se observa una mejoría favorable en la orientación temporal tras cinco sesiones de Estimulación Cognitiva Senda. Recordó el día exacto de la semana y mes. En la sección de atención logró completar cuatro restas de forma adecuada antes de declinar. Sigue participando con entusiasmo.'
  }
];

export default function DiagnosticTab({ user }: DiagnosticTabProps) {
  const isAdmin = user.role === 'admin';
  
  // Loaded state
  const [diagnostics, setDiagnostics] = useState<DiagnosticResult[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'apply' | 'history'>(isAdmin ? 'dashboard' : 'dashboard');
  const [selectedAssessment, setSelectedAssessment] = useState<DiagnosticResult | null>(null);

  // Load diagnostics from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('senda_mmse_evaluations');
    if (saved) {
      try {
        setDiagnostics(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading evaluations', e);
        setDiagnostics(INITIAL_DIAGNOSTICS);
      }
    } else {
      // Seed initial data
      localStorage.setItem('senda_mmse_evaluations', JSON.stringify(INITIAL_DIAGNOSTICS));
      setDiagnostics(INITIAL_DIAGNOSTICS);
    }
  }, []);

  // Filter diagnostics based on user role
  const patientDiagnostics = isAdmin 
    ? diagnostics 
    : diagnostics.filter(d => d.patientId === (user.idNumber || '21456001') || d.patientName.toLowerCase().includes(user.beneficiaryName?.toLowerCase() || 'teresa'));

  // Get most recent diagnosis
  const latestResult = patientDiagnostics.length > 0 
    ? [...patientDiagnostics].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0] 
    : null;

  // Evaluation Wizard State (for applying test)
  const [currentStep, setCurrentStep] = useState(0); // 0 select patient, 1-6 domains, 7 notes & save
  
  // Dynamic temporary inputs for wizard
  const [wizardPatientName, setWizardPatientName] = useState(user.beneficiaryName || 'María Teresa Gómez');
  const [wizardPatientId, setWizardPatientId] = useState('21456001');
  const [wizardPatientAge, setWizardPatientAge] = useState(79);
  const [wizardAttentionMethod, setWizardAttentionMethod] = useState<'letters' | 'subtraction'>('subtraction');
  const [wizardComments, setWizardComments] = useState('');
  
  // Checkbox/scores state for each question
  const [scores, setScores] = useState({
    // Temporal (0-5)
    tempYear: true,
    tempSeason: true,
    tempMonth: true,
    tempDayNum: true,
    tempDayWeek: false,
    
    // Spatial (0-5)
    spacePlace: true,
    spaceFloor: true,
    spaceCity: true,
    spaceState: true,
    spaceCountry: true,
    
    // Registration (0-3)
    regWord1: true, // Balón
    regWord2: true, // Bandera
    regWord3: true, // Árbol
    
    // Attention (0-5)
    attentionScore: 4, // 0 to 5 slider/btns
    
    // Recall (0-3)
    recallWord1: true,
    recallWord2: false,
    recallWord3: true,
    
    // Language (0-9)
    langObject1: true, // Reloj (1)
    langObject2: true, // Lápiz/Bolígrafo (1)
    langRepeat: true,  // Ni sí ni no ni pero (1)
    langOrderStep1: true, // Coger papel (1)
    langOrderStep2: true, // Doblar (1)
    langOrderStep3: true, // Poner suelo (1)
    langReadExecute: true, // Cerrar ojos (1)
    langWriteSentence: false, // Escribir frase (1)
    langCopyDrawing: true, // Dibujar pentágonos (1)
  });

  // Calculate scores on the fly
  const calcTemporal = () => {
    return (scores.tempYear ? 1 : 0) + 
           (scores.tempSeason ? 1 : 0) + 
           (scores.tempMonth ? 1 : 0) + 
           (scores.tempDayNum ? 1 : 0) + 
           (scores.tempDayWeek ? 1 : 0);
  };

  const calcSpatial = () => {
    return (scores.spacePlace ? 1 : 0) + 
           (scores.spaceFloor ? 1 : 0) + 
           (scores.spaceCity ? 1 : 0) + 
           (scores.spaceState ? 1 : 0) + 
           (scores.spaceCountry ? 1 : 0);
  };

  const calcRegistration = () => {
    return (scores.regWord1 ? 1 : 0) + 
           (scores.regWord2 ? 1 : 0) + 
           (scores.regWord3 ? 1 : 0);
  };

  const calcRecall = () => {
    return (scores.recallWord1 ? 1 : 0) + 
           (scores.recallWord2 ? 1 : 0) + 
           (scores.recallWord3 ? 1 : 0);
  };

  const calcLanguage = () => {
    return (scores.langObject1 ? 1 : 0) + 
           (scores.langObject2 ? 1 : 0) + 
           (scores.langRepeat ? 1 : 0) + 
           (scores.langOrderStep1 ? 1 : 0) + 
           (scores.langOrderStep2 ? 1 : 0) + 
           (scores.langOrderStep3 ? 1 : 0) + 
           (scores.langReadExecute ? 1 : 0) + 
           (scores.langWriteSentence ? 1 : 0) + 
           (scores.langCopyDrawing ? 1 : 0);
  };

  const totalScore = calcTemporal() + calcSpatial() + calcRegistration() + scores.attentionScore + calcRecall() + calcLanguage();

  // Score classification helper
  const getCategoryForScore = (score: number) => {
    if (score >= 27) return 'Normal';
    if (score >= 24) return 'Leve';
    if (score >= 19) return 'Moderado';
    if (score >= 10) return 'Moderado-Severo';
    return 'Severo';
  };

  const handleSaveEvaluation = () => {
    const newAss: DiagnosticResult = {
      id: 'mmse_' + Date.now(),
      patientName: wizardPatientName,
      patientId: wizardPatientId,
      patientAge: Number(wizardPatientAge) || 79,
      date: new Date().toISOString().split('T')[0],
      professionalName: `${user.name} (Directivo Senda)`,
      scores: {
        temporal: calcTemporal(),
        spatial: calcSpatial(),
        registration: calcRegistration(),
        attention: scores.attentionScore,
        recall: calcRecall(),
        language: calcLanguage()
      },
      attentionMethod: wizardAttentionMethod,
      totalScore,
      category: getCategoryForScore(totalScore),
      comments: wizardComments || 'Diagnóstico inicial completado según pautas de exploración clínica Senda.'
    };

    // Update state & store
    const updated = [newAss, ...diagnostics];
    setDiagnostics(updated);
    localStorage.setItem('senda_mmse_evaluations', JSON.stringify(updated));
    setSelectedAssessment(newAss);
    
    // Reset and return
    setCurrentStep(0);
    setActiveSubTab('dashboard');
    
    // Alert nicely
    alert('¡Evaluación diagnóstica Mini-Mental guardada exitosamente en el sistema!');
  };

  const getInterpretationText = (cat: string) => {
    switch(cat) {
      case 'Normal':
        return 'Estado cognitivo dentro de los límites de normalidad para la edad del paciente. No reporta indicios de demencia.';
      case 'Leve':
        return 'Sutiles signos clínicos de sospecha de deterioro leve o afectación incipiente. Altamente receptivo a ejercicios de estimulación cognitiva regular.';
      case 'Moderado':
        return 'Deterioro Cognitivo de nivel Moderado. Requiere asistencia parcial estructurada diario y visitas periódicas del equipo de neuropsicología.';
      case 'Moderado-Severo':
        return 'Compromiso cognitivo relevante. Se recomienda supervisión permanente de actividades, adaptación espacial de seguridad y estimulación lúdica asistida.';
      case 'Severo':
        return 'Deterioro cognitivo de nivel severo. Requiere planes de cuidado de alta dependencia y acompañamiento permanente de cuidado clínico paliativo.';
      default:
        return '';
    }
  };

  // Get color styles for the clinical classifications
  const getCategoryStyles = (cat: string) => {
    switch (cat) {
      case 'Normal':
        return 'bg-[#E3F2FD] text-[#0D47A1] border-[#90CAF9]';
      case 'Leve':
        return 'bg-[#FFF3E0] text-[#E65100] border-[#FFE0B2]';
      case 'Moderado':
        return 'bg-[#FFF8E1] text-[#F57F17] border-[#FFE082]';
      case 'Moderado-Severo':
        return 'bg-[#FBE9E7] text-[#D84315] border-[#FFCCBC]';
      case 'Severo':
        return 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  // Get specific instructions for daily activities based on weak areas
  const getActivitiesForScores = (resObj: DiagnosticResult) => {
    const activities = [];
    
    if (resObj.scores.temporal < 4) {
      activities.push({
        domain: 'Orientación Temporal',
        suggested: 'Calendario de Pared Gigante',
        desc: 'Ubicar un almanaque llamativo en la sala donde tache individualmente cada mañana el día transcurrido. Leer juntos la portada del periódico de hoy.',
        benefit: 'Refuerza la conciencia del presente y el anclaje diario.'
      });
    }
    
    if (resObj.scores.spatial < 4) {
      activities.push({
        domain: 'Orientación Espacial',
        suggested: 'Rótulos Visuales del Hogar',
        desc: 'Colocar letreros con bonitas tipografías o iconos claros en las puertas críticas del hogar ("Baño", "Cocina", "Habitación"). Evitar reordenar mobiliario.',
        benefit: 'Disminuye la desorientación intracomunitaria y previene tropiezos.'
      });
    }

    if (resObj.scores.attention < 4) {
      activities.push({
        domain: 'Atención y Cálculo',
        suggested: 'Juegos Conteo de Granos o Sopa Numérica',
        desc: 'Contar frijoles en tandas de 10 en 10 o restar de manera lúdica con la cuenta del mercado. Resolver crucigramas lúdicos juntos.',
        benefit: 'Ejercita la memoria de trabajo y la atención sostenida.'
      });
    }

    if (resObj.scores.recall < 2) {
      activities.push({
        domain: 'Memoria de Recuerdo',
        suggested: 'Álbum Fotográfico Familiar Narrado',
        desc: 'Revisar fotos de bodas, viajes de juventud o seres queridos. Solicitar que narre la anécdota detrás de cada rostro para evocar recuerdos clave.',
        benefit: 'Estimula la memoria episódica a largo plazo y la autovaloración.'
      });
    }

    if (resObj.scores.language < 7) {
      activities.push({
        domain: 'Lenguaje y Praxis',
        suggested: 'Arteterapia y Lecturas Dinámicas',
        desc: 'Copia periódica de figuras geométricas básicas o pintura con pinceles. Lectura interactiva de pequeños poemas o refranes en voz alta.',
        benefit: 'Mantiene activas las habilidades motrices finas y la afluencia verbal.'
      });
    }

    // Default preventive activities if patient scored highly
    if (activities.length === 0) {
      activities.push({
        domain: 'Estimulación Preventiva General',
        suggested: 'Retos de Ajedrez Lúdico o Lectura Crítica',
        desc: 'Lectura activa de libros cortos seguida de resúmenes orales de un capítulo. Juegos de cartas estratégicos con familiares.',
        benefit: 'Mantiene la reserva cognitiva en niveles óptimos de longevidad activa.'
      });
    }

    return activities;
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Upper informative banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-gray-150 relative overflow-hidden text-left bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-secondary/5 via-white to-white">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1 select-none">
            <div className="flex items-center gap-2 text-[#1A3922]">
              <ClipboardCheck className="w-6 h-6 text-secondary" />
              <span className="font-mono text-xs font-bold uppercase tracking-widest bg-secondary/10 px-2.5 py-1 rounded-full">Mini-Mental Senda (MMSE)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-primary leading-tight">Valoración Cognitiva Sistemática</h2>
            <p className="text-xs sm:text-sm text-gray-500 max-w-2xl leading-relaxed">
              El Examen Cognoscitivo Mini-Mental es el estándar médico internacional que aplican los profesionales de Senda para medir la orientación, memoria inmediata, cálculo y funciones lingüísticas de las personas mayores colombianas.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2 pt-2 md:pt-0">
            <button 
              onClick={() => { setActiveSubTab('dashboard'); setSelectedAssessment(null); }}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                activeSubTab === 'dashboard' 
                  ? 'bg-primary text-white border-primary shadow-sm' 
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              📊 Cuadro General
            </button>
            <button 
              onClick={() => { setActiveSubTab('history'); setSelectedAssessment(null); }}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                activeSubTab === 'history' 
                  ? 'bg-primary text-white border-primary shadow-sm' 
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              📂 Historial de Visitas
            </button>
            <button 
              onClick={() => { setActiveSubTab('apply'); setCurrentStep(0); }}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold text-white shadow-md cursor-pointer transition-all ${
                activeSubTab === 'apply' 
                  ? 'bg-[#1A3922]' 
                  : 'bg-secondary hover:bg-[#ff8652]'
              }`}
            >
              📝 Iniciar Test de Valoración (MMSE)
            </button>
          </div>
        </div>
      </div>

      {/* DASHBOARD SUB-TAB */}
      {activeSubTab === 'dashboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
          
          {/* Left panel: General stats and history info */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Quick Metrics Card */}
            <div className="bg-white p-6 rounded-3xl border border-gray-150 space-y-5 shadow-xs">
              <h3 className="font-serif font-bold text-lg text-primary">Estado de Exploración</h3>
              
              {latestResult ? (
                <div className="space-y-4">
                  <div className="text-center p-5 bg-[#FDF5E6]/60 border border-secondary/15 rounded-2xl">
                    <span className="text-xs font-bold tracking-widest uppercase text-gray-400">Puntaje Reciente</span>
                    <div className="flex items-baseline justify-center gap-1.5 mt-1 select-none">
                      <span className="text-5xl font-black text-primary">{latestResult.totalScore}</span>
                      <span className="text-xl text-gray-400 font-bold">/30</span>
                    </div>
                    
                    <span className={`inline-block border text-[11px] font-black px-3.5 py-1.5 rounded-full mt-3 uppercase tracking-wider ${getCategoryStyles(latestResult.category)}`}>
                      Resultado: {latestResult.category}
                    </span>
                  </div>

                  <div className="space-y-3 Divide-y divide-gray-100 text-xs">
                    <div className="pt-2 flex justify-between">
                      <span className="text-gray-500 font-medium">Paciente Evaluado:</span>
                      <strong className="text-[#1A3922] font-extrabold">{latestResult.patientName}</strong>
                    </div>
                    <div className="pt-2 flex justify-between">
                      <span className="text-gray-500 font-medium">Edad:</span>
                      <strong className="text-gray-700">{latestResult.patientAge} años</strong>
                    </div>
                    <div className="pt-2 flex justify-between">
                      <span className="text-gray-500 font-medium">Fecha de Aplicación:</span>
                      <strong className="text-gray-700">{latestResult.date}</strong>
                    </div>
                    <div className="pt-2 flex flex-col gap-1">
                      <span className="text-gray-500 font-medium">Evaluador:</span>
                      <strong className="text-[#1A3922] text-[11px] leading-relaxed italic">{latestResult.professionalName}</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center bg-gray-50 rounded-2xl text-gray-400 space-y-2 border border-dashed border-gray-200">
                  <AlertCircle className="w-8 h-8 mx-auto text-gray-300" />
                  <p className="text-xs font-medium">No se han registrado evaluaciones Mini-Mental previas.</p>
                  <button 
                    onClick={() => { setActiveSubTab('apply'); setCurrentStep(0); }}
                    className="mt-2 text-xs font-bold text-secondary hover:underline cursor-pointer"
                  >
                    Aplicar primer test ahora →
                  </button>
                </div>
              )}
            </div>

            {/* Quick action to start test */}
            <div className="p-6 rounded-3xl border-2 border-dashed border-secondary/40 bg-secondary/5 space-y-3.5 shadow-xs text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary/15 text-secondary flex items-center justify-center text-lg select-none">
                  📝
                </div>
                <div>
                  <h3 className="font-serif font-extrabold text-sm text-primary">¿Desea iniciar el test?</h3>
                  <p className="text-[10.5px] text-gray-500">Evalúe el estado cognitivo en 5-10 minutos.</p>
                </div>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed font-sans">
                Consiste en un cuestionario dinámico de orientación temporal-espacial, registro inmediato de memoria, cálculo clínico, recuerdo de palabras y habilidades lingüísticas básicas.
              </p>
              <button
                onClick={() => { setActiveSubTab('apply'); setCurrentStep(0); }}
                className="w-full py-2.5 px-4 rounded-xl bg-secondary hover:bg-[#e66c38] text-white font-black text-xs transition-all uppercase tracking-wider text-center cursor-pointer shadow-sm flex items-center justify-center gap-1"
              >
                Comenzar Cuestionario <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Card: Escala de Valoración MMSE */}
            <div className="bg-white p-6 rounded-3xl border border-gray-150 space-y-4 shadow-xs">
              <h3 className="font-serif font-black text-sm text-primary flex items-center gap-2">
                <Award className="w-5 h-5 text-secondary" /> Escala de Valoración (MMSE)
              </h3>
              <p className="text-[11px] text-gray-500 leading-relaxed font-sans">
                Clasificación clínica estandarizada según el puntaje total obtenido (máximo de 30 puntos):
              </p>
              
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-50 border border-emerald-100">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                    <span className="font-semibold text-emerald-800">Normal (Sin deterioro)</span>
                  </div>
                  <span className="font-mono font-black text-emerald-950 bg-emerald-100/50 px-2 py-0.5 rounded">27 - 30 pts</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-orange-50 border border-orange-100">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                    <span className="font-semibold text-orange-850">Deterioro Leve</span>
                  </div>
                  <span className="font-mono font-black text-orange-955 bg-orange-100/50 px-2 py-0.5 rounded">24 - 26 pts</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-amber-50 border border-amber-100">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span className="font-semibold text-amber-800">Deterioro Moderado</span>
                  </div>
                  <span className="font-mono font-black text-amber-955 bg-amber-100/50 px-2 py-0.5 rounded">19 - 23 pts</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-pink-50 border border-pink-100">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-pink-505 bg-pink-500" />
                    <span className="font-semibold text-pink-800">Moderado - Severo</span>
                  </div>
                  <span className="font-mono font-black text-pink-955 bg-pink-100/30 px-2 py-0.5 rounded">10 - 18 pts</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-red-50 border border-red-200">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-600" />
                    <span className="font-semibold text-red-900">Deterioro Severo</span>
                  </div>
                  <span className="font-mono font-black text-red-955 bg-red-100/40 px-2 py-0.5 rounded">0 - 9 pts</span>
                </div>
              </div>
            </div>

            {/* Historical Progress Line chart (pure CSS representation) */}
            <div className="bg-white p-6 rounded-3xl border border-gray-150 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-lg text-primary">Tendencia Cognitiva</h3>
                <span className="text-[10px] uppercase font-mono font-bold text-[#1A3922] bg-[#1A3922]/5 px-2.5 py-1 rounded-full flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> Historial
                </span>
              </div>

              {patientDiagnostics.length > 1 ? (
                <div className="space-y-4">
                  {/* Visual Chart Bars line */}
                  <div className="pt-6 pb-2 px-3 bg-gray-50 border border-gray-100 rounded-2xl relative">
                    <div className="flex justify-between items-end h-28 relative">
                      
                      {/* Standard Grid line */}
                      <div className="absolute inset-x-0 bottom-6 border-b border-gray-200" />
                      <div className="absolute inset-x-0 bottom-18 border-b border-gray-100 border-dashed" />
                      <span className="absolute left-1 bottom-19 text-[8px] font-mono font-bold text-gray-400">Límite Normal (27 pts)</span>
                      
                      {[...patientDiagnostics]
                        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                        .map((dia, idx) => {
                          const heightPct = (dia.totalScore / 30) * 100;
                          return (
                            <div key={dia.id} className="flex flex-col items-center gap-2 flex-1 relative z-10 group">
                              <span className="text-xs font-black text-primary p-1 bg-white hover:bg-secondary rounded border border-gray-200 shadow-xs mb-1 min-w-[28px] text-center select-none group-hover:text-white group-hover:bg-[#1A3922] group-hover:border-transparent transition-colors">
                                {dia.totalScore}
                              </span>
                              <div className="w-2.5 sm:w-4 bg-[#1A3922]/20 group-hover:bg-[#1A3922]/30 rounded-t h-16 relative">
                                <div 
                                  style={{ height: `${heightPct}%` }}
                                  className={`absolute bottom-0 inset-x-0 rounded-t-sm transition-all ${
                                    dia.totalScore >= 27 ? 'bg-emerald-600' : 'bg-secondary'
                                  }`}
                                />
                              </div>
                              <span className="text-[9px] font-bold text-gray-400 truncate max-w-[50px]">{dia.date.split('-')[1]}/{dia.date.split('-')[2]}</span>
                            </div>
                          );
                        })
                      }
                    </div>
                  </div>
                  <p className="text-[10.5px] text-gray-500 leading-relaxed">
                    Las barras representan la evolución cronológica del adulto mayor en el test. Un incremento refleja resultados exitosos en las terapias especializadas.
                  </p>
                </div>
              ) : (
                <div className="p-5 text-center bg-gray-50 rounded-2xl text-gray-400 text-xs border border-dashed border-gray-200">
                  Se requieren al menos dos evaluaciones en el historial para trazar curvas de tendencia y estimar progresión clínica.
                </div>
              )}
            </div>

          </div>

          {/* Right panel: Domain breakdown & Personalized Treatment Activities */}
          <div className="lg:col-span-8 space-y-6">
            
            {latestResult ? (
              <>
                {/* Domain Performance Breakdown */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-150 space-y-6 shadow-xs">
                  <div className="border-b border-gray-100 pb-4">
                    <h3 className="font-serif font-black text-xl text-primary">Análisis Desglosado por Dominios</h3>
                    <p className="text-xs text-gray-400 mt-1">Comparativa de puntajes reales logrados frente a la puntuación máxima clínica.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Domain Card 1: Temporal */}
                    <div className="bg-[#1A3922]/3 p-4 rounded-2xl border border-[#1A3922]/10 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-primary flex items-center gap-1.5">
                          ⏰ Orientación Temporal
                        </span>
                        <span className="font-mono font-extrabold text-[#1a3922] bg-[#1A3922]/5 px-2 py-0.5 rounded-md">
                          {latestResult.scores.temporal} / 5 pts
                        </span>
                      </div>
                      <div className="w-full bg-white rounded-full h-2.5 overflow-hidden border border-gray-100">
                        <div 
                          className="bg-[#1A3922] h-full rounded-full transition-all"
                          style={{ width: `${(latestResult.scores.temporal / 5) * 100}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-gray-500 leading-normal">
                        Mide la autoconciencia de estación, año, mes, día y día corriente.
                      </p>
                    </div>

                    {/* Domain Card 2: Spatial */}
                    <div className="bg-[#1A3922]/3 p-4 rounded-2xl border border-[#1A3922]/10 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-primary flex items-center gap-1.5">
                          📍 Orientación Espacial
                        </span>
                        <span className="font-mono font-extrabold text-[#1a3922] bg-[#1A3922]/5 px-2 py-0.5 rounded-md">
                          {latestResult.scores.spatial} / 5 pts
                        </span>
                      </div>
                      <div className="w-full bg-white rounded-full h-2.5 overflow-hidden border border-gray-100">
                        <div 
                          className="bg-[#1A3922] h-full rounded-full transition-all"
                          style={{ width: `${(latestResult.scores.spatial / 5) * 100}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-gray-500 leading-normal">
                        Mide orientación en su entorno inmediato (lugar exacto, piso, ciudad, país).
                      </p>
                    </div>

                    {/* Domain Card 3: Registration */}
                    <div className="bg-[#1A3922]/3 p-4 rounded-2xl border border-[#1A3922]/10 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-primary flex items-center gap-1.5">
                          📥 Fijación / Registro
                        </span>
                        <span className="font-mono font-extrabold text-[#1a3922] bg-[#1A3922]/5 px-2 py-0.5 rounded-md">
                          {latestResult.scores.registration} / 3 pts
                        </span>
                      </div>
                      <div className="w-full bg-white rounded-full h-2.5 overflow-hidden border border-gray-100">
                        <div 
                          className="bg-secondary h-full rounded-full transition-all"
                          style={{ width: `${(latestResult.scores.registration / 3) * 100}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-gray-500 leading-normal">
                        Evalúa la fijación de nuevas palabras ante repetición sonora instantánea.
                      </p>
                    </div>

                    {/* Domain Card 4: Attention */}
                    <div className="bg-[#1A3922]/3 p-4 rounded-2xl border border-[#1A3922]/10 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-primary flex items-center gap-1.5">
                          🧮 Atención y Cálculo
                        </span>
                        <span className="font-mono font-extrabold text-[#1a3922] bg-[#1A3922]/5 px-2 py-0.5 rounded-md">
                          {latestResult.scores.attention} / 5 pts
                        </span>
                      </div>
                      <div className="w-full bg-white rounded-full h-2.5 overflow-hidden border border-gray-100">
                        <div 
                          className="bg-secondary h-full rounded-full transition-all"
                          style={{ width: `${(latestResult.scores.attention / 5) * 100}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-gray-500 leading-normal">
                        Mide agilidad numérica (restas de 7) o deletreo inverso.
                      </p>
                    </div>

                    {/* Domain Card 5: Recall */}
                    <div className="bg-[#1A3922]/3 p-4 rounded-2xl border border-[#1A3922]/10 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-primary flex items-center gap-1.5">
                          🧠 Recuerdo Diferido
                        </span>
                        <span className="font-mono font-extrabold text-[#1a3922] bg-[#1A3922]/5 px-2 py-0.5 rounded-md">
                          {latestResult.scores.recall} / 3 pts
                        </span>
                      </div>
                      <div className="w-full bg-white rounded-full h-2.5 overflow-hidden border border-gray-100">
                        <div 
                          className="bg-[#1A3922] h-full rounded-full transition-all"
                          style={{ width: `${(latestResult.scores.recall / 3) * 100}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-gray-500 leading-normal">
                        Analiza memoria reciente para evocar palabras tras un distractor cognitivo.
                      </p>
                    </div>

                    {/* Domain Card 6: Language / Praxis */}
                    <div className="bg-[#1A3922]/3 p-4 rounded-2xl border border-[#1A3922]/10 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-primary flex items-center gap-1.5">
                          🗣️ Lenguaje y Praxis
                        </span>
                        <span className="font-mono font-extrabold text-[#1a3922] bg-[#1A3922]/5 px-2 py-0.5 rounded-md">
                          {latestResult.scores.language} / 9 pts
                        </span>
                      </div>
                      <div className="w-full bg-white rounded-full h-2.5 overflow-hidden border border-gray-100">
                        <div 
                          className="bg-[#1A3922] h-full rounded-full transition-all"
                          style={{ width: `${(latestResult.scores.language / 9) * 100}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-gray-500 leading-normal">
                        Suma denominación, repetir frases, seguir órdenes de 3 pasos y dibujo espacial.
                      </p>
                    </div>

                  </div>

                  {/* Therapist comments card */}
                  {latestResult.comments && (
                    <div className="bg-amber-50/50 p-5 rounded-2xl border border-amber-200 mt-4">
                      <h4 className="text-xs font-bold uppercase text-amber-800 tracking-wide mb-1 flex items-center gap-1.5">
                        <FileText className="w-4 h-4" /> Observaciones Clínicas del Especialista
                      </h4>
                      <p className="text-xs text-[#1A3922] italic font-medium leading-relaxed">
                        "{latestResult.comments}"
                      </p>
                    </div>
                  )}
                </div>

                {/* Personalized Treatment Activities Plan */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-150 space-y-5 shadow-xs">
                  <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                    <BrainCircuit className="w-6 h-6 text-secondary" />
                    <div>
                      <h3 className="font-serif font-black text-xl text-primary">Plan de Estimulación Personalizado Senda</h3>
                      <p className="text-xs text-gray-400">Recomendaciones diseñadas clínicamente en base a las áreas de menor rendimiento cognitivo.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {getActivitiesForScores(latestResult).map((act, index) => (
                      <div 
                        key={index} 
                        className="p-5 rounded-2xl bg-[#FDF5E6]/40 border border-secondary/10 flex flex-col md:flex-row gap-4 items-start"
                      >
                        <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                        <div className="space-y-1.5 flex-1 text-left">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] uppercase font-mono font-bold bg-[#1A3922] text-white px-2 py-0.5 rounded">
                              Foco: {act.domain}
                            </span>
                            <span className="text-xs font-bold text-gray-800">
                              Actividad: <strong className="text-secondary font-black underline">{act.suggested}</strong>
                            </span>
                          </div>
                          
                          <p className="text-xs text-gray-600 leading-relaxed">
                            {act.desc}
                          </p>
                          <div className="text-[10px] text-gray-500 font-mono italic">
                            🎯 Beneficio esperado: {act.benefit}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {latestResult.category !== 'Normal' && (
                    <div className="bg-[#1A3922] p-6 rounded-2xl text-white flex flex-col md:flex-row gap-5 items-center justify-between">
                      <div className="space-y-1.5 text-center md:text-left">
                        <h4 className="font-serif font-extrabold text-white text-base">¿Desea profundizar en la estimulación de su familiar?</h4>
                        <p className="text-xs text-white/85 max-w-xl leading-relaxed">
                          Nuestros terapistas ocupacionales y profesionales especializados programan agendas diarias focalizadas en neuropsicología y ejercicios según el MMSE.
                        </p>
                      </div>
                      <a
                        href="https://wa.me/573002295920?text=Hola%20Senda%2C%20le%C3%AD%20el%20diagn%C3%B3stico%20de%20Mini-Mental%20y%20me%20gustar%C3%ADa%20agendar%20terapias%20cognitivas%20personalizadas."
                        target="_blank"
                        rel="noreferrer"
                        className="bg-secondary hover:bg-[#ff8652] whitespace-nowrap text-white font-bold text-xs py-3 px-6 rounded-full transition-all active:scale-95 shadow-sm uppercase tracking-wider"
                      >
                        Solicitar Acompañante Especializado
                      </a>
                    </div>
                  )}

                </div>
              </>
            ) : (
              <div className="bg-white p-12 text-center rounded-3xl border border-gray-150 text-gray-400 space-y-3">
                <ClipboardCheck className="w-12 h-12 text-gray-300 mx-auto" />
                <h4 className="text-lg font-bold text-primary">No hay suficiente información</h4>
                <p className="text-xs max-w-sm mx-auto leading-relaxed">
                  Realice una consulta de valoración inicial para que la terapeuta pueda levantar e interpretar este cuadro de rendimiento por áreas.
                </p>
              </div>
            )}

          </div>

        </div>
      )}

      {/* HISTORY TABLE SUB-TAB */}
      {activeSubTab === 'history' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-150 shadow-xs text-left space-y-6">
          <div className="border-b border-gray-100 pb-4">
            <h3 className="font-serif font-black text-xl text-primary">Visitas de Valoración y Exámenes MMSE</h3>
            <p className="text-xs text-gray-400 mt-1">Exploraciones clínico-neurológicas guardadas en el sistema para control histórico.</p>
          </div>

          {patientDiagnostics.length === 0 ? (
            <div className="p-12 text-center text-gray-400 space-y-3 bg-gray-50 rounded-2xl">
              <ClipboardCheck className="w-12 h-12 mx-auto text-gray-300" />
              <p className="text-xs">No se encontraron expedientes históricos.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-100">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 uppercase tracking-widest font-bold font-mono text-[9px] border-b border-gray-100">
                    <th className="p-4">Ficha de Evaluación</th>
                    <th className="p-4">Paciente</th>
                    <th className="p-4">Fecha</th>
                    <th className="p-4">Puntaje MMSE</th>
                    <th className="p-4">Categoría Clínica</th>
                    <th className="p-4 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {patientDiagnostics.map((as) => (
                    <tr key={as.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 font-bold text-primary">
                        Ficha #{as.id.replace('mmse_', '').substring(0, 6)}
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-gray-800">{as.patientName}</div>
                        <div className="text-[10px] text-gray-400">C.C. {as.patientId} • {as.patientAge} años</div>
                      </td>
                      <td className="p-4 text-gray-600 font-medium">
                        {as.date}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1 font-black text-[#1A3922] text-sm">
                          <span>{as.totalScore}</span>
                          <span className="text-[10px] text-gray-400 font-bold">/30 pts</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-block text-[10px] font-black px-2.5 py-1 rounded-full border ${getCategoryStyles(as.category)}`}>
                          {as.category}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => { setSelectedAssessment(as); setActiveSubTab('dashboard'); }}
                          className="text-secondary hover:text-[#ff8652] font-black underline cursor-pointer hover:scale-102 transition-transform"
                        >
                          Ver Diagnóstico Completo →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* WIZARD: APPLY TEST */}
      {activeSubTab === 'apply' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-150 shadow-xs text-left max-w-4xl mx-auto space-y-6">
          
          {/* Header Step indicators */}
          <div className="border-b border-gray-100 pb-5">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-gray-400 mb-2">
              <span>EXPLORACIÓN COGNITIVA EN CURSO</span>
              <span className="text-secondary bg-secondary/10 px-2.5 py-1 rounded-full">Paso {currentStep + 1} de 8</span>
            </div>
            
            <h3 className="font-serif font-black text-xl text-primary flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-secondary" />
              {currentStep === 0 && "Ficha Técnica del Evaluado"}
              {currentStep === 1 && "Sección 1: Orientación Temporal"}
              {currentStep === 2 && "Sección 2: Orientación Espacial"}
              {currentStep === 3 && "Sección 3: Fijación / Registro Memoria"}
              {currentStep === 4 && "Sección 4: Atención & Operaciones"}
              {currentStep === 5 && "Sección 5: Recuerdo Diferido (3 palabras)"}
              {currentStep === 6 && "Sección 6: Lenguaje, Repetición & Praxis"}
              {currentStep === 7 && "Observaciones de la Visita y Guardar"}
            </h3>

            {/* Micro Steps visual dots */}
            <div className="flex gap-1.5 mt-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`flex-1 h-1.5 rounded-full transition-all ${
                    i <= currentStep ? 'bg-[#1A3922]' : 'bg-gray-150'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="min-h-[220px]">
            
            {/* Step 0: Patient Selection */}
            {currentStep === 0 && (
              <div className="space-y-4 animate-fade-in text-xs max-w-xl">
                <p className="text-gray-500 leading-relaxed mb-2">
                  Complete los datos de la ficha clínica del mayor para asociar el diagnóstico de forma permanente en el historial del expediente de Senda.
                </p>
                <div className="space-y-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-gray-700">Nombre Completo del Mayor:</label>
                    <input 
                      type="text" 
                      value={wizardPatientName} 
                      onChange={(e) => setWizardPatientName(e.target.value)}
                      className="min-h-[44px] px-3.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A3922]"
                      placeholder="Ej. María Teresa Gómez"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-gray-700">Cédula del Paciente:</label>
                      <input 
                        type="text" 
                        value={wizardPatientId} 
                        onChange={(e) => setWizardPatientId(e.target.value)}
                        className="min-h-[44px] px-3.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A3922]"
                        placeholder="C.C 21456001"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-gray-700">Edad:</label>
                      <input 
                        type="number" 
                        value={wizardPatientAge} 
                        onChange={(e) => setWizardPatientAge(Number(e.target.value))}
                        className="min-h-[44px] px-3.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A3922]"
                        placeholder="79"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Temporal */}
            {currentStep === 1 && (
              <div className="space-y-4 animate-fade-in text-xs">
                <div className="bg-gray-50 p-4 border border-gray-150 rounded-2xl mb-3">
                  <p className="font-bold text-[#1A3922] text-xs">Pauta de Aplicación Oficial:</p>
                  <p className="text-gray-500 italic leading-relaxed mt-1">
                    Pregunte al paciente: "¿Qué día estamos hoy?" Si es necesario, explore puntualmente cada aspecto. Otorgue 1 punto por cada respuesta acertada de inmediato.
                  </p>
                </div>

                <div className="space-y-3 max-w-md">
                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.tempYear} 
                      onChange={(e) => setScores({ ...scores, tempYear: e.target.checked })}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div>
                      <div className="font-bold text-gray-800">¿Reconoce el Año actual? (2026)</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.tempSeason} 
                      onChange={(e) => setScores({...scores, tempSeason: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div>
                      <div className="font-bold text-gray-800">¿Identifica la Estación del año? (Invierno/Verano o Clima actual)</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.tempMonth} 
                      onChange={(e) => setScores({...scores, tempMonth: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div>
                      <div className="font-bold text-gray-800">¿Indica el Mes corriente de forma exacta?</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.tempDayNum} 
                      onChange={(e) => setScores({...scores, tempDayNum: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div>
                      <div className="font-bold text-gray-800">¿Sabe el Día numérico del mes?</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.tempDayWeek} 
                      onChange={(e) => setScores({...scores, tempDayWeek: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div>
                      <div className="font-bold text-gray-800">¿Conoce qué Día de la semana es hoy?</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Step 2: Spatial */}
            {currentStep === 2 && (
              <div className="space-y-4 animate-fade-in text-xs">
                <div className="bg-gray-50 p-4 border border-gray-150 rounded-2xl mb-3">
                  <p className="font-bold text-[#1A3922] text-xs">Pauta de Aplicación Oficial:</p>
                  <p className="text-gray-500 italic leading-relaxed mt-1">
                    Pregunte al paciente: "¿Dónde nos encontramos ahora?" Explore detalladamente cada nivel geográfico / institucional.
                  </p>
                </div>

                <div className="space-y-3 max-w-md">
                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.spacePlace} 
                      onChange={(e) => setScores({ ...scores, spacePlace: e.target.checked })}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div>
                      <div className="font-bold text-gray-800">¿Establece el Lugar físico exacto? (Hospital, Hogar, Consulta)</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.spaceFloor} 
                      onChange={(e) => setScores({...scores, spaceFloor: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div>
                      <div className="font-bold text-gray-800">¿Conoce el Piso, Planta o Habitación donde se encuentra?</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.spaceCity} 
                      onChange={(e) => setScores({...scores, spaceCity: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div>
                      <div className="font-bold text-gray-800">¿Reconoce la Ciudad / Municipio actual? (Medellín/Bogotá/Cali, etc.)</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.spaceState} 
                      onChange={(e) => setScores({...scores, spaceState: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div>
                      <div className="font-bold text-gray-800">¿Reconoce el Departamento o Provincia actual? (Antioquia/Cundinamarca, etc.)</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.spaceCountry} 
                      onChange={(e) => setScores({...scores, spaceCountry: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div>
                      <div className="font-bold text-gray-800">¿Sabe el País corriente? (Colombia)</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Step 3: Registration */}
            {currentStep === 3 && (
              <div className="space-y-4 animate-fade-in text-xs">
                <div className="bg-gray-50 p-4 border border-gray-150 rounded-2xl mb-3">
                  <p className="font-bold text-[#1A3922] text-xs">Pauta de Aplicación Oficial (Registro inmediato):</p>
                  <p className="text-gray-500 italic leading-relaxed mt-1 border-l-2 border-secondary/40 pl-3">
                    Diga pausadamente (una por segundo) las tres palabras: <strong>Balón, Bandera, Árbol</strong>. Luego, pídale al paciente que las repita de inmediato. Otorgue 1 punto por cada palabra repetida de forma correcta en el primer ensayo. Se puede repetir hasta 6 veces hasta que las aprenda para medirlas luego.
                  </p>
                </div>

                <div className="space-y-3 max-w-md">
                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.regWord1} 
                      onChange={(e) => setScores({ ...scores, regWord1: e.target.checked })}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div className="flex-1">
                      <div className="font-bold text-gray-800">¿Repite la palabra: "Balón"?</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.regWord2} 
                      onChange={(e) => setScores({...scores, regWord2: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div className="flex-1">
                      <div className="font-bold text-gray-800">¿Repite la palabra: "Bandera"?</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.regWord3} 
                      onChange={(e) => setScores({...scores, regWord3: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div className="flex-1">
                      <div className="font-bold text-gray-800">¿Repite la palabra: "Árbol"?</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Step 4: Attention and Calculation */}
            {currentStep === 4 && (
              <div className="space-y-4 animate-fade-in text-xs">
                <div className="space-y-3 bg-gray-50 p-4 border border-gray-150 rounded-2xl mb-3">
                  <p className="font-bold text-[#1A3922] text-xs">Pauta de Atención y Cálculo (Máx 5 pts):</p>
                  <p className="text-gray-500 italic leading-relaxed leading-normal">
                    Elija un método preferente según las características del paciente:
                  </p>
                  
                  <div className="flex gap-4 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#1A3922]">
                      <input 
                        type="radio" 
                        name="attentionMethod"
                        checked={wizardAttentionMethod === 'subtraction'} 
                        onChange={() => setWizardAttentionMethod('subtraction')}
                        className="accent-secondary w-4 h-4"
                      />
                      <span>A: Restar 7 consecutivamente (100-7...)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-700">
                      <input 
                        type="radio" 
                        name="attentionMethod"
                        checked={wizardAttentionMethod === 'letters'} 
                        onChange={() => setWizardAttentionMethod('letters')}
                        className="accent-secondary w-4 h-4"
                      />
                      <span>B: Deletrear "MUNDO" al revés</span>
                    </label>
                  </div>
                </div>

                <div className="p-5 border border-gray-150 rounded-2xl max-w-md space-y-4">
                  {wizardAttentionMethod === 'subtraction' ? (
                    <div>
                      <p className="font-bold text-gray-700 mb-1">Cálculo por restas consecutivas:</p>
                      <p className="text-[11px] text-gray-500 leading-normal mb-3">
                        Pida restar 7 de 100 sucesivamente: <strong>93, 86, 79, 72, 65</strong>. Detenga la serie tras 5 restas. Otorgue 1 punto por cada sustracción correcta.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-bold text-gray-700 mb-1">Deletreo inverso de la palabra "MUNDO":</p>
                      <p className="text-[11px] text-gray-500 leading-normal mb-3">
                        Pida deletrear la palabra "MUNDO" de atrás hacia adelante: <strong>O-D-N-U-M</strong>. Valore 1 punto por cada letra posicionada de forma correcta.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col gap-2">
                    <span className="font-bold text-primary">Puntuación de Atención Otorgada:</span>
                    <div className="flex gap-2">
                      {[0, 1, 2, 3, 4, 5].map((num) => (
                        <button 
                          key={num}
                          type="button" 
                          onClick={() => setScores({...scores, attentionScore: num})}
                          className={`flex-1 min-h-[44px] rounded-xl font-mono text-xs font-black border transition-all cursor-pointer ${
                            scores.attentionScore === num 
                              ? 'bg-secondary text-white border-transparent shadow-md scale-105' 
                              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          {num} pt{num !== 1 && 's'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Delayed Recall */}
            {currentStep === 5 && (
              <div className="space-y-4 animate-fade-in text-xs">
                <div className="bg-gray-50 p-4 border border-gray-150 rounded-2xl mb-3">
                  <p className="font-bold text-[#1A3922] text-xs">Pauta de Recuerdo Diferido (Evocación libre):</p>
                  <p className="text-gray-500 italic leading-relaxed mt-1">
                    Pregunte al paciente: "¿Se acuerda de las tres palabras que antes le di para recordar?" No otorgue pistas iniciales para calificar. Ponga un check por cada palabra correcta.
                  </p>
                </div>

                <div className="space-y-3 max-w-md">
                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.recallWord1} 
                      onChange={(e) => setScores({ ...scores, recallWord1: e.target.checked })}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div className="flex-1">
                      <div className="font-bold text-gray-800">Recuerda: "Balón"</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.recallWord2} 
                      onChange={(e) => setScores({...scores, recallWord2: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div className="flex-1">
                      <div className="font-bold text-gray-800">Recuerda: "Bandera"</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 border border-gray-150 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={scores.recallWord3} 
                      onChange={(e) => setScores({...scores, recallWord3: e.target.checked})}
                      className="w-4.5 h-4.5 accent-secondary"
                    />
                    <div className="flex-1">
                      <div className="font-bold text-gray-800">Recuerda: "Árbol"</div>
                      <div className="text-[10px] text-gray-400">1 punto de acierto</div>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Step 6: Language / Praxis */}
            {currentStep === 6 && (
              <div className="space-y-4 animate-fade-in text-xs max-h-[420px] overflow-y-auto pr-2">
                <div className="bg-gray-50 p-3 border border-gray-150 rounded-2xl mb-1">
                  <p className="font-bold text-[#1A3922] text-[11px]">Sección de Lenguaje, Repetición y Praxis Dinámica (Máx 9 pts):</p>
                  <p className="text-gray-400 italic text-[10px] leading-relaxed mt-0.5">
                    Ejecute cada pauta minuciosamente y otorgue el punto correspondiente tras la demostración.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  
                  {/* Item 1: Denominación Reloj */}
                  <label className="flex items-start gap-2.5 p-3 border border-gray-150 rounded-xl hover:bg-gray-50 cursor-pointer text-left">
                    <input 
                      type="checkbox" 
                      checked={scores.langObject1}
                      onChange={(e) => setScores({...scores, langObject1: e.target.checked})}
                      className="w-4 h-4 accent-secondary mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-[#1A3922] block text-[11px]">Reloj (Denominar)</span>
                      <p className="text-[10px] text-gray-500 line-clamp-2">Muestre un reloj de pulsera e invite a nombrarlo.</p>
                    </div>
                  </label>

                  {/* Item 2: Denominación Lápiz */}
                  <label className="flex items-start gap-2.5 p-3 border border-gray-150 rounded-xl hover:bg-gray-50 cursor-pointer text-left">
                    <input 
                      type="checkbox" 
                      checked={scores.langObject2}
                      onChange={(e) => setScores({...scores, langObject2: e.target.checked})}
                      className="w-4 h-4 accent-secondary mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-[#1A3922] block text-[11px]">Lápiz / Lapicero (Denominar)</span>
                      <p className="text-[10px] text-gray-500 line-clamp-2">Muestre un bolígrafo y solicite el nombre.</p>
                    </div>
                  </label>

                  {/* Item 3: Repetición Frase */}
                  <label className="flex items-start gap-2.5 p-3 border border-gray-150 rounded-xl hover:bg-gray-50 cursor-pointer text-left">
                    <input 
                      type="checkbox" 
                      checked={scores.langRepeat}
                      onChange={(e) => setScores({...scores, langRepeat: e.target.checked})}
                      className="w-4 h-4 accent-secondary mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-[#1A3922] block text-[11px]">Repetición de Frase</span>
                      <p className="text-[10px] text-gray-500 line-clamp-2">Pida: "Repita la frase: Ni sí, ni no, ni pero".</p>
                    </div>
                  </label>

                  {/* Item 4: Órdenes Paso 1 */}
                  <label className="flex items-start gap-2.5 p-3 border border-gray-150 rounded-xl hover:bg-gray-50 cursor-pointer text-left">
                    <input 
                      type="checkbox" 
                      checked={scores.langOrderStep1}
                      onChange={(e) => setScores({...scores, langOrderStep1: e.target.checked})}
                      className="w-4 h-4 accent-secondary mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-gray-800 block text-[11px]">Orden Paso 1: Coger papel</span>
                      <p className="text-[10px] text-gray-500 line-clamp-2">Coger la hoja con la mano derecha libre.</p>
                    </div>
                  </label>

                  {/* Item 5: Órdenes Paso 2 */}
                  <label className="flex items-start gap-2.5 p-3 border border-gray-150 rounded-xl hover:bg-gray-50 cursor-pointer text-left">
                    <input 
                      type="checkbox" 
                      checked={scores.langOrderStep2}
                      onChange={(e) => setScores({...scores, langOrderStep2: e.target.checked})}
                      className="w-4 h-4 accent-secondary mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-gray-800 block text-[11px]">Orden Paso 2: Doblar papel</span>
                      <p className="text-[10px] text-gray-500 line-clamp-2">Doblar la hoja exactamente por la mitad.</p>
                    </div>
                  </label>

                  {/* Item 6: Órdenes Paso 3 */}
                  <label className="flex items-start gap-2.5 p-3 border border-gray-150 rounded-xl hover:bg-gray-50 cursor-pointer text-left">
                    <input 
                      type="checkbox" 
                      checked={scores.langOrderStep3}
                      onChange={(e) => setScores({...scores, langOrderStep3: e.target.checked})}
                      className="w-4 h-4 accent-secondary mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-gray-800 block text-[11px]">Orden Paso 3: Colocar en suelo</span>
                      <p className="text-[10px] text-gray-500 line-clamp-2">Colocar el papel doblado en el suelo.</p>
                    </div>
                  </label>

                  {/* Item 7: Lectura y Ejecución */}
                  <label className="flex items-start gap-2.5 p-3 border border-gray-150 rounded-xl hover:bg-gray-50 cursor-pointer text-left">
                    <input 
                      type="checkbox" 
                      checked={scores.langReadExecute}
                      onChange={(e) => setScores({...scores, langReadExecute: e.target.checked})}
                      className="w-4 h-4 accent-secondary mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-[#1A3922] block text-[11px]">Lectura y Acción</span>
                      <p className="text-[10px] text-gray-500 line-clamp-2">Muestre el cartel "CIERRE LOS OJOS" y pídale que actúe.</p>
                    </div>
                  </label>

                  {/* Item 8: Escritura Oración */}
                  <label className="flex items-start gap-2.5 p-3 border border-gray-150 rounded-xl hover:bg-gray-50 cursor-pointer text-left">
                    <input 
                      type="checkbox" 
                      checked={scores.langWriteSentence}
                      onChange={(e) => setScores({...scores, langWriteSentence: e.target.checked})}
                      className="w-4 h-4 accent-secondary mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-[#1A3922] block text-[11px]">Escribir Oración</span>
                      <p className="text-[10px] text-gray-500 line-clamp-2">Escribir frase completa voluntariamente (sujeto y verbo).</p>
                    </div>
                  </label>

                  {/* Item 9: Copiar pentágonos */}
                  <label className="flex items-start gap-2.5 p-3 border border-gray-150 rounded-xl hover:bg-gray-50 cursor-pointer text-left col-span-1 md:col-span-2">
                    <input 
                      type="checkbox" 
                      checked={scores.langCopyDrawing}
                      onChange={(e) => setScores({...scores, langCopyDrawing: e.target.checked})}
                      className="w-4 h-4 accent-secondary mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-secondary block text-[11px]">Copia de Pentágonos Cruzados dibujo</span>
                      <p className="text-[10px] text-gray-500 line-clamp-2">
                        Debe dibujar a mano alzada dos figuras de 5 lados intersecadas, donde el cruce forme obligatoriamente un paralelogramo de 4 lados.
                      </p>
                    </div>
                  </label>

                </div>

              </div>
            )}

            {/* Step 7: Comments & Pre-save summary */}
            {currentStep === 7 && (
              <div className="space-y-4 animate-fade-in text-xs grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="space-y-3.5">
                  <h4 className="font-serif font-bold text-sm text-primary">Análisis Resumido Inmediato</h4>
                  
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-150 space-y-3.5">
                    <div className="flex justify-between font-mono font-bold text-gray-500">
                      <span>Puntaje Calculado:</span>
                      <strong className="text-primary text-base">{totalScore} / 30 Puntos</strong>
                    </div>

                    <div className="flex justify-between font-mono font-bold text-gray-500">
                      <span>Clasificación Cognitiva:</span>
                      <strong className="text-secondary uppercase">{getCategoryForScore(totalScore)}</strong>
                    </div>

                    <div className="pt-2.5 border-t border-gray-200 text-gray-650 leading-relaxed text-[11px]">
                      <strong>Resumen de interpretación:</strong> {getInterpretationText(getCategoryForScore(totalScore))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-gray-750">Firma del Evaluador / Profesional Senda:</label>
                    <div className="p-3 bg-gray-100/50 text-[#1A3922] font-mono italic text-[11px] rounded-xl border border-gray-200">
                      ✍️ {user.name} • {user.role === 'admin' ? 'Directiva Médica Senda' : 'Evaluador Clinico / Familiar'}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-bold text-gray-700">Observaciones Narrativas y Consejos:</label>
                  <textarea 
                    value={wizardComments}
                    onChange={(e) => setWizardComments(e.target.value)}
                    rows={7}
                    placeholder="Escriba comentarios sobre la conducta o factores que hayan podido sesgar el resultado (p. ej. baja agudeza visual, cansancio físico, audición reducida, etc.)."
                    className="p-3.5 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#1A3922] bg-gray-50 focus:bg-white leading-relaxed resize-none text-[11px] h-full"
                  />
                </div>

              </div>
            )}

          </div>

          {/* Navigation drawer inside wizard */}
          <div className="pt-5 border-t border-gray-100 flex items-center justify-between">
            <button
              onClick={() => {
                if (currentStep > 0) {
                  setCurrentStep(currentStep - 1);
                } else {
                  setActiveSubTab('dashboard');
                }
              }}
              className="px-5 py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 font-bold text-xs text-gray-700 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{currentStep === 0 ? "Cancelar" : "Anterior"}</span>
            </button>

            {/* Sum Indicator */}
            {currentStep > 0 && currentStep < 7 && (
              <div className="hidden sm:flex items-center gap-1 text-gray-400 font-mono text-xs font-bold bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                <span>Puntaje Parcial:</span>
                <strong className="text-secondary font-black">{totalScore} / 30</strong>
              </div>
            )}

            {currentStep < 7 ? (
              <button
                onClick={() => {
                  if (currentStep === 0 && !wizardPatientName.trim()) {
                    alert('Por favor introduzca el nombre del mayor.');
                    return;
                  }
                  setCurrentStep(currentStep + 1);
                }}
                className="px-6 py-3 rounded-2xl bg-secondary hover:bg-tertiary text-white font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <span>Avanzar</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSaveEvaluation}
                className="px-6 py-3 rounded-2xl bg-[#1A3922] hover:bg-[#122818] text-white font-bold text-[13px] transition-all flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <Save className="w-4.5 h-4.5 text-secondary animate-pulse" />
                <span>Guardar y Publicar en Expediente</span>
              </button>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
