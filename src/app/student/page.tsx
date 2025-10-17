'use client';

import { useState, useEffect } from 'react';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { UserProfile } from '@/types/user-profile';
import { SectionSelector } from '@/components/section-selector';
import { useFirebase } from '@/firebase';
import { getFirestore, collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, BookCopy, GraduationCap, CheckCircle, Clock, AlertCircle, TrendingUp, Calendar, Target } from 'lucide-react';
import Link from 'next/link';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

// Types for dashboard data
type DashboardStats = {
  totalActivities: number;
  completedActivities: number;
  pendingActivities: number;
  overdueActivities: number;
  averageGrade: number;
  completionRate: number;
};

type ActivityData = {
  id: string;
  title: string;
  type: 'forum' | 'exam' | 'activity' | 'task';
  startDate: Timestamp;
  endDate: Timestamp;
  submitted: boolean;
  submissionDate?: Timestamp;
};

type WeeklyProgressData = {
  week: string;
  completed: number;
  pending: number;
  weekStart: Date;
};

function StudentDashboard({ userProfile }: { userProfile: UserProfile }) {
  const [hasSection, setHasSection] = useState(!!userProfile.sectionId);
  const [stats, setStats] = useState<DashboardStats>({
    totalActivities: 0,
    completedActivities: 0,
    pendingActivities: 0,
    overdueActivities: 0,
    averageGrade: 0,
    completionRate: 0,
  });
  const [activities, setActivities] = useState<ActivityData[]>([]);
  const [weeklyProgress, setWeeklyProgress] = useState<WeeklyProgressData[]>([]);
  const [loading, setLoading] = useState(true);
  const { app } = useFirebase();
  
  const breadcrumb = [
    { title: 'Estudiante', href: '/student' },
    { title: 'Dashboard', href: '/student' },
  ];

  // Function to calculate weekly progress from activities
  const calculateWeeklyProgress = (activities: ActivityData[]): WeeklyProgressData[] => {
    const weeks: { [key: string]: WeeklyProgressData } = {};
    const now = new Date();
    
    // Generate last 8 weeks
    for (let i = 7; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - (i * 7));
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      const weekKey = `Sem ${8 - i}`;
      
      weeks[weekKey] = {
        week: weekKey,
        completed: 0,
        pending: 0,
        weekStart: weekStart
      };
      
      // Count activities for this week
      activities.forEach(activity => {
        if (activity.submissionDate) {
          const submissionDate = activity.submissionDate.toDate();
          if (submissionDate >= weekStart && submissionDate <= weekEnd) {
            weeks[weekKey].completed++;
          }
        } else if (!activity.submitted) {
          const endDate = activity.endDate.toDate();
          if (endDate >= weekStart && endDate <= weekEnd) {
            weeks[weekKey].pending++;
          }
        }
      });
    }
    
    return Object.values(weeks).sort((a, b) => a.weekStart.getTime() - b.weekStart.getTime());
  };

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!app || !userProfile.sectionId) {
        setLoading(false);
        return;
      }

      try {
        const db = getFirestore(app);
        
        // Get all activities for the student's section
        const activitiesQuery = query(
          collection(db, 'sections', userProfile.sectionId, 'resources')
        );
        const activitiesSnapshot = await getDocs(activitiesQuery);
        
        const activitiesData: ActivityData[] = [];

        // Process each activity
        for (const activityDoc of activitiesSnapshot.docs) {
          const activityData = activityDoc.data();
          const activity: ActivityData = {
            id: activityDoc.id,
            title: activityData.title || 'Sin título',
            type: activityData.type || 'activity',
            startDate: activityData.startDate || Timestamp.now(),
            endDate: activityData.endDate || Timestamp.now(),
            submitted: false,
          };

          activitiesData.push(activity);

          // Check if student has submitted this activity and get submission date
          const submissionQuery = query(
            collection(db, 'sections', userProfile.sectionId!, 'resources', activityDoc.id, 'submissions'),
            where('studentId', '==', userProfile.uid)
          );
          
          const submissionSnapshot = await getDocs(submissionQuery);
          if (!submissionSnapshot.empty) {
            activity.submitted = true;
            const submissionData = submissionSnapshot.docs[0].data();
            activity.submissionDate = submissionData.submittedAt || submissionData.createdAt || Timestamp.now();
          }
        }

        setActivities(activitiesData);

        // Calculate weekly progress from real submission data
        const weeklyProgressData = calculateWeeklyProgress(activitiesData);
        setWeeklyProgress(weeklyProgressData);

        // Calculate statistics
        const now = Timestamp.now();
        const totalActivities = activitiesData.length;
        const completedActivities = activitiesData.filter(a => a.submitted).length;
        const pendingActivities = activitiesData.filter(a => !a.submitted && a.endDate >= now).length;
        const overdueActivities = activitiesData.filter(a => !a.submitted && a.endDate < now).length;
        const completionRate = totalActivities > 0 ? (completedActivities / totalActivities) * 100 : 0;

        setStats({
          totalActivities,
          completedActivities,
          pendingActivities,
          overdueActivities,
          averageGrade: 85, // This would come from grades collection in a real implementation
          completionRate,
        });

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (hasSection) {
      fetchDashboardData();
    }
  }, [app, userProfile.sectionId, userProfile.uid, hasSection]);

  // Si el estudiante no tiene sección asignada, mostrar el selector
  if (!hasSection) {
    return (
      <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
        <SectionSelector 
          userId={userProfile.uid} 
          onSectionSelected={() => setHasSection(true)}
        />
      </DashboardLayout>
    );
  }

  // Prepare chart data
  const activityTypeData = [
    { name: 'Actividades', value: activities.filter(a => a.type === 'activity').length, color: '#8884d8' },
    { name: 'Tareas', value: activities.filter(a => a.type === 'task').length, color: '#82ca9d' },
    { name: 'Exámenes', value: activities.filter(a => a.type === 'exam').length, color: '#ffc658' },
    { name: 'Foros', value: activities.filter(a => a.type === 'forum').length, color: '#ff7300' },
  ];

  const progressData = [
    { name: 'Completadas', value: stats.completedActivities, color: '#22c55e' },
    { name: 'Pendientes', value: stats.pendingActivities, color: '#3b82f6' },
    { name: 'Vencidas', value: stats.overdueActivities, color: '#ef4444' },
  ];

  if (loading) {
    return (
      <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="grid gap-6 md:grid-cols-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Bienvenido de nuevo, {userProfile.fullName.split(' ')[0]}!</h2>
                <p className="text-muted-foreground">
                    Aquí tienes un resumen completo de tu progreso académico y actividades.
                </p>
            </div>

            {/* Statistics Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Actividades</CardTitle>
                        <Target className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalActivities}</div>
                        <p className="text-xs text-muted-foreground">
                            Actividades asignadas
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completadas</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{stats.completedActivities}</div>
                        <p className="text-xs text-muted-foreground">
                            {stats.completionRate.toFixed(1)}% de progreso
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
                        <Clock className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">{stats.pendingActivities}</div>
                        <p className="text-xs text-muted-foreground">
                            Por completar
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Vencidas</CardTitle>
                        <AlertCircle className="h-4 w-4 text-red-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{stats.overdueActivities}</div>
                        <p className="text-xs text-muted-foreground">
                            Requieren atención
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Progress Bar */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Progreso General
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span>Completado</span>
                            <span>{stats.completionRate.toFixed(1)}%</span>
                        </div>
                        <Progress value={stats.completionRate} className="h-2" />
                        <p className="text-xs text-muted-foreground">
                            {stats.completedActivities} de {stats.totalActivities} actividades completadas
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Charts Section */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Activity Types Pie Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Tipos de Actividades</CardTitle>
                        <CardDescription>Distribución por tipo de actividad</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={activityTypeData}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                    label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                                >
                                    {activityTypeData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Progress Status Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Estado de Actividades</CardTitle>
                        <CardDescription>Progreso actual de tus actividades</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={progressData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="value" fill="#8884d8">
                                    {progressData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Weekly Progress Chart */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Progreso Semanal
                    </CardTitle>
                    <CardDescription>Actividades completadas por semana</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={weeklyProgress}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="week" />
                            <YAxis />
                            <Tooltip />
                            <Line type="monotone" dataKey="completed" stroke="#22c55e" strokeWidth={2} name="Completadas" />
                            <Line type="monotone" dataKey="pending" stroke="#3b82f6" strokeWidth={2} name="Pendientes" />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Actividades Recientes
                    </CardTitle>
                    <CardDescription>Últimas actividades asignadas y su estado</CardDescription>
                </CardHeader>
                <CardContent>
                    {activities.length > 0 ? (
                        <div className="space-y-3">
                            {activities.slice(0, 5).map((activity) => {
                                const isOverdue = !activity.submitted && activity.endDate < Timestamp.now();
                                const isPending = !activity.submitted && activity.endDate >= Timestamp.now();
                                
                                return (
                                    <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-full ${
                                                activity.submitted ? 'bg-green-100 text-green-600' :
                                                isOverdue ? 'bg-red-100 text-red-600' :
                                                'bg-blue-100 text-blue-600'
                                            }`}>
                                                {activity.submitted ? <CheckCircle className="h-4 w-4" /> :
                                                 isOverdue ? <AlertCircle className="h-4 w-4" /> :
                                                 <Clock className="h-4 w-4" />}
                                            </div>
                                            <div>
                                                <p className="font-medium">{activity.title}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {activity.type === 'activity' ? 'Actividad' :
                                                     activity.type === 'task' ? 'Tarea' :
                                                     activity.type === 'exam' ? 'Examen' : 'Foro'}
                                                    {activity.endDate && ` • Vence: ${activity.endDate.toDate().toLocaleDateString()}`}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-1 text-xs rounded-full ${
                                                activity.submitted ? 'bg-green-100 text-green-800' :
                                                isOverdue ? 'bg-red-100 text-red-800' :
                                                'bg-blue-100 text-blue-800'
                                            }`}>
                                                {activity.submitted ? 'Completada' :
                                                 isOverdue ? 'Vencida' : 'Pendiente'}
                                            </span>
                                            <Button asChild size="sm" variant="outline">
                                                <Link href={`/student/activity/${activity.id}`}>
                                                    Ver
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-center text-muted-foreground py-8">
                            No hay actividades asignadas aún.
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BookCopy className="h-6 w-6 text-primary" />
                            Sesiones de Aprendizaje
                        </CardTitle>
                        <CardDescription>
                            Explora las unidades y completa las actividades asignadas.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow flex items-end">
                        <Button asChild>
                            <Link href="/student/sessions">
                                Ir a Sesiones <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <GraduationCap className="h-6 w-6 text-primary" />
                            Mis Calificaciones
                        </CardTitle>
                        <CardDescription>
                            Consulta las notas registradas por tu docente.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow flex items-end">
                        <Button asChild>
                            <Link href="/student/grades">
                                Ver Calificaciones <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    </DashboardLayout>
  );
}

export default function StudentDashboardPage() {
    return (
        <AuthGuard allowedRoles={['student']}>
            {(userProfile) => <StudentDashboard userProfile={userProfile} />}
        </AuthGuard>
    )
}
