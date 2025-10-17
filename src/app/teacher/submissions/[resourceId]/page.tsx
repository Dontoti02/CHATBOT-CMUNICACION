'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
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
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useFirebase } from '@/firebase';
import { getFirestore, collection, query, where, onSnapshot, getDocs, doc, getDoc, Timestamp } from 'firebase/firestore';
import { UserProfile } from '@/types/user-profile';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, Link as LinkIcon, Paperclip, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

type Resource = {
  id: string;
  title: string;
  sectionId: string;
};

type Submission = {
  studentId: string;
  studentName: string; 
  comment: string;
  attachmentUrl?: string;
  attachmentName?: string;
  submittedAt: Timestamp;
};


function SubmissionsContent({ userProfile, resourceId }: { userProfile: UserProfile, resourceId: string }) {
  const { app } = useFirebase();
  const db = app ? getFirestore(app) : null;
  const searchParams = useSearchParams();
  const sectionId = searchParams.get('sectionId');
  
  const [resource, setResource] = useState<Resource | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  const breadcrumb = [
    { title: 'Docente', href: '/teacher' },
    { title: 'Mis Secciones', href: '/teacher/sections' },
    { title: 'Sección', href: `/teacher/sections/${sectionId}` },
    { title: 'Entregas', href: '#' },
  ];
  
  useEffect(() => {
    if (!db || !sectionId) {
        setLoading(false);
        return;
    };

    setLoading(true);

    const fetchSubmissions = async () => {
        // Fetch resource details
        const resourceRef = doc(db, 'sections', sectionId, 'resources', resourceId);
        const resourceSnap = await getDoc(resourceRef);
        if (resourceSnap.exists()) {
            setResource({ id: resourceSnap.id, ...resourceSnap.data() } as Resource);
        }

        // Get all students in the section to map IDs to names
        const studentsQuery = query(collection(db, 'users'), where('sectionId', '==', sectionId));
        const studentsSnapshot = await getDocs(studentsQuery);
        const studentMap = new Map<string, string>();
        studentsSnapshot.forEach(doc => {
            const studentData = doc.data() as UserProfile;
            studentMap.set(studentData.uid, studentData.fullName);
        });

        // Listen for submissions
        const submissionsQuery = query(collection(db, 'sections', sectionId, 'resources', resourceId, 'submissions'));
        const unsubscribe = onSnapshot(submissionsQuery, (snapshot) => {
            const submissionsData = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    studentId: data.studentId,
                    studentName: studentMap.get(data.studentId) || 'Estudiante Desconocido',
                    ...data
                } as Submission;
            }).sort((a,b) => b.submittedAt.toMillis() - a.submittedAt.toMillis());
            
            setSubmissions(submissionsData);
            setLoading(false);
        });
        
        return unsubscribe;
    };

    const unsubscribePromise = fetchSubmissions();

    return () => {
        unsubscribePromise.then(unsub => unsub && unsub());
    };
  }, [db, resourceId, sectionId]);


  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
        <Card>
            <CardHeader>
              <CardTitle>Entregas de la Actividad</CardTitle>
              <CardDescription>
                {loading ? <Skeleton className="h-4 w-1/2" /> : `Revisa las entregas de tus estudiantes para la actividad "${resource?.title}".`}
              </CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="space-y-2">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                ) : submissions.length > 0 ? (
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead className="w-[200px]">Estudiante</TableHead>
                            <TableHead>Fecha de Entrega</TableHead>
                            <TableHead>Comentario</TableHead>
                            <TableHead className="text-right">Entrega</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {submissions.map((submission) => (
                            <TableRow key={submission.studentId}>
                            <TableCell className="font-medium">{submission.studentName}</TableCell>
                            <TableCell>
                                {format(submission.submittedAt.toDate(), "PPP p", { locale: es })}
                            </TableCell>
                            <TableCell>
                                {submission.comment ? (
                                     <div className="flex items-start gap-2">
                                        <MessageSquare className="h-4 w-4 mt-1 text-muted-foreground"/> 
                                        <p className="text-muted-foreground italic">"{submission.comment}"</p>
                                     </div>
                                ) : (
                                    <span className="text-muted-foreground/50">Sin comentario</span>
                                )}
                            </TableCell>
                            <TableCell className="text-right">
                                {submission.attachmentUrl && (
                                     <Button asChild variant="outline" size="sm">
                                        <a href={submission.attachmentUrl} target="_blank" rel="noopener noreferrer">
                                            {submission.attachmentName?.includes('.') ? <Paperclip className="mr-2 h-4 w-4" /> : <LinkIcon className="mr-2 h-4 w-4" />}
                                            Ver Entrega
                                        </a>
                                    </Button>
                                )}
                            </TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
                        <h3 className="text-xl font-semibold">No hay entregas todavía</h3>
                        <p className="text-muted-foreground mt-2">
                           Los estudiantes aún no han enviado sus trabajos para esta actividad.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    </DashboardLayout>
  );
}


export default function TeacherSubmissionsPage({ params }: { params: Promise<{ resourceId: string }> }) {
    const { resourceId } = React.use(params);
    return (
        <AuthGuard allowedRoles={['teacher']}>
        {(userProfile) => <SubmissionsContent userProfile={userProfile} resourceId={resourceId} />}
        </AuthGuard>
    );
}
