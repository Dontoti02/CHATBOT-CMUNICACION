'use client';
import Link from 'next/link';
import { BookOpenText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { useFirebase } from '@/firebase';
import { doc, getFirestore, onSnapshot } from 'firebase/firestore';

type LogoProps = {
  className?: string;
};

export function Logo({ className }: LogoProps) {
  const [platformName, setPlatformName] = useState('ComunicaPerú');
  const { app } = useFirebase();

  useEffect(() => {
    if (!app) return;
    const db = getFirestore(app);
    const settingsRef = doc(db, 'settings', 'general');

    const unsubscribe = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        const settings = docSnap.data();
        setPlatformName(settings.platformName || 'ComunicaPerú');
      } else {
        // Optionally set a default or handle the case where settings don't exist
        setPlatformName('ComunicaPerú');
      }
    });

    return () => unsubscribe();
  }, [app]);

  return (
    <Link
      href="/"
      className={cn(
        'flex items-center gap-2 text-foreground transition-colors hover:text-primary',
        className
      )}
    >
      <BookOpenText className="h-6 w-6 text-primary" />
      <span className="font-bold font-headline text-xl tracking-tight">{platformName}</span>
    </Link>
  );
}
