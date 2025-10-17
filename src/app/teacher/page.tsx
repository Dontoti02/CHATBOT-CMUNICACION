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
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, Library, ClipboardList } from 'lucide-react';
import { useFirebase } from '@/firebase';
import { getFirestore, collection, query, where, onSnapshot, getDocs, Timestamp, DocumentData } from 'firebase/firestore';
import { UserProfile } from '@/types/user-profile';
import { Skeleton } from '@/components/ui/skeleton';

type SectionStudentCount = {
  name: string;
  students: number;
};

type ResourceTypeCount = {
  name: string;
  value: number;
};

function TeacherDashboardContent({ userProfile }: { userProfile: UserProfile }) {
  const breadcrumb = [
    { title: 'Docente', href: '/teacher' },
    { title: 'Dashboard', href: '/teacher' },
  ];
  const { app } = useFirebase();
  const db = app ? getFirestore(app) : null;

  const [loading, setLoading] = useState(true);
  const [sectionsCount, setSectionsCount] = useState(0);
  const [studentsCount, setStudentsCount] = useState(0);
  const [activeActivitiesCount, setActiveActivitiesCount] = useState(0);
  const [studentsPerSection, setStudentsPerSection] = useState<SectionStudentCount[]>([]);
  const [resourceDistribution, setResourceDistribution] = useState<ResourceTypeCount[]>([]);

  useEffect(() => {
    if (!db || !userProfile) return;
    setLoading(true);
  
    const sectionsQuery = query(collection(db, "sections"), where("teacherId", "==", userProfile.uid));
  
    const unsubscribeSections = onSnapshot(sectionsQuery, async (sectionsSnapshot) => {
      const assignedSections = sectionsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
  
      setSectionsCount(assignedSections.length);
  
      if (assignedSections.length === 0) {
        setStudentsCount(0);
        setActiveActivitiesCount(0);
        setStudentsPerSection([]);
        setResourceDistribution([]);
        setLoading(false);
        return;
      }
  
      let totalStudents = 0;
      const studentCounts: SectionStudentCount[] = [];
  
      for (const section of assignedSections) {
        const studentsQuery = query(collection(db, "users"), where("sectionId", "==", section.id), where("role", "==", "student"));
        const studentsSnapshot = await getDocs(studentsQuery);
        const count = studentsSnapshot.size;
        totalStudents += count;
        studentCounts.push({ name: `${section.grade} ${section.sectionName}`, students: count });
      }
  
      setStudentsCount(totalStudents);
      setStudentsPerSection(studentCounts);
  
      // Fetch resources for each section and aggregate them
      let allResources: DocumentData[] = [];
      const resourceListeners: (() => void)[] = [];

      const processResources = () => {
        const now = Timestamp.now();
        let activeCount = 0;
        const resourceTypes: Record<string, number> = { forum: 0, exam: 0, activity: 0, task: 0 };

        allResources.forEach(resource => {
          if (resource.startDate && resource.endDate) {
            if (now >= resource.startDate && now <= resource.endDate) {
              activeCount++;
            }
          }
          if(resource.type in resourceTypes) {
            resourceTypes[resource.type]++;
          }
        });

        setActiveActivitiesCount(activeCount);
        const resourceTypeLabels: Record<string, string> = {
            forum: 'Foros',
            exam: 'Exámenes',
            activity: 'Actividades',
            task: 'Tareas',
        };
        setResourceDistribution(Object.entries(resourceTypes).map(([key, value]) => ({ name: resourceTypeLabels[key], value })));
      }

      assignedSections.forEach(section => {
          const resourcesQuery = query(collection(db, `sections/${section.id}/resources`));
          const listener = onSnapshot(resourcesQuery, (resourcesSnapshot) => {
              // Remove old resources from this section and add the new ones
              allResources = allResources.filter(res => res.sectionId !== section.id);
              resourcesSnapshot.forEach(doc => {
                  allResources.push({ ...doc.data(), sectionId: section.id });
              });
              processResources(); // Re-process all resources
          });
          resourceListeners.push(listener);
      });
  
      setLoading(false);

      // Return a cleanup function that unsubscribes from all listeners
      return () => {
        resourceListeners.forEach(unsub => unsub());
      };
    });
  
    return () => {
      unsubscribeSections();
    };
  }, [db, userProfile]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];
  
  if (loading) {
      return (
          <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
               <div className="grid gap-4 md:grid-cols-3">
                    <Card><CardHeader><Skeleton className="h-4 w-3/4"/></CardHeader><CardContent><Skeleton className="h-8 w-1/4"/></CardContent></Card>
                    <Card><CardHeader><Skeleton className="h-4 w-3/4"/></CardHeader><CardContent><Skeleton className="h-8 w-1/4"/></CardContent></Card>
                    <Card><CardHeader><Skeleton className="h-4 w-3/4"/></CardHeader><CardContent><Skeleton className="h-8 w-1/4"/></CardContent></Card>
               </div>
               <div className="grid gap-4 md:grid-cols-2">
                    <Card className="p-4"><Skeleton className="h-full w-full"/></Card>
                    <Card className="p-4"><Skeleton className="h-full w-full"/></Card>
               </div>
          </DashboardLayout>
      )
  }

  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
      <div className="grid gap-4 md:gap-8">
        {/* Stat Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Secciones Asignadas
              </CardTitle>
              <Library className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{sectionsCount}</div>
              <p className="text-xs text-muted-foreground">
                Total de secciones a tu cargo
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Estudiantes
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{studentsCount}</div>
              <p className="text-xs text-muted-foreground">
                Suma de estudiantes en tus secciones
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Actividades Activas</CardTitle>
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeActivitiesCount}</div>
               <p className="text-xs text-muted-foreground">
                Recursos en curso actualmente
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Estudiantes por Sección</CardTitle>
              <CardDescription>Cantidad de estudiantes en cada una de tus secciones.</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={studentsPerSection}>
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="students" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Distribución de Recursos</CardTitle>
              <CardDescription>Tipos de recursos que has creado en tus secciones.</CardDescription>
            </CardHeader>
            <CardContent>
               <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={resourceDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {resourceDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}


export default function TeacherDashboardPage() {
    return (
        <AuthGuard allowedRoles={['teacher']}>
            {(userProfile) => <TeacherDashboardContent userProfile={userProfile} />}
        </AuthGuard>
    )
}
