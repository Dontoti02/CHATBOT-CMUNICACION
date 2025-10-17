'use client';

import { useEffect, useState } from 'react';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useFirebase } from '@/firebase';
import { getFirestore, collection, query, orderBy, onSnapshot, getDocs, Timestamp, where, doc, getDoc } from 'firebase/firestore';
import { UserProfile } from '@/types/user-profile';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookText, MessageSquare, FileText, ClipboardCheck, PenSquare, ArrowRight, User } from 'lucide-react';
import Link from 'next/link';

// Types
type Resource = {
    id: string;
    title: string;
    description: string;
    type: 'forum' | 'exam' | 'activity' | 'task';
    sessionId: string;
    startDate: Timestamp;
    endDate: Timestamp;
};

type Session = {
  id: string;
  title: string;
  description: string;
  content: string;
};

type Unit = {
  id: string;
  title: string;
  description: string;
  sessions: Session[];
};

type Section = {
  id: string;
  grade: string;
  sectionName: string;
  teacherId?: string;
  teacherName?: string;
};

const resourceTypes = [
  { value: 'forum', label: 'Foro', icon: MessageSquare },
  { value: 'exam', label: 'Examen', icon: FileText },
  { value: 'activity', label: 'Actividad', icon: ClipboardCheck },
  { value: 'task', label: 'Tarea', icon: PenSquare },
];

const ResourceIcon = ({ type }: { type: Resource['type'] }) => {
  const Icon = resourceTypes.find(rt => rt.value === type)?.icon;
  return Icon ? <Icon className="h-5 w-5 text-primary" /> : <BookText className="h-5 w-5 text-primary" />;
};


function StudentSessionsPage({ userProfile }: { userProfile: UserProfile }) {
  const breadcrumb = [
    { title: 'Estudiante', href: '/student' },
    { title: 'Sesiones', href: '/student/sessions' },
  ];
  const { app } = useFirebase();
  const db = app ? getFirestore(app) : null;
  const { toast } = useToast();
  
  const [units, setUnits] = useState<Unit[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [section, setSection] = useState<Section | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch Section and Teacher Information
  useEffect(() => {
    if (!db || !userProfile.sectionId) return;

    const fetchSectionInfo = async () => {
      try {
        const sectionRef = doc(db, 'sections', userProfile.sectionId!);
        const sectionDoc = await getDoc(sectionRef);
        
        if (sectionDoc.exists()) {
          const sectionData = { id: sectionDoc.id, ...sectionDoc.data() } as Section;
          
          // Fetch teacher information if teacherId exists
          if (sectionData.teacherId) {
            const teacherRef = doc(db, 'users', sectionData.teacherId);
            const teacherDoc = await getDoc(teacherRef);
            
            if (teacherDoc.exists()) {
              sectionData.teacherName = teacherDoc.data().fullName;
            } else {
              sectionData.teacherName = 'No asignado';
            }
          } else {
            sectionData.teacherName = 'No asignado';
          }
          
          setSection(sectionData);
        }
      } catch (error) {
        console.error('Error fetching section info:', error);
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo cargar la información de la sección.' });
      }
    };

    fetchSectionInfo();
  }, [db, userProfile.sectionId, toast]);

  // Fetch Units, Sessions, and Section-specific Resources
  useEffect(() => {
    if (!db || !userProfile.sectionId) return;
    setLoading(true);

    const unitsQuery = query(collection(db, 'units'), orderBy('createdAt', 'asc'));
  
    const unsubscribeUnits = onSnapshot(unitsQuery, (unitsSnapshot) => {
      const unitsPromises = unitsSnapshot.docs.map(unitDoc => {
        return new Promise<Unit>(async resolveUnit => {
          const unitData = { id: unitDoc.id, ...unitDoc.data() } as Unit;
          unitData.sessions = [];
          
          const sessionsQuery = query(collection(db, 'units', unitDoc.id, 'sessions'), orderBy('createdAt', 'asc'));
          const sessionsSnapshot = await getDocs(sessionsQuery);
          unitData.sessions = sessionsSnapshot.docs.map(sessionDoc => ({ id: sessionDoc.id, ...sessionDoc.data() } as Session));
          
          resolveUnit(unitData);
        });
      });
  
      Promise.all(unitsPromises).then(setUnits);
  
    }, (error) => {
      console.error("Error fetching units:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar las unidades.' });
    });

    const resourcesQuery = query(collection(db, 'sections', userProfile.sectionId, 'resources'), orderBy('startDate', 'asc'));
    const unsubscribeResources = onSnapshot(resourcesQuery, (resourcesSnapshot) => {
        const resourcesData = resourcesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Resource));
        setResources(resourcesData);
        setLoading(false);
    });

    return () => {
        unsubscribeUnits();
        unsubscribeResources();
    };
  }, [db, userProfile.sectionId, toast]);
  
  const getStatus = (startDate: Timestamp | null, endDate: Timestamp | null): { text: string; variant: 'default' | 'secondary' | 'destructive' } => {
      if (!startDate || !endDate) return { text: 'Sin fechas', variant: 'secondary' };
      const now = Timestamp.now();
      if (now < startDate) return { text: 'Programada', variant: 'secondary' };
      if (now > endDate) return { text: 'Finalizada', variant: 'destructive' };
      return { text: 'Activa', variant: 'default' };
  }

  if (loading) {
      return (
          <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
              <div className="space-y-4">
                <Skeleton className="h-8 w-1/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="space-y-4 pt-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                </div>
              </div>
          </DashboardLayout>
      )
  }

  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
        <div>
            <h2 className="text-2xl font-bold tracking-tight">Sesiones de Aprendizaje</h2>
            <p className="text-muted-foreground">
                Aquí encontrarás las unidades de aprendizaje y las actividades asignadas por tu docente.
            </p>
            
            {/* Información de la sección y docente */}
            {section && (
              <div className="mt-4 p-4 bg-muted/50 rounded-lg border">
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold text-sm">
                      Sección: {section.grade} - {section.sectionName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Docente: {section.teacherName || 'No asignado'}
                    </p>
                  </div>
                </div>
              </div>
            )}
        </div>
        <div className="space-y-6 pt-4">
            {units.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
                {units.map((unit) => (
                <AccordionItem value={unit.id} key={unit.id}>
                    <AccordionTrigger className="text-lg font-semibold hover:no-underline">{unit.title}</AccordionTrigger>
                    <AccordionContent className="space-y-4">
                        <p className="text-muted-foreground">{unit.description}</p>
                            {unit.sessions.length > 0 ? (
                                <div className="space-y-4">
                                    {unit.sessions.map((session) => (
                                        <Card key={session.id} className="bg-muted/50">
                                            <CardHeader>
                                                <div>
                                                    <p className="font-semibold">{session.title}</p>
                                                    <p className="text-sm text-muted-foreground">{session.description}</p>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                <h4 className="text-sm font-semibold mb-2">Actividades de la Sesión:</h4>
                                                {resources.filter(r => r.sessionId === session.id).length > 0 ? (
                                                    <div className="space-y-2">
                                                        {resources.filter(r => r.sessionId === session.id).map(resource => {
                                                            const status = getStatus(resource.startDate, resource.endDate);
                                                            return (
                                                            <Card key={resource.id} className="bg-background">
                                                                <CardContent className="p-3 flex items-center gap-4">
                                                                    <ResourceIcon type={resource.type} />
                                                                    <div className="flex-1">
                                                                        <p className="font-semibold">{resource.title}</p>
                                                                        <p className="text-sm text-muted-foreground">{resource.description}</p>
                                                                        <p className="text-xs text-muted-foreground">
                                                                            Disponible hasta: {resource.endDate?.toDate().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' }) || 'Fecha no disponible'}
                                                                        </p>
                                                                    </div>
                                                                     <Button asChild variant={status.text === 'Finalizada' ? 'secondary' : 'default'} size="sm" disabled={status.text === 'Programada'}>
                                                                        <Link href={`/student/activity/${resource.id}`}>
                                                                            {status.text === 'Finalizada' ? 'Ver' : 'Ir a Actividad'} <ArrowRight className="ml-2 h-4 w-4" />
                                                                        </Link>
                                                                    </Button>
                                                                </CardContent>
                                                            </Card>
                                                        )})}
                                                    </div>
                                                ) : (
                                                    <p className="text-sm text-center text-muted-foreground py-2">Tu docente aún no ha añadido actividades para esta sesión.</p>
                                                )}
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-center text-muted-foreground py-4">No hay sesiones en esta unidad todavía.</p>
                            )}
                    </AccordionContent>
                </AccordionItem>
                ))}
            </Accordion>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                    <p className="text-sm text-muted-foreground">El administrador aún no ha creado unidades de contenido.</p>
                </div>
            )}
        </div>
    </DashboardLayout>
  );
}

export default function StudentSessionsDashboardPage() {
    return (
        <AuthGuard allowedRoles={['student']}>
            {(userProfile) => <StudentSessionsPage userProfile={userProfile} />}
        </AuthGuard>
    )
}
