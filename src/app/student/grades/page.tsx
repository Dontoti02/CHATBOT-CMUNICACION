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
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { useFirebase } from '@/firebase';
import { getFirestore, doc, onSnapshot } from 'firebase/firestore';
import { UserProfile } from '@/types/user-profile';
import { Skeleton } from '@/components/ui/skeleton';

type Grade = {
  competency1: number | null;
  competency2: number | null;
  competency3: number | null;
  average: number | null;
};

type ChartData = {
  name: string;
  calificacion: number;
};

const competencies = [
  { id: 'competency1', name: 'Se comunica oralmente' },
  { id: 'competency2', name: 'Lee diversos tipos de textos' },
  { id: 'competency3', name: 'Escribe diversos tipos de textos' },
];

function StudentGradesContent({ userProfile }: { userProfile: UserProfile }) {
  const breadcrumb = [
    { title: 'Estudiante', href: '/student' },
    { title: 'Mis Calificaciones', href: '/student/grades' },
  ];
  const { app } = useFirebase();
  const db = app ? getFirestore(app) : null;

  const [grades, setGrades] = useState<Grade | null>(null);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartData[]>([]);

  useEffect(() => {
    if (!db || !userProfile.sectionId) {
      setLoading(false);
      return;
    }
    const gradeRef = doc(db, `sections/${userProfile.sectionId}/grades`, userProfile.uid);
    const unsubscribe = onSnapshot(gradeRef, (docSnap) => {
      if (docSnap.exists()) {
        const gradeData = docSnap.data() as Grade;
        setGrades(gradeData);
        
        const newChartData = competencies.map(c => ({
            name: c.name.split(' ').slice(0, 2).join(' '),
            calificacion: gradeData[c.id as keyof Grade] as number | 0,
        }));
        setChartData(newChartData);

      } else {
        setGrades(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [db, userProfile]);

  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
      <div className="space-y-6">
        <div>
            <h2 className="text-2xl font-bold tracking-tight">Mis Calificaciones</h2>
            <p className="text-muted-foreground">
                Aquí puedes ver tus notas y tu progreso en el curso de Comunicación.
            </p>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
              <CardContent><Skeleton className="h-24 w-full" /></CardContent>
            </Card>
            <Card>
              <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
              <CardContent><Skeleton className="h-48 w-full" /></CardContent>
            </Card>
          </div>
        ) : grades ? (
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Resumen de Notas</CardTitle>
                <CardDescription>Tus calificaciones por cada competencia evaluada.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Competencia</TableHead>
                      <TableHead className="text-right">Calificación</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {competencies.map(c => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.name}</TableCell>
                        <TableCell className="text-right text-lg font-bold">
                          {grades[c.id as keyof Grade] ?? '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-muted/50">
                        <TableCell className="font-bold text-lg">Promedio Final</TableCell>
                        <TableCell className="text-right text-2xl font-extrabold text-primary">
                          {grades.average ?? '-'}
                        </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Desempeño por Competencia</CardTitle>
                        <CardDescription>Comparación visual de tus notas.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chartData}>
                            <XAxis dataKey="name" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} interval={0} />
                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} domain={[0, 20]} />
                            <Tooltip />
                            <Bar dataKey="calificacion" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Evolución de tu Promedio</CardTitle>
                        <CardDescription>Tu rendimiento general a lo largo del tiempo.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={[{ name: 'Promedio Actual', promedio: grades.average }]}>
                                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false}/>
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} domain={[0, 20]}/>
                                <Tooltip />
                                <Line type="monotone" dataKey="promedio" stroke="hsl(var(--primary))" strokeWidth={3} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                         <p className="text-xs text-center text-muted-foreground mt-2">Nota: Se necesita más historial para mostrar una evolución detallada.</p>
                    </CardContent>
                </Card>
            </div>
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Tu docente aún no ha registrado tus calificaciones.</p>
              <p className="text-muted-foreground text-sm">Vuelve a revisar más tarde.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function StudentGradesPage() {
  return (
    <AuthGuard allowedRoles={['student']}>
      {(userProfile) => <StudentGradesContent userProfile={userProfile} />}
    </AuthGuard>
  );
}
