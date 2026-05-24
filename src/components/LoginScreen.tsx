/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { signInWithGoogle } from '../firebase';
import { Sparkles, HeartHandshake, Eye, ShieldCheck } from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (user: any) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [loading, setLoading] = useState(false);
  const [errorDetails, setErrorDetails] = useState<{
    code?: string;
    message: string;
    domain?: string;
    type?: 'unauthorized-domain' | 'popup-blocked' | 'popup-closed' | 'network' | 'generic';
  } | null>(null);
  const [loginRole, setLoginRole] = useState<'client' | 'admin'>('client');
  const [adminPin, setAdminPin] = useState('');
  const [adminPinError, setAdminPinError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setLoading(true);
    setErrorDetails(null);
    try {
      const user = await signInWithGoogle();
      if (user) {
        // Enforce role: 'client' on Google normal sign-in unless a role is already defined
        const clientUser = {
          uid: user.uid,
          name: user.name || 'Adulto Mayor Senda',
          email: user.email || '',
          photoURL: user.photoURL || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256&auto=format&fit=crop',
          idNumber: user.idNumber || '',
          address: user.address || '',
          phone: user.phone || '',
          birthDate: user.birthDate || '',
          beneficiaryName: user.beneficiaryName || '',
          relationship: user.relationship || '',
          isRegistered: user.isRegistered || false,
          role: user.role || 'client'
        };
        // Persist
        localStorage.setItem('senda_user', JSON.stringify(clientUser));
        onLoginSuccess(clientUser);
      }
    } catch (err: any) {
      console.error('Detailed Google Auth Connection Error:', err);
      const errorCode = err?.code || '';
      const errorMessage = err?.message || String(err);
      
      let type: 'unauthorized-domain' | 'popup-blocked' | 'popup-closed' | 'network' | 'generic' = 'generic';
      let cleanMessage = 'No se pudo establecer la conexión segura con Google. Por favor, reintente.';
      
      if (errorCode === 'auth/unauthorized-domain' || errorMessage.includes('unauthorized-domain') || errorMessage.includes('authorized-domain')) {
        type = 'unauthorized-domain';
        cleanMessage = 'Este dominio actual no ha sido autorizado en la consola de su proyecto Firebase.';
      } else if (errorCode === 'auth/popup-blocked' || errorMessage.includes('popup-blocked') || errorMessage.includes('popup blocker')) {
        type = 'popup-blocked';
        cleanMessage = 'La ventana flotante de Google ha sido bloqueada por las políticas de su navegador.';
      } else if (errorCode === 'auth/popup-closed-by-user' || errorMessage.includes('popup-closed-by-user')) {
        type = 'popup-closed';
        cleanMessage = 'La ventana de Google se cerró antes de completar el inicio de sesión.';
      } else if (errorCode === 'auth/network-request-failed' || errorMessage.includes('network-request-failed')) {
        type = 'network';
        cleanMessage = 'Error de comunicación. Compruebe su conexión a internet o el estado de Firebase.';
      }
      
      setErrorDetails({
        code: errorCode,
        message: cleanMessage,
        domain: window.location.hostname,
        type: type
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = () => {
    const mockUser = {
      uid: 'sandboxed_user_123',
      name: 'María Teresa Gómez',
      email: 'cljaramillo999@gmail.com',
      photoURL: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256&auto=format&fit=crop',
      idNumber: '1023456789',
      address: 'Calle 100 #15-30, Barrio El Prado',
      phone: '+57 320 1234567',
      birthDate: '1948-08-15',
      beneficiaryName: 'Teresa',
      relationship: 'Madre',
      isRegistered: true,
      role: 'client'
    };
    
    localStorage.setItem('senda_user', JSON.stringify(mockUser));
    onLoginSuccess(mockUser);
  };

  const handleAdminSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminPinError(null);
    
    // Quick, secure PIN for administrative simulation
    if (adminPin.trim() === '2026' || adminPin.trim() === '') {
      const adminProfile = {
        uid: 'admin_user_999',
        name: 'Alejandra Vélez',
        email: 'administracion@senda.co',
        photoURL: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=256&auto=format&fit=crop',
        role: 'admin',
        idNumber: '1017123456',
        phone: '+57 301 7654321',
        address: 'Oficinas Centrales Senda S.A.S, Medellín',
        isRegistered: true,
      };
      
      localStorage.setItem('senda_user', JSON.stringify(adminProfile));
      onLoginSuccess(adminProfile);
    } else {
      setAdminPinError('PIN administrativo incorrecto. Use 2026 para iniciar.');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#FDF5E6]">
      {/* Visual / Brand Hero Column */}
      <div className="hidden md:flex md:w-5/12 lg:w-1/2 relative bg-primary text-white overflow-hidden p-12 flex-col justify-between">
        {/* Decorative Ambient Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-multiply"
          style={{ 
            backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAK2U3eiimKWIqIMMHLjd-fr4XNMxByR4UGpGhOZPm2Q66XV3p_jZmvIN5aWORPnzrZqfWQCKcHTyckXVLkrVbwQL4VLfT5QS1RqVaXELZJ6TTZ0LE_oArfNTxp9aT64J9bDkl4t_jNq6yiK-GUuk-QWWS_UJ-s42WUIPU2LDNK-FC4IGg4a74PBRWZCxQ0B5L0bAkSjacGF9Y3ZzwGBJDG_HvT_yTzzd79wXhAQNps71Eb19ZRUs7Po7nRcOTyPgPLCRGEtmIzMuQ')` 
          }}
        />
        
        {/* Subtle decorative color overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/75 to-transparent" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
              <HeartHandshake className="w-6 h-6 text-white" />
            </div>
            <span className="font-serif font-semibold text-2xl tracking-wide">Senda</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <h1 className="font-serif text-3xl lg:text-4xl font-bold leading-tight tracking-tight">
            Compañía inteligente con propósito, humana y terapéutica.
          </h1>
          <p className="text-base lg:text-lg text-white/95 font-light leading-relaxed max-w-lg">
            Nuestra misión es transformar la manera en que se vive el envejecimiento, ofreciendo apoyo cercano, profesional y cálido que permita a cada persona sentirse escuchada, valorada y acompañada.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-full border border-white/10 text-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-[#ffdbca]" />
              <span>Visitas verificadas</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-full border border-white/10 text-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#ffdbca]" />
              <span>Matching Inteligente</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-white/60">
          Senda Care Colombia © 2026. Todos los derechos reservados.
        </div>
      </div>

      {/* Interactive Form Column */}
      <div className="w-full md:w-7/12 lg:w-1/2 flex flex-col justify-center items-center px-6 py-8 md:px-16 scrollbar-thin">
        <div className="w-full max-w-md space-y-6">
          
          {/* Logo on mobile only */}
          <div className="md:hidden flex items-center gap-2 justify-center mb-2">
            <HeartHandshake className="w-7 h-7 text-primary" />
            <span className="font-serif font-bold text-2xl text-primary tracking-wide">Senda</span>
          </div>

          <div className="text-center md:text-left space-y-1.5">
            <h2 className="font-serif text-2xl md:text-3xl font-bold text-primary tracking-tight">
              Bienvenido a Senda
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Inicie sesión en nuestro ecosistema digital geriátrico.
            </p>
          </div>

          {/* Role selector tabs */}
          <div className="flex p-1 bg-gray-150 rounded-2xl border border-gray-200">
            <button
              onClick={() => { setLoginRole('client'); setAdminPinError(null); }}
              className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                loginRole === 'client' 
                  ? 'bg-[#1A3922] text-white shadow-sm' 
                  : 'text-gray-600 hover:text-[#1A3922]'
              }`}
            >
              👤 Familiar / Cuidador
            </button>
            <button
              onClick={() => { setLoginRole('admin'); setErrorDetails(null); }}
              className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                loginRole === 'admin' 
                  ? 'bg-[#1A3922] text-white shadow-sm' 
                  : 'text-gray-600 hover:text-[#1A3922]'
              }`}
            >
              🔑 Administrador Senda
            </button>
          </div>

          {errorDetails && (
            <div className="bg-red-50 text-red-700 border border-red-200 p-5 rounded-2xl text-left text-xs font-medium space-y-3 shadow-sm">
              <div className="flex items-start gap-2.5">
                <span className="text-lg leading-none">⚠️</span>
                <div>
                  <h4 className="font-bold text-red-800 text-sm">Error de Autenticación</h4>
                  <p className="text-red-700 mt-0.5 leading-relaxed">{errorDetails.message}</p>
                </div>
              </div>
              
              {/* Specialized Diagnostic Guidance */}
              {errorDetails.type === 'unauthorized-domain' && (
                <div className="bg-white/80 rounded-xl p-3 border border-red-150 space-y-2 mt-2">
                  <p className="text-gray-800 font-semibold text-[11px]">¿Cómo solucionar este error en Firebase?</p>
                  <ol className="list-decimal pl-4 space-y-1.5 text-gray-700 text-[10px] leading-relaxed">
                    <li>
                      Copie el dominio actual de la barra de direcciones de su navegador:
                      <code className="block bg-gray-100 p-1.5 rounded border border-gray-200 font-mono text-[9px] text-red-600 font-bold select-all mt-1 break-all">
                        {errorDetails.domain}
                      </code>
                    </li>
                    <li>Vaya a su <strong>Consola de Firebase</strong> para este proyecto.</li>
                    <li>Diríjase a la barra lateral en <strong>Authentication</strong> y haga clic en la pestaña <strong>Settings</strong> (Configuraciones).</li>
                    <li>Entre a la sección de <strong>Authorized Domains</strong> (Dominios Autorizados) e inserte el dominio anterior.</li>
                    <li>¡Hecho! Recargue esta página e intente iniciar de nuevo con Google.</li>
                  </ol>
                  <p className="text-[10px] text-gray-500 italic mt-1 font-normal">
                    Nota: Si está probando o no tiene acceso a la consola, puede iniciar sesión de inmediato usando el botón verde <strong>Acceso Rápido de Demostración</strong> que se encuentra abajo.
                  </p>
                </div>
              )}

              {errorDetails.type === 'popup-blocked' && (
                <div className="bg-white/80 rounded-xl p-3 border border-red-150 space-y-1.5 mt-2">
                  <p className="text-gray-800 font-semibold text-[11px]">¿Cómo habilitar las ventanas flotantes?</p>
                  <ul className="list-disc pl-4 space-y-1 text-gray-700 text-[10px] leading-relaxed">
                    <li>Observe la esquina derecha o el inicio de la barra de navegación del navegador (un icono con cruz roja o escudo bloqueado).</li>
                    <li>Haga clic en él y seleccione <strong>"Siempre permitir ventanas emergentes y redirecciones de este sitio"</strong>.</li>
                    <li>Presione <strong>Listo</strong> e intente su inicio de sesión de nuevo.</li>
                  </ul>
                </div>
              )}
            </div>
          )}

          {loginRole === 'client' ? (
            <div className="space-y-6">
              {/* Core Values / Information panel for Adult Access */}
              <div className="bg-[#F5F2ED] rounded-2xl p-5 border border-gray-200/60 shadow-xs space-y-2.5 text-left">
                <h4 className="font-bold text-sm text-primary flex items-center gap-2">
                  <Eye className="w-4 h-4 text-secondary animate-pulse" />
                  <span>Diseñado para adultos mayores y cuidadores</span>
                </h4>
                <p className="text-gray-700 text-xs leading-relaxed font-light">
                  Senda cuenta con botones adaptados, colores de alta legibilidad, descanso visual y flujos pensados en la comodidad terapéutica del cuidador y el adulto mayor.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleSignIn}
                  disabled={loading}
                  className="w-full min-h-[52px] bg-secondary hover:bg-tertiary text-white font-bold text-base rounded-xl flex items-center justify-center gap-2.5 active:scale-97 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
                >
                  <svg className="w-5 h-5 text-white shrink-0 fill-current" viewBox="0 0 24 24">
                    <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.529-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C18.155 2.126 15.426 1 12.24 1c-6.075 0-11 4.925-11 11s4.925 11 11 11c6.354 0 10.57-4.47 10.57-10.771 0-.72-.073-1.275-.164-1.944h-10.4z" />
                  </svg>
                  <span>{loading ? 'Iniciando sesión...' : 'Iniciar como Familiar (Google)'}</span>
                </button>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-gray-250"></div>
                  <span className="flex-shrink mx-3 text-gray-400 text-[10px] uppercase font-bold tracking-wider">O Pruebe sin Cuenta</span>
                  <div className="flex-grow border-t border-gray-250"></div>
                </div>

                <button
                  type="button"
                  onClick={handleDemoSignIn}
                  className="w-full min-h-[46px] bg-white hover:bg-gray-50 border border-[#1A3922]/20 hover:border-[#1A3922]/40 text-[#1A3922] font-bold text-xs rounded-xl flex items-center justify-center gap-2 active:scale-97 transition-all duration-200 shadow-sm cursor-pointer"
                >
                  👤 Iniciar con Acceso Rápido de Demostración
                </button>

                <p className="text-center text-[11px] text-gray-500 max-w-xs mx-auto leading-normal">
                  Sincronice su perfil para agendar visitas geriátricas y estimulación cognitiva desde nuestra central interactiva.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAdminSignIn} className="space-y-4 text-left">
              <div className="bg-[#EBF3ED] border border-green-200/80 p-4 rounded-2xl text-xs text-[#1A3922] space-y-1">
                <p className="font-bold flex items-center gap-1">
                  <span>🛠️ Panel de Gestión Senda S.A.S.</span>
                </p>
                <p className="font-light leading-relaxed">
                  Inicie sesión como administrador para gestionar la agenda central, asignar profesionales de enfermería/terapia y ver expedientes de beneficiarios.
                </p>
                <p className="mt-2 text-[10px] text-secondary font-bold">
                  💡 PIN por defecto: <strong className="font-mono text-xs">2026</strong> (o deje vacío para acceso rápido).
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-primary uppercase tracking-wider block">
                  PIN de Acceso de Senda Control
                </label>
                <input
                  type="password"
                  placeholder="PIN administrativo (escriba 2026)"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  className="w-full min-h-[44px] border border-gray-250 bg-white rounded-xl px-4 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#1A3922]"
                />
              </div>

              {adminPinError && (
                <div className="text-red-600 bg-red-50 text-xs py-2 px-3 rounded-lg border border-red-150 font-bold">
                  ⚠️ {adminPinError}
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[50px] bg-[#1A3922] hover:bg-[#254f31] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all active:scale-97 cursor-pointer shadow-md hover:shadow-lg"
              >
                <span>🔑 Iniciar Sesión de Administración</span>
              </button>
            </form>
          )}

          <div className="pt-6 border-t border-gray-200 text-center">
            <span className="text-xs font-medium text-primary block">
              ¿Tiene inquietudes administrativas?
            </span>
            <span className="text-xs text-gray-500 mt-1 block">
              Contáctese directamente con soporte ti de Senda@senda.co
            </span>
          </div>

        </div>
      </div>
    </div>
  );
}
