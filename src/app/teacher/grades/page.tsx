'use client';

import { useEffect, useState } from 'react';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Button } from '@/components/ui/button';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { useFirebase } from '@/firebase';
import { getFirestore, collection, query, where, onSnapshot, doc, getDocs, writeBatch, documentId } from 'firebase/firestore';
import { UserProfile } from '@/types/user-profile';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

type Section = {
  id: string;
  grade: string;
  sectionName: string;
};

type Student = UserProfile & { id: string };

type Grade = {
  competency1: number | null;
  competency2: number | null;
  competency3: number | null;
  average: number | null;
};

type StudentGrades = Record<string, Grade>;

const competencies = [
    { id: 'competency1', name: 'Se comunica oralmente' },
    { id: 'competency2', name: 'Lee diversos tipos de textos' },
    { id: 'competency3', name: 'Escribe diversos tipos de textos' },
];

function TeacherGradesContent({ userProfile }: { userProfile: UserProfile }) {
  const breadcrumb = [
    { title: 'Docente', href: '/teacher' },
    { title: 'Calificaciones', href: '/teacher/grades' },
  ];
  const { app } = useFirebase();
  const db = app ? getFirestore(app) : null;
  const { toast } = useToast();

  const [sections, setSections] = useState<Section[]>([]);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<StudentGrades>({});
  const [loadingSections, setLoadingSections] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Fetch teacher's sections
  useEffect(() => {
    if (!db || !userProfile) return;
    const q = query(collection(db, "sections"), where("teacherId", "==", userProfile.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sectionsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Section));
      setSections(sectionsData);
      setLoadingSections(false);
    });
    return () => unsubscribe();
  }, [db, userProfile]);

  // Fetch students and grades for selected section
  useEffect(() => {
    if (!db || !selectedSection) {
        setStudents([]);
        setGrades({});
        return;
    };

    setLoadingStudents(true);
    
    // 1. Find students in the selected section
    const studentsQuery = query(collection(db, "users"), where("role", "==", "student"), where("sectionId", "==", selectedSection));
    
    const unsubscribeStudents = onSnapshot(studentsQuery, async (snapshot) => {
        const studentList = snapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() } as Student))
            .sort((a, b) => a.fullName.localeCompare(b.fullName));
        
        setStudents(studentList);

        // 2. Fetch grades for these students
        if (studentList.length > 0) {
            const studentIds = studentList.map(s => s.uid);
            const gradesQuery = query(collection(db, `sections/${selectedSection}/grades`));
            
            const gradesSnapshot = await getDocs(gradesQuery);
            const existingGrades: StudentGrades = {};
            gradesSnapshot.forEach(doc => {
                if (studentIds.includes(doc.id)) {
                    const data = doc.data();
                    existingGrades[doc.id] = {
                        competency1: data.competency1 ?? null,
                        competency2: data.competency2 ?? null,
                        competency3: data.competency3 ?? null,
                        average: data.average ?? null,
                    };
                }
            });

            // Initialize grades for all students
            const initialGrades = studentList.reduce((acc, student) => {
                acc[student.uid] = existingGrades[student.uid] || {
                    competency1: null,
                    competency2: null,
                    competency3: null,
                    average: null,
                };
                return acc;
            }, {} as StudentGrades);

            setGrades(initialGrades);
        } else {
            setGrades({});
        }
        setLoadingStudents(false);
    });

    return () => unsubscribeStudents();

  }, [db, selectedSection]);


  const handleGradeChange = (studentId: string, competency: keyof Grade, value: string) => {
    const numericValue = value === '' ? null : Math.max(0, Math.min(20, parseInt(value, 10)));
    
    setGrades(prev => {
        const studentGrades = { ...prev[studentId], [competency]: numericValue };
        const { competency1, competency2, competency3 } = studentGrades;
        
        const validGrades = [competency1, competency2, competency3].filter(g => g !== null) as number[];
        const average = validGrades.length > 0 ? Math.round(validGrades.reduce((a, b) => a + b, 0) / validGrades.length) : null;
        
        return {
            ...prev,
            [studentId]: {
                ...studentGrades,
                average: average
            }
        };
    });
  };

  const handleSaveChanges = async () => {
    if (!db || !selectedSection) return;
    const batch = writeBatch(db);

    Object.entries(grades).forEach(([studentId, gradeData]) => {
      const gradeRef = doc(db, `sections/${selectedSection}/grades`, studentId);
      batch.set(gradeRef, gradeData, { merge: true });
    });

    try {
      await batch.commit();
      toast({
        title: 'Calificaciones Guardadas',
        description: 'Las notas de los estudiantes han sido actualizadas.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error al guardar',
        description: error.message || 'No se pudieron guardar las calificaciones.',
      });
    }
  };


  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Registro de Calificaciones</CardTitle>
            <CardDescription>
              Selecciona una sección para ver a los estudiantes y registrar sus calificaciones por competencia.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingSections ? <Skeleton className="h-10 w-full max-w-sm" /> : (
                 <Select onValueChange={setSelectedSection} disabled={sections.length === 0}>
                    <SelectTrigger className="w-full max-w-sm">
                        <SelectValue placeholder={sections.length > 0 ? "Selecciona una sección" : "No tienes secciones asignadas"} />
                    </SelectTrigger>
                    <SelectContent>
                        {sections.map(section => (
                            <SelectItem key={section.id} value={section.id}>
                                {section.grade} - {section.sectionName}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
          </CardContent>
        </Card>
        
        {selectedSection && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                    <CardTitle>Estudiantes de la Sección</CardTitle>
                    <CardDescription>
                        Ingresa las notas del 0 al 20. El promedio se calculará automáticamente.
                    </CardDescription>
                </div>
                <Button onClick={handleSaveChanges} disabled={loadingStudents}>Guardar Cambios</Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingStudents ? (
                <div className="space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
              ) : students.length > 0 ? (
                <div className="overflow-x-auto">
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead className="min-w-[200px]">Estudiante</TableHead>
                        {competencies.map(c => <TableHead key={c.id}>{c.name}</TableHead>)}
                        <TableHead className="text-right">Promedio</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {students.map(student => (
                        <TableRow key={student.uid}>
                            <TableCell className="font-medium">{student.fullName}</TableCell>
                            {competencies.map(c => (
                                <TableCell key={c.id}>
                                    <Input
                                        type="number"
                                        min="0"
                                        max="20"
                                        value={grades[student.uid]?.[c.id as keyof Grade] ?? ''}
                                        onChange={(e) => handleGradeChange(student.uid, c.id as keyof Grade, e.target.value)}
                                        className="w-20"
                                    />
                                </TableCell>
                            ))}
                            <TableCell className="text-right font-semibold">
                                {grades[student.uid]?.average ?? '-'}
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No hay estudiantes registrados en esta sección.</p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}


export default function TeacherGradesPage() {
    return (
        <AuthGuard allowedRoles={['teacher']}>
        {(userProfile) => <TeacherGradesContent userProfile={userProfile} />}
        </AuthGuard>
    );
}
