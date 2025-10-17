'use client';

import { useEffect, useState } from 'react';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useFirebase } from '@/firebase';
import { getFirestore, collection, query, where, onSnapshot } from 'firebase/firestore';
import { UserProfile } from '@/types/user-profile';
import { Library } from 'lucide-react';
import Link from 'next/link';

type Section = {
  id: string;
  grade: string;
  sectionName: string;
  teacherId?: string;
};

function TeacherSectionsContent({ userProfile }: { userProfile: UserProfile }) {
  const breadcrumb = [
    { title: 'Docente', href: '/teacher' },
    { title: 'Mis Secciones', href: '/teacher/sections' },
  ];
  const { app } = useFirebase();
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!app || !userProfile) return;
    const db = getFirestore(app);
    
    const sectionsQuery = query(collection(db, "sections"), where("teacherId", "==", userProfile.uid));
    
    const unsubscribe = onSnapshot(sectionsQuery, (snapshot) => {
      const sectionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Section));
      setSections(sectionsData);
      setLoading(false);
    }, (error) => {
      console.error("Error al obtener las secciones:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [app, userProfile]);

  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
        <div>
            <h2 className="text-2xl font-bold tracking-tight">Mis Secciones Asignadas</h2>
            <p className="text-muted-foreground">
                Aquí puedes ver todas las secciones que tienes a tu cargo.
            </p>
        </div>
        {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                 <CardSkeleton /><CardSkeleton /><CardSkeleton />
            </div>
        ) : sections.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sections.map((section) => (
                <Link href={`/teacher/sections/${section.id}`} key={section.id}>
                    <Card className="hover:border-primary transition-colors">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Library className="h-6 w-6 text-primary"/>
                            {section.grade}
                        </CardTitle>
                        <CardDescription>Sección {section.sectionName}</CardDescription>
                    </CardHeader>
                    <CardContent>
                       <p className="text-sm text-muted-foreground">Haz clic para ver el contenido y los estudiantes.</p>
                    </CardContent>
                    </Card>
                </Link>
            ))}
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center mt-8">
                <h3 className="text-xl font-semibold">No tienes secciones asignadas</h3>
                <p className="text-muted-foreground mt-2">
                    Por favor, contacta a un administrador para que te asigne a una o más secciones.
                </p>
            </div>
        )}
    </DashboardLayout>
  );
}

const CardSkeleton = () => (
    <Card>
        <CardHeader>
            <div className="h-6 w-3/4 bg-muted rounded-md animate-pulse"></div>
            <div className="h-4 w-1/2 bg-muted rounded-md animate-pulse mt-1"></div>
        </CardHeader>
        <CardContent>
            <div className="h-4 w-full bg-muted rounded-md animate-pulse"></div>
        </CardContent>
    </Card>
)

export default function TeacherSectionsPage() {
    return (
        <AuthGuard allowedRoles={['teacher']}>
        {(userProfile) => <TeacherSectionsContent userProfile={userProfile} />}
        </AuthGuard>
    );
}