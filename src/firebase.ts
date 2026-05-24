/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  Auth
} from 'firebase/auth';
import { 
  getFirestore, 
  Firestore, 
  doc, 
  setDoc, 
  getDoc, 
  getDocFromServer,
  collection,
  onSnapshot,
  query,
  deleteDoc,
  serverTimestamp,
  orderBy
} from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

// Define strict firestore operation type and error schema
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const authInstance = getAuth();
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: authInstance.currentUser?.uid,
      email: authInstance.currentUser?.email,
      emailVerified: authInstance.currentUser?.emailVerified,
      isAnonymous: authInstance.currentUser?.isAnonymous,
      tenantId: authInstance.currentUser?.tenantId,
      providerInfo: authInstance.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let app;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;
let isDemoMode = false;

// Check if credentials are placeholders or if Firebase cannot be initialized
if (!firebaseConfig.apiKey || firebaseConfig.apiKey.includes('placeholder')) {
  isDemoMode = true;
  console.warn('Senda: Running in high-fidelity sandbox mode using local browser storage.');
} else {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    // Use the explicit firestore database ID as dictated in the guidelines
    dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId || 'default');
    authInstance = getAuth(app);
    
    // CRITICAL CONSTRAINT: When the application initially boots, call getFromServer to test the connection.
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(dbInstance!, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    };
    testConnection();
  } catch (error) {
    console.error('Firebase failed to initialize. Falling back to sandbox mode.', error);
    isDemoMode = true;
  }
}

export { isDemoMode };
export const db = dbInstance;
export const auth = authInstance;

// Polished sign-in helper
export async function signInWithGoogle(): Promise<any> {
  if (isDemoMode || !authInstance) {
    // Elegant simulation of Google authentication with user's local email.
    const mockUser = {
      uid: 'sandboxed_user_123',
      name: 'María Teresa Gómez',
      email: 'cljaramillo999@gmail.com',
      photoURL: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBmKHPELiW6RWDpB4IFUb-5MSwfukYes2fB5ahFXvFLRufesyQrg367xWdtxCPxJf-h5i4HKtWxeowSDfRR3vhPIrpEhM7CuyBaqU6JnDoWrGIEsnuFYgLlCoCGNVAUXs7_P260_1mLNdWHhAUFXGvT9BRdQ51v-ScRuLwYTkyeulDfMakFgD2WmKDsEqMlWTublg-oD0_iq70VznF277PRa7eKk54s-owryPWh8Fbyf8JM0vnl5LeZ--EGkEI0aknwITW_g68eDHA',
      idNumber: '1023456789',
      address: 'Calle 100 #15-30, Barrio El Prado',
      phone: '+57 320 1234567',
      birthDate: '1948-08-15',
      beneficiaryName: 'Teresa',
      relationship: 'Madre',
      isRegistered: true,
    };
    
    localStorage.setItem('senda_user', JSON.stringify(mockUser));
    return mockUser;
  } else {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(authInstance, provider);
    const googleUser = result.user;

    // Fetch and check profile from Firestore to keep it in sync and prevent returning complex objects
    let existingProfile = {};
    if (dbInstance) {
      try {
        const docSnap = await getDoc(doc(dbInstance, 'users', googleUser.uid));
        if (docSnap.exists()) {
          existingProfile = docSnap.data();
        }
      } catch (e) {
        console.error("Error loading profile after login:", e);
      }
    }

    return {
      uid: googleUser.uid,
      name: googleUser.displayName || 'Adulto Mayor Senda',
      email: googleUser.email || '',
      photoURL: googleUser.photoURL || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256&auto=format&fit=crop',
      ...existingProfile
    };
  }
}

// Log-out helper
export async function signOutUser() {
  if (isDemoMode || !authInstance) {
    localStorage.removeItem('senda_user');
  } else {
    await signOut(authInstance);
  }
}

// Adaptive authentication state subscriber that loads profiles synchronously from Firestore
export function subscribeToAuthState(callback: (user: any) => void) {
  if (isDemoMode || !authInstance || !dbInstance) {
    const checkState = () => {
      const stored = localStorage.getItem('senda_user');
      if (stored) {
        try {
          callback(JSON.parse(stored));
        } catch {
          callback(null);
        }
      } else {
        callback(null);
      }
    };
    
    checkState();
    window.addEventListener('storage', checkState);
    
    return () => {
      window.removeEventListener('storage', checkState);
    };
  } else {
    return onAuthStateChanged(authInstance, async (firebaseUser) => {
      if (firebaseUser) {
        const baseProfile = {
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || 'Adulto Mayor Senda',
          email: firebaseUser.email || '',
          photoURL: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256&auto=format&fit=crop',
        };
        
        try {
          const docRef = doc(dbInstance!, 'users', firebaseUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            callback({
              ...baseProfile,
              ...docSnap.data(),
            });
          } else {
            callback(baseProfile);
          }
        } catch (error) {
          console.error("Error loading profile from Firestore, using base profile instead:", error);
          callback(baseProfile);
        }
      } else {
        const stored = localStorage.getItem('senda_user');
        if (stored) {
          try {
            callback(JSON.parse(stored));
          } catch {
            callback(null);
          }
        } else {
          callback(null);
        }
      }
    });
  }
}

// Real-time Firestore user profiles CRUD helpers
export async function saveUserProfile(profile: any) {
  if (isDemoMode || !dbInstance) {
    localStorage.setItem('senda_user', JSON.stringify(profile));
    return;
  }

  const path = `users/${profile.uid}`;
  try {
    const docRef = doc(dbInstance, 'users', profile.uid);
    await setDoc(docRef, {
      uid: profile.uid,
      name: profile.name,
      email: profile.email,
      photoURL: profile.photoURL,
      isRegistered: profile.isRegistered || false,
      idNumber: profile.idNumber || '',
      address: profile.address || '',
      phone: profile.phone || '',
      beneficiaryName: profile.beneficiaryName || '',
      relationship: profile.relationship || '',
      birthDate: profile.birthDate || '',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Real-time Firestore SendaAppointment CRUD helpers
export async function saveAppointment(appt: any) {
  if (isDemoMode || !dbInstance) {
    return;
  }

  const path = `users/${appt.userId}/appointments/${appt.id}`;
  try {
    const docRef = doc(dbInstance, 'users', appt.userId, 'appointments', appt.id);
    await setDoc(docRef, {
      id: appt.id,
      userId: appt.userId,
      serviceId: appt.serviceId,
      serviceTitle: appt.serviceTitle,
      date: appt.date,
      durationHours: Number(appt.durationHours),
      price: Number(appt.price),
      professionalId: appt.professionalId,
      professionalName: appt.professionalName,
      professionalPhoto: appt.professionalPhoto,
      status: appt.status || 'pending',
      preferences: appt.preferences || {
        hasPets: false,
        ownTransport: false,
        medicationAssistance: false,
      },
      bookerName: appt.bookerName || '',
      bookerId: appt.bookerId || '',
      bookerPhone: appt.bookerPhone || '',
      bookerAddress: appt.bookerAddress || '',
      bookerEmail: appt.bookerEmail || '',
      beneficiaryName: appt.beneficiaryName || '',
      beneficiaryId: appt.beneficiaryId || '',
      beneficiaryAge: appt.beneficiaryAge ? Number(appt.beneficiaryAge) : null,
      physicalIndependence: appt.physicalIndependence || 'alta',
      cognitiveIndependence: appt.cognitiveIndependence || 'alta',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAppointment(userId: string, apptId: string) {
  if (isDemoMode || !dbInstance) {
    return;
  }

  const path = `users/${userId}/appointments/${apptId}`;
  try {
    const docRef = doc(dbInstance, 'users', userId, 'appointments', apptId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToAppointments(userId: string, callback: (appts: any[]) => void) {
  if (isDemoMode || !dbInstance) {
    return () => {};
  }

  const path = `users/${userId}/appointments`;
  const q = query(
    collection(dbInstance, 'users', userId, 'appointments'),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const appts: any[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      let createdAtStr = new Date().toISOString();
      if (data.createdAt && typeof data.createdAt.toDate === 'function') {
        createdAtStr = data.createdAt.toDate().toISOString();
      } else if (data.createdAt) {
        createdAtStr = String(data.createdAt);
      }
      
      appts.push({
        ...data,
        id: docSnap.id,
        createdAt: createdAtStr,
      });
    });
    callback(appts);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}
