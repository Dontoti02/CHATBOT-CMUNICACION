import { getAuth } from 'firebase/auth';

export function debugFirebaseAuth(app: any) {
  if (!app) {
    console.error('🔥 Firebase app no está inicializada');
    return;
  }

  const auth = getAuth(app);
  
  console.log('🔥 Firebase Auth Debug:');
  console.log('- App name:', app.name);
  console.log('- Auth instance:', auth);
  console.log('- Current user:', auth.currentUser);
  console.log('- Auth domain:', auth.config?.authDomain);
  console.log('- API Key:', auth.config?.apiKey ? 'Configurada' : 'No configurada');
  
  // Verificar configuración
  const config = auth.config;
  if (!config?.apiKey) {
    console.error('❌ API Key no configurada');
  }
  if (!config?.authDomain) {
    console.error('❌ Auth Domain no configurado');
  }
  
  return {
    isConfigured: !!(config?.apiKey && config?.authDomain),
    config: config
  };
}

export function getFirebaseAuthStatus(app: any) {
  if (!app) return { status: 'error', message: 'App no inicializada' };
  
  const auth = getAuth(app);
  const config = auth.config;
  
  if (!config?.apiKey) {
    return { status: 'error', message: 'API Key faltante' };
  }
  
  if (!config?.authDomain) {
    return { status: 'error', message: 'Auth Domain faltante' };
  }
  
  return { status: 'ok', message: 'Configuración correcta' };
}
