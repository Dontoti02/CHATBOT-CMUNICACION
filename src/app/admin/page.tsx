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
import { BarChart, LineChart, ResponsiveContainer, Bar, XAxis, YAxis, Tooltip, Legend, Line } from 'recharts';
import { Users, GraduationCap, User } from 'lucide-react';
import { useFirebase } from '@/firebase';
import { getFirestore, collection, onSnapshot, query, Timestamp } from 'firebase/firestore';
import { subMonths, format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { es } from 'date-fns/locale';

type UserData = {
  role: 'admin' | 'teacher' | 'student';
  createdAt: Timestamp;
};

type ChartData = {
  name: string;
  value: number;
};

type MonthlyChartData = {
  month: string;
  users: number;
};

export default function AdminDashboardPage() {
  const breadcrumb = [
    { title: 'Admin', href: '/admin' },
    { title: 'Dashboard', href: '/admin' },
  ];
  const { app } = useFirebase();

  const [totalUsers, setTotalUsers] = useState(0);
  const [totalTeachers, setTotalTeachers] = useState(0);
  const [totalStudents, setTotalStudents] = useState(0);
  const [userDistributionData, setUserDistributionData] = useState<ChartData[]>([]);
  const [registrationData, setRegistrationData] = useState<MonthlyChartData[]>([]);
  
  useEffect(() => {
    if (!app) return;
    const db = getFirestore(app);
    const usersQuery = query(collection(db, 'users'));

    const unsubscribe = onSnapshot(usersQuery, (snapshot) => {
      const users = snapshot.docs.map(doc => doc.data() as UserData);

      // Calculate stats
      const teacherCount = users.filter(u => u.role === 'teacher').length;
      const studentCount = users.filter(u => u.role === 'student').length;
      const adminCount = users.filter(u => u.role === 'admin').length;
      
      setTotalUsers(users.length);
      setTotalTeachers(teacherCount);
      setTotalStudents(studentCount);

      // Set user distribution data for chart
      setUserDistributionData([
        { name: 'Admins', value: adminCount },
        { name: 'Docentes', value: teacherCount },
        { name: 'Estudiantes', value: studentCount },
      ]);
      
      // Calculate registration data for the last 6 months
      const now = new Date();
      const monthlyRegistrations: MonthlyChartData[] = [];
      for (let i = 5; i >= 0; i--) {
        const targetMonthDate = subMonths(now, i);
        const monthStart = startOfMonth(targetMonthDate);
        const monthEnd = endOfMonth(targetMonthDate);

        const usersInMonth = users.filter(user => {
          if (user.createdAt) {
            const createdAtDate = user.createdAt.toDate();
            return isWithinInterval(createdAtDate, { start: monthStart, end: monthEnd });
          }
          return false;
        }).length;

        monthlyRegistrations.push({
          month: format(monthStart, 'MMM', { locale: es }),
          users: usersInMonth,
        });
      }
      setRegistrationData(monthlyRegistrations);

    });

    return () => unsubscribe();
  }, [app]);


  return (
    <AuthGuard allowedRoles={['admin']}>
      {(userProfile) => (
        <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
          <div className="grid gap-4 md:gap-8">
            {/* Stat Cards */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Usuarios Totales
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalUsers}</div>
                  <p className="text-xs text-muted-foreground">
                    Usuarios activos en la plataforma
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Docentes
                  </CardTitle>
                  <GraduationCap className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalTeachers}</div>
                  <p className="text-xs text-muted-foreground">
                    Docentes registrados
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Estudiantes</CardTitle>
                  <User className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalStudents}</div>
                   <p className="text-xs text-muted-foreground">
                    Estudiantes registrados
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Distribución de Usuarios</CardTitle>
                  <CardDescription>Usuarios por rol en la plataforma.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={userDistributionData}>
                      <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Nuevos Registros</CardTitle>
                  <CardDescription>Crecimiento de usuarios en los últimos 6 meses.</CardDescription>
                </CardHeader>
                <CardContent>
                   <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={registrationData}>
                      <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false}/>
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="users" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>
        </DashboardLayout>
      )}
    </AuthGuard>
  );
}
