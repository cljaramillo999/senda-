import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  Clock, 
  User, 
  Mail, 
  Calendar, 
  Check, 
  CheckCircle, 
  AlertCircle, 
  Bot, 
  Trash2,
  ChevronRight,
  ExternalLink,
  PartyPopper
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SendaAppointment, ServiceType, UserProfile } from '../types';
import { SENDA_SERVICES, CARE_PROFESSIONALS } from '../data';

interface AsistenteTabProps {
  userId: string;
  user: UserProfile | null;
  onAddAppointment: (appointment: SendaAppointment) => void;
  onNavigateToTab: (tab: 'inicio' | 'servicios' | 'agenda' | 'perfil') => void;
  onOpenMailbox: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  systemAlert?: boolean;
}

export default function AsistenteTab({
  userId,
  user,
  onAddAppointment,
  onNavigateToTab,
  onOpenMailbox
}: AsistenteTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [usingRealAI, setUsingRealAI] = useState<boolean | null>(null);

  const [professionalsList] = useState(() => {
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

  // High-fidelity rule-based state machine values for development fallback
  const [flowState, setFlowState] = useState<'INITIAL' | 'ASK_EMAIL' | 'ASK_DATE_TIME' | 'ASK_CONFIRM' | 'COMPLETED'>('INITIAL');
  const [collectedData, setCollectedData] = useState({
    nombre: '',
    correo: '',
    fechaHora: '',
    servicioDeseado: 'Acompañamiento y Estimulación Senda'
  });

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Initial welcome dialog setup
  useEffect(() => {
    // Check if there are saved chat messages to preserve state
    const saved = localStorage.getItem('senda_assistant_chat');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setMessages(parsed.messages || []);
        setFlowState(parsed.flowState || 'INITIAL');
        setCollectedData(parsed.collectedData || { nombre: '', correo: '', fechaHora: '', servicioDeseado: 'Acompañamiento y Estimulación Senda' });
        setUsingRealAI(parsed.usingRealAI);
        return;
      } catch (e) {
        console.error("Error reading saved assistant chat state", e);
      }
    }

    // Set default initial greeting if empty
    const initialName = user?.name || '';
    const initialGreeting = initialName
      ? `¡Hola, ${initialName}! Soy tu asistente virtual de Senda. Estoy aquí para acompañarte y agilizar tu proceso de reservas de cuidado inteligente. Para coordinar, mi objetivo es recopilar tu nombre completo, correo electrónico y la fecha/hora deseada para tu cita.\n\nVeo que estás registrado como **${initialName}**. ¿Deseas agendar una reserva con este nombre, o prefieres indicarme otro nombre de contacto?`
      : '¡Hola! Soy tu asistente virtual de Senda. Estoy aquí para acompañarte y agilizar tus procesos de reservas de cuidado inteligente del adulto mayor.\n\nPara iniciar tu agendamiento, ¿me podrías indicar cuál es tu **nombre completo**?';

    setMessages([
      {
        id: 'welcome_1',
        role: 'assistant',
        text: initialGreeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    if (user?.name) {
      setCollectedData(prev => ({ ...prev, nombre: user.name }));
      setFlowState('ASK_EMAIL');
    }
  }, [user]);

  // Persist chat messages to localStorage to maintain states
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('senda_assistant_chat', JSON.stringify({
        messages,
        flowState,
        collectedData,
        usingRealAI
      }));
    }
  }, [messages, flowState, collectedData, usingRealAI]);

  // Auto scroll logic
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Main dispatcher for submitting appointment via collected details
  const enviarCorreoConfirmacion = (nombre: string, correo: string, fechaHora: string, servicioDeseado?: string) => {
    // 1. Identify best corresponding service from user prompt, or select Cognitiva as default
    const lowerPrompt = (servicioDeseado || '').toLowerCase();
    let serviceId: ServiceType = 'estimulacion_cognitiva';
    let serviceTitle = 'Estimulación Cognitiva a Domicilio';

    if (lowerPrompt.includes('terapia') || lowerPrompt.includes('ocupacional') || lowerPrompt.includes('física') || lowerPrompt.includes('movilidad')) {
      serviceId = 'terapia_ocupacional';
      serviceTitle = 'Terapia Ocupacional a Domicilio';
    } else if (lowerPrompt.includes('psic') || lowerPrompt.includes('emocional') || lowerPrompt.includes('ansiedad') || lowerPrompt.includes('depre')) {
      serviceId = 'apoyo_psicologico';
      serviceTitle = 'Apoyo Psicológico a Domicilio';
    } else if (lowerPrompt.includes('cita') || lowerPrompt.includes('médica') || lowerPrompt.includes('consulta') || lowerPrompt.includes('traslado')) {
      serviceId = 'acompanamiento_citas';
      serviceTitle = 'Acompañamiento a Citas Médicas';
    } else if (lowerPrompt.includes('paseo') || lowerPrompt.includes('cultural') || lowerPrompt.includes('parque') || lowerPrompt.includes('aire')) {
      serviceId = 'paseos_terapeuticos';
      serviceTitle = 'Paseos Terapéuticos y Culturales';
    }

    // 2. Identify corresponding professional
    const matchingProf = professionalsList.find(p => p.id === 'prof_1') || professionalsList[0];

    // 3. Format Date
    // Clean string to match YYYY-MM-DD for visual calendar consistency
    let cleanDate = '2026-05-26';
    if (fechaHora.includes('26')) cleanDate = '2026-05-26';
    else if (fechaHora.includes('25')) cleanDate = '2026-05-25';
    else if (fechaHora.includes('27')) cleanDate = '2026-05-27';
    else if (fechaHora.includes('15')) cleanDate = '2026-05-15';
    else if (fechaHora.includes('16')) cleanDate = '2026-05-16';
    else {
      // Pick random coming days
      const days = [24, 25, 26, 27, 28, 29];
      const selectedDay = days[Math.floor(Math.random() * days.length)];
      cleanDate = `2026-05-${selectedDay}`;
    }

    // Cost calculations
    const duration = serviceId === 'acompanamiento_citas' ? 4 : 3;
    const basePrice = serviceId === 'acompanamiento_citas' ? 32000 : 40000;
    const price = basePrice * duration;

    // Create Senda appointment
    const appointment: SendaAppointment = {
      id: `appt_asistente_${Date.now()}`,
      userId: userId || 'demo_user_123',
      serviceId: serviceId,
      serviceTitle: serviceTitle,
      date: cleanDate,
      durationHours: duration,
      price: price,
      professionalId: matchingProf.id,
      professionalName: matchingProf.name,
      professionalPhoto: matchingProf.photoURL,
      preferences: {
        hasPets: true,
        ownTransport: false,
        medicationAssistance: true
      },
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      
      // Booker and Beneficiary fields
      bookerName: nombre,
      bookerEmail: correo,
      bookerId: user?.idNumber || '1017200789',
      bookerPhone: user?.phone || '3002295920',
      bookerAddress: user?.address || 'Calle 100 #15-30, Barrio El Prado',
      beneficiaryName: user?.beneficiaryName || 'Teresa Jaramillo',
      beneficiaryId: '21456001',
      beneficiaryAge: 82,
      physicalIndependence: 'moderada',
      cognitiveIndependence: 'alta'
    };

    // Trigger parent booking handler
    onAddAppointment(appointment);
  };

  // Rule-based offline/sandbox conversation dispatcher
  const handleSimulatedConversationFlow = (userText: string) => {
    let nextMessage = '';
    let updatedState = flowState;
    let updatedData = { ...collectedData };

    switch (flowState) {
      case 'INITIAL':
        // User indicates their name
        updatedData.nombre = userText.trim();
        updatedState = 'ASK_EMAIL';
        nextMessage = `¡Excelente, **${updatedData.nombre}**! He registrado tu nombre. Para continuar, ¿podrías indicarme tu **correo electrónico**? Lo utilizaremos para enviarte de inmediato la confirmación formal del plan.`;
        break;

      case 'ASK_EMAIL':
        // Simple regex verification for email quality
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const potentialEmail = userText.trim();
        if (emailRegex.test(potentialEmail) || potentialEmail.includes('@')) {
          updatedData.correo = potentialEmail;
          updatedState = 'ASK_DATE_TIME';
          nextMessage = `Perfecto, ya registré el correo **${updatedData.correo}**.\n\nAhora, indícame la **fecha y hora deseada** en la que te gustaría programar el servicio de acompañamiento. (Por ejemplo: *Martes 26 de Mayo a las 10:00 AM*).`;
        } else {
          nextMessage = 'Vaya, parece que el correo no tiene un formato válido. ¿Me podrías indicar un **correo electrónico** alternativo para poder contactarte e ingresarlo correctamente?';
        }
        break;

      case 'ASK_DATE_TIME':
        updatedData.fechaHora = userText.trim();
        updatedState = 'ASK_CONFIRM';
        nextMessage = `¡Súper! He recopilado todos los datos que necesito para tu agendamiento, por favor confírmame si son correctos:\n\n` +
          `*   👤 **Nombre**: ${updatedData.nombre}\n` +
          `*   ✉️ **Correo**: ${updatedData.correo}\n` +
          `*   📅 **Fecha/Hora**: ${updatedData.fechaHora}\n\n` +
          `¿Me confirmas si toda esta información está correcta para proceder a ejecutar la función **enviarCorreoConfirmacion**?`;
        break;

      case 'ASK_CONFIRM':
        const lowerText = userText.toLowerCase().trim();
        const matchesAffirmative = lowerText.includes('si') || lowerText.includes('sí') || lowerText.includes('correcto') || lowerText.includes('confirm') || lowerText.includes('claro') || lowerText.includes('proced');

        if (matchesAffirmative) {
          // Trigger the email confirmation immediately!
          enviarCorreoConfirmacion(updatedData.nombre, updatedData.correo, updatedData.fechaHora, updatedData.servicioDeseado);
          updatedState = 'COMPLETED';
          nextMessage = `¡Maravilloso! He ejecutado la función **enviarCorreoConfirmacion** de inmediato.\n\nEl servicio ha sido agendado con éxito en el sistema Senda y acabas de recibir un correo electrónico detallado con la Ficha de Independencia Médica de tu beneficiario a **${updatedData.correo}**.\n\nPuedes ver este nuevo correo de inmediato abriendo el simulador de bandeja de entrada de Senda en la esquina superior de la pantalla.`;
        } else {
          nextMessage = 'Entendido. Si hay algún dato incorrecto o que desees modificar antes de agendar, indícame cuál es y lo corregimos de inmediato. (Nombre, Correo o Fecha/Hora).';
        }
        break;

      case 'COMPLETED':
        nextMessage = `¡Hola de nuevo! Ya he completado tu agendamiento con anterioridad para **${updatedData.nombre}** el **${updatedData.fechaHora}**.\n\n¿Deseas agendar una nueva cita con otros datos? Si es así, escribe la palabra **Reiniciar** o presiona el botón de papelera para iniciar un nuevo agendamiento virtual.`;
        break;
      
      default:
        nextMessage = '¿En qué te puedo colaborar hoy con tu agendamiento virtual de Senda?';
    }

    setFlowState(updatedState);
    setCollectedData(updatedData);

    // Add chatbot response with a realistic typewriter latency delay
    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          id: `bot_${Date.now()}`,
          role: 'assistant',
          text: nextMessage,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsLoading(false);
    }, 800);
  };

  // Form handle submission handler
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMessageText = inputText.trim();
    setInputText('');

    const newMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      role: 'user',
      text: userMessageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);
    setIsLoading(true);

    // Let user restart conversational engine if they write "reiniciar"
    if (userMessageText.toLowerCase().trim() === 'reiniciar') {
      setTimeout(() => {
        setFlowState('INITIAL');
        setCollectedData({ nombre: '', correo: '', fechaHora: '', servicioDeseado: '' });
        setMessages(prev => [
          ...prev,
          {
            id: `sys_reset_${Date.now()}`,
            role: 'assistant',
            text: '¡Entendido! Hemos reiniciado el flujo de agendamiento. ¿Cuál es el **nombre completo** de la persona que agendará el servicio de cuidado?',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        setIsLoading(false);
      }, 500);
      return;
    }

    // Try calling the server-side full stack Gemini assistant first!
    try {
      setUsingRealAI(true);
      const response = await fetch('/api/asistente', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [...messages, newMsg].map(m => ({ role: m.role, text: m.text }))
        })
      });

      if (!response.ok) {
        throw new Error("Missing or invalid API Key, or offline-mode active.");
      }

      const data = await response.json();
      
      // If server response contains function calls
      if (data.functionCalls && data.functionCalls.length > 0) {
        const call = data.functionCalls[0];
        if (call.name === 'enviarCorreoConfirmacion') {
          const { nombre, correo, fechaHora, servicioDeseado } = call.args;
          
          // Trigger the email reservation!
          enviarCorreoConfirmacion(nombre, correo, fechaHora, servicioDeseado);

          // Build a gorgeous response to print function call execution
          const systemMsgText = `⚙️ **[FUNCIÓN EJECUTADA]** de forma automática:\n\n*   `+
            `Función: \`enviarCorreoConfirmacion()\`\n*   `+
            `Nombre registrado: \`${nombre}\`\n*   ` +
            `Correo de destino: \`${correo}\`\n*   ` +
            `Fecha de la cita: \`${fechaHora}\`\n\n` +
            `¡El agendamiento ha sido creado de inmediato en el panel superior y el correo visual del Sandbox está listo!`;

          setFlowState('COMPLETED');
          setCollectedData({ nombre, correo, fechaHora, servicioDeseado: servicioDeseado || '' });

          setMessages(prev => [
            ...prev,
            {
              id: `sys_call_${Date.now()}`,
              role: 'assistant',
              text: systemMsgText,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              systemAlert: true
            },
            {
              id: `bot_call_resp_${Date.now()}`,
              role: 'assistant',
              text: `He completado tu agendamiento de forma exitosa mediante la función integrada. Toda la Ficha de Autonomía de Senda ha sido despachada hacia **${correo}** y puedes consultarla abriendo el Sandbox de Correos.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
          setIsLoading(false);
          return;
        }
      }

      // If text response from Gemini is available
      if (data.text) {
        setMessages(prev => [
          ...prev,
          {
            id: `bot_${Date.now()}`,
            role: 'assistant',
            text: data.text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        setIsLoading(false);
      } else {
        // Fallback if returned empty
        handleSimulatedConversationFlow(userMessageText);
      }

    } catch (err) {
      // Graceful local matchmaking if Gemini Key is omitted or server API is offline
      setUsingRealAI(false);
      handleSimulatedConversationFlow(userMessageText);
    }
  };

  const handleClearChat = () => {
    if (window.confirm('¿Desea limpiar el historial del chat de agendamiento?')) {
      localStorage.removeItem('senda_assistant_chat');
      setFlowState('INITIAL');
      setCollectedData({ nombre: '', correo: '', fechaHora: '', servicioDeseado: '' });
      
      const greetText = user?.name 
        ? `¡Flujo reiniciado! Veo que estás registrado como **${user.name}**. ¿Agendamos bajo este nombre, o prefieres indicarme otro?`
        : '¡Flujo reiniciado! ¿Me indicas tu **nombre completo** por favor?';

      setMessages([
        {
          id: `greet_${Date.now()}`,
          role: 'assistant',
          text: greetText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  // Setup handy quick replies to assist the user journey
  const getQuickReplies = () => {
    if (flowState === 'INITIAL' && user?.name) {
      return [
        { text: `Sí, usar "${user.name}"`, action: () => {
          setInputText(`Sí, usar mi nombre ${user.name}`);
        }},
        { text: "Escribir otro nombre", action: () => {
          setInputText("Deseo usar otro nombre");
        }}
      ];
    }
    if (flowState === 'ASK_EMAIL' && user?.email) {
      return [
        { text: `Usar mi correo (${user.email})`, action: () => {
          setInputText(user.email);
        }}
      ];
    }
    if (flowState === 'ASK_DATE_TIME') {
      return [
        { text: "Martes 26 de Mayo (10:00 AM)", action: () => {
          setInputText("Martes 26 de Mayo a las 10:00 AM");
        }},
        { text: "Miércoles 27 de Mayo (2:00 PM)", action: () => {
          setInputText("Miércoles 27 de Mayo a las 2:00 PM");
        }}
      ];
    }
    if (flowState === 'ASK_CONFIRM') {
      return [
        { text: "Sí, todo está correcto", action: () => {
          setInputText("Sí, todo está correcto");
        }},
        { text: "No, corregir datos", action: () => {
          setInputText("No, deseo corregir los datos");
        }}
      ];
    }
    if (flowState === 'COMPLETED') {
      return [
        { text: "Agendar nueva cita (Reiniciar)", action: () => {
          setInputText("Reiniciar");
        }}
      ];
    }
    return [];
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 md:p-2 animate-fade-in text-left">
      
      {/* Banner / Header */}
      <div className="bg-gradient-to-r from-[#1A3922] to-[#2B5436] rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 bg-secondary text-white font-bold text-[10px] rounded-full uppercase tracking-wider">
              AI Virtual Assistant
            </span>
            <div className="flex items-center gap-1.5 text-xs text-white/80">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-ping" />
              <span>Senda Agent Conectado</span>
            </div>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-bold tracking-tight">Asistente Virtual Senda</h2>
          <p className="text-white/80 font-light text-xs md:text-sm max-w-xl leading-relaxed">
            Navega, conversa u organiza tu agenda geriátrica con inteligencia. 
            Indícanos **Nombre**, **Correo** y **Fecha/Hora** para emitir de inmediato tu reserva y recibir la confirmación virtual.
          </p>
        </div>

        {/* Dynamic State Status indicator widget */}
        <div className="bg-white/10 border border-white/10 rounded-2xl p-4 shrink-0 font-sans space-y-2">
          <div className="text-xs font-bold text-secondary uppercase tracking-wider">Meta del Agente</div>
          <div className="space-y-1.5 text-[11px] text-white/95">
            <div className="flex items-center gap-2">
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold ${collectedData.nombre ? 'bg-secondary text-white' : 'bg-white/20'}`}>
                {collectedData.nombre ? '✓' : '1'}
              </span>
              <span>Nombre: <strong className="font-semibold text-white">{collectedData.nombre || 'Pendiente'}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold ${collectedData.correo ? 'bg-secondary text-white' : 'bg-white/20'}`}>
                {collectedData.correo ? '✓' : '2'}
              </span>
              <span>Correo: <strong className="font-semibold text-white">{collectedData.correo || 'Pendiente'}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold ${collectedData.fechaHora ? 'bg-secondary text-white' : 'bg-white/20'}`}>
                {collectedData.fechaHora ? '✓' : '3'}
              </span>
              <span>Fecha/Hora: <strong className="font-semibold text-white">{collectedData.fechaHora || 'Pendiente'}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Body Card */}
      <div className="bg-white rounded-3xl border border-gray-150 shadow-md h-[55vh] md:h-[60vh] flex flex-col overflow-hidden relative">
        
        {/* Chat top header with utilities */}
        <div className="p-4 bg-gray-50 border-b border-gray-150 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-primary">Chat Virtual Senda</h3>
              <p className="text-[10px] text-gray-500 font-light flex items-center gap-1">
                <span>Modo:</span>
                <span className="font-bold text-[#1A3922]">
                  {usingRealAI ? '🤖 Gemini Active SDK' : '⚙️ Sandbox Simulator'}
                </span>
              </p>
            </div>
          </div>

          <button
            onClick={handleClearChat}
            className="text-gray-400 hover:text-red-600 p-2 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
            title="Limpiar chat virtual"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Messaging Container */}
        <div 
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-gray-50/50 scroll-smooth"
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            
            if (msg.systemAlert) {
              return (
                <div key={msg.id} className="w-full py-1.5 flex justify-center">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 max-w-lg w-full text-xs text-[#1A3922] font-mono leading-relaxed space-y-1">
                    {msg.text.split('\n').map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] font-sans text-xs ${isUser ? 'ml-auto flex-row-reverse text-right' : 'mr-auto text-left'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border shadow-xs ${
                  isUser ? 'bg-secondary text-white' : 'bg-primary text-white'
                }`}>
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Bubble message */}
                <div className="space-y-1">
                  <div className={`p-4 rounded-2xl leading-relaxed whitespace-pre-line shadow-xs ${
                    isUser 
                      ? 'bg-secondary text-white rounded-tr-none' 
                      : 'bg-white text-gray-900 border border-gray-200 rounded-tl-none font-light'
                  }`}>
                    {/* Render bold instructions gracefully */}
                    {msg.text.split('**').map((part, index) => {
                      if (index % 2 === 1) {
                        return <strong key={index} className="font-bold text-amber-500">{part}</strong>;
                      }
                      return part;
                    })}
                  </div>
                  <span className="text-[9px] text-gray-400 block px-1">{msg.timestamp}</span>
                </div>
              </div>
            );
          })}

          {/* Typewriter loader */}
          {isLoading && (
            <div className="flex gap-3 mr-auto max-w-[80%] text-left">
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white border border-gray-200 p-4 rounded-2xl rounded-tl-none shadow-xs flex items-center gap-1">
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>

        {/* Quick Suggestion replies ribbon */}
        <AnimatePresence>
          {getQuickReplies().length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="p-3 bg-white border-t border-gray-150 flex flex-wrap gap-2 justify-end"
            >
              {getQuickReplies().map((reply, i) => (
                <button
                  key={i}
                  onClick={reply.action}
                  className="px-3.5 py-1.5 bg-gray-100 hover:bg-secondary/15 hover:text-secondary text-gray-700 transition-all font-semibold rounded-full text-xs cursor-pointer focus:ring-2 focus:ring-secondary/50"
                >
                  {reply.text}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat input box */}
        <form onSubmit={handleSendMessage} className="p-3 bg-gray-50 border-t border-gray-150 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isLoading}
            placeholder={
              flowState === 'INITIAL' ? 'Escribe tu nombre completo...' :
              flowState === 'ASK_EMAIL' ? 'Escribe tu correo de contacto...' :
              flowState === 'ASK_DATE_TIME' ? 'Escribe la fecha y hora sugerida (ej. Martes 26 a las 10am)...' :
              flowState === 'ASK_CONFIRM' ? 'Escribe "Sí, están correctos"...' :
              '¿Algo más en lo que te pueda ayudar?'
            }
            className="flex-1 min-h-[46px] border border-gray-200 rounded-2xl px-4 py-2 bg-white text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1A3922] disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="w-11 h-11 rounded-2xl bg-primary hover:bg-[#234d31] text-white flex items-center justify-center transition-all shadow-md cursor-pointer disabled:bg-gray-300 disabled:shadow-none hover:scale-102 active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

      {/* Success Board Section when task completes */}
      {flowState === 'COMPLETED' && (
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-[#1A3922] text-white p-6 rounded-3xl space-y-4 border border-secondary shadow-lg relative overflow-hidden"
        >
          <div className="absolute right-0 bottom-0 pointer-events-none opacity-10">
            <PartyPopper className="w-48 h-48" />
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-secondary text-white flex items-center justify-center text-xl shrink-0">
              <PartyPopper className="w-6 h-6 animate-bounce" />
            </div>
            <div className="space-y-1.5 flex-1 text-left">
              <h3 className="font-serif text-lg font-bold text-white">¡Función enviarCorreoConfirmacion Emitida!</h3>
              <p className="text-xs text-white/80 font-light leading-relaxed">
                El agendamiento virtual se ha completado. El correo de confirmación interactivo Senda ha sido 
                despachado de inmediato con un informe simulado para el destinatario.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-2.5">
            <button
              onClick={onOpenMailbox}
              className="px-4 py-2 bg-secondary hover:bg-tertiary text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-xs active:scale-97 cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>Ver mi Bandeja Senda (Sandbox)</span>
            </button>
            <button
              onClick={() => onNavigateToTab('agenda')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all active:scale-97 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Ver mis citas agendadas</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Footer system details */}
      <div className="text-center font-mono text-[10px] text-gray-400">
        💡 Senda SAS. 2026. Senda Companion Agent v2.4 (React 19 System Mode).
      </div>

    </div>
  );
}
