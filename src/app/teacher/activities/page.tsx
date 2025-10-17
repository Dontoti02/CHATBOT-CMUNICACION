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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useFirebase } from '@/firebase';
import { getFirestore, collection, query, where, onSnapshot, getDocs, Timestamp, doc, getDoc } from 'firebase/firestore';
import { UserProfile } from '@/types/user-profile';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

type Resource = {
    id: string;
    title: string;
    type: 'forum' | 'exam' | 'activity' | 'task';
    startDate: Timestamp;
    endDate: Timestamp;
    sectionId: string;
    sectionName: string; // Will be populated
};

function TeacherActivitiesContent({ userProfile }: { userProfile: UserProfile }) {
  const breadcrumb = [
    { title: 'Docente', href: '/teacher' },
    { title: 'Actividades', href: '/teacher/activities' },
  ];
  const { app } = useFirebase();
  const [activities, setActivities] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!app || !userProfile) return;
    const db = getFirestore(app);

    const fetchActivities = async () => {
        setLoading(true);
        const assignedSectionsQuery = query(collection(db, "sections"), where("teacherId", "==", userProfile.uid));
        const sectionsSnapshot = await getDocs(assignedSectionsQuery);
        
        if (sectionsSnapshot.empty) {
            setLoading(false);
            return;
        }

        const allActivities: Resource[] = [];
        const sectionNameMap = new Map<string, string>();

        const unsubscribes = sectionsSnapshot.docs.map(sectionDoc => {
            const sectionId = sectionDoc.id;
            const sectionData = sectionDoc.data();
            sectionNameMap.set(sectionId, `${sectionData.grade} - ${sectionData.sectionName}`);

            const resourcesQuery = query(collection(db, "sections", sectionId, "resources"));
            return onSnapshot(resourcesQuery, (resourcesSnapshot) => {
                const sectionActivities: Resource[] = resourcesSnapshot.docs.map(doc => ({
                    id: doc.id,
                    sectionId: sectionId,
                    sectionName: sectionNameMap.get(sectionId) || '',
                    ...doc.data()
                } as Resource));

                // This is a simple way to update the list. For a more complex app, you might need a more sophisticated state management.
                // It removes old activities from this section and adds the new ones.
                const otherActivities = allActivities.filter(act => act.sectionId !== sectionId);
                allActivities.splice(0, allActivities.length, ...otherActivities, ...sectionActivities);

                // Sort activities by end date
                const sortedActivities = [...allActivities].sort((a, b) => a.endDate.toMillis() - b.endDate.toMillis());
                setActivities(sortedActivities);
            });
        });

        setLoading(false);

        // Cleanup function for all listeners
        return () => {
            unsubscribes.forEach(unsub => unsub());
        };
    };

    fetchActivities();

  }, [app, userProfile]);

  const getStatus = (startDate: Timestamp, endDate: Timestamp): { text: string; variant: 'default' | 'secondary' | 'destructive' } => {
      const now = Timestamp.now();
      if (now < startDate) return { text: 'Programada', variant: 'secondary' };
      if (now > endDate) return { text: 'Finalizada', variant: 'destructive' };
      return { text: 'Activa', variant: 'default' };
  }

  const resourceTypeLabels = {
    forum: 'Foro',
    exam: 'Examen',
    activity: 'Actividad',
    task: 'Tarea',
  };

  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
        <Card>
            <CardHeader>
              <CardTitle>Resumen de Actividades</CardTitle>
              <CardDescription>
                Aquí se listan todas las actividades, tareas, exámenes y foros que has creado en tus secciones.
              </CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <p>Cargando actividades...</p>
                ) : activities.length > 0 ? (
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Título</TableHead>
                            <TableHead>Tipo</TableHead>
                            <TableHead>Sección</TableHead>
                            <TableHead>Inicia</TableHead>
                            <TableHead>Finaliza</TableHead>
                            <TableHead>Estado</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {activities.map((activity) => {
                            const status = getStatus(activity.startDate, activity.endDate);
                            return (
                                <TableRow key={activity.id}>
                                <TableCell className="font-medium">{activity.title}</TableCell>
                                <TableCell>{resourceTypeLabels[activity.type]}</TableCell>
                                <TableCell>{activity.sectionName}</TableCell>
                                <TableCell>
                                    {format(activity.startDate.toDate(), "PPP", { locale: es })}
                                </TableCell>
                                <TableCell>
                                    {format(activity.endDate.toDate(), "PPP", { locale: es })}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={status.variant}>
                                        {status.text}
                                    </Badge>
                                </TableCell>
                                </TableRow>
                            )
                        })}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
                        <h3 className="text-xl font-semibold">No hay actividades creadas</h3>
                        <p className="text-muted-foreground mt-2">
                           Ve a "Mis Secciones" para empezar a crear contenido y actividades para tus estudiantes.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    </DashboardLayout>
  );
}


export default function TeacherActivitiesPage() {
    return (
        <AuthGuard allowedRoles={['teacher']}>
        {(userProfile) => <TeacherActivitiesContent userProfile={userProfile} />}
        </AuthGuard>
    );
}