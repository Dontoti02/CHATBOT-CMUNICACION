'use client';

import { useEffect, useState } from 'react';
import { useFirebase } from '@/firebase';
import { getFirestore, doc, onSnapshot } from 'firebase/firestore';

export function Footer() {
  const { app } = useFirebase();
  const [platformName, setPlatformName] = useState('ComunicaPerú');

  useEffect(() => {
    if (!app) return;
    
    const db = getFirestore(app);
    const settingsRef = doc(db, 'settings', 'general');
    
    const unsubscribe = onSnapshot(settingsRef, (doc) => {
      if (doc.exists()) {
        setPlatformName(doc.data().platformName || 'ComunicaPerú');
      }
    });
    
    return () => unsubscribe();
  }, [app]);

  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto flex h-16 items-center justify-center px-4">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {platformName}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
