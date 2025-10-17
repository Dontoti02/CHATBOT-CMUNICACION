'use client';

import { useEffect, useState } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFirebase } from '@/firebase';
import { getFirestore, collection, addDoc, serverTimestamp, onSnapshot, query, where, doc, getDoc, updateDoc, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { MoreHorizontal, Edit, Trash2, User } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserProfile } from '@/types/user-profile';

const sectionSchema = z.object({
  grade: z.string().min(1, 'El grado es requerido.'),
  sectionName: z.string().min(1, 'La sección es requerida.'),
});

type SectionFormValues = z.infer<typeof sectionSchema>;

const assignTeacherSchema = z.object({
  teacherId: z.string().min(1, 'Debes seleccionar un docente.'),
});

type AssignTeacherFormValues = z.infer<typeof assignTeacherSchema>;


type Teacher = {
  uid: string;
  fullName: string;
}

type Section = {
  id: string;
  grade: string;
  sectionName: string;
  teacherId?: string;
  teacherName?: string;
};

export default function AdminSectionsPage() {
  const breadcrumb = [
    { title: 'Admin', href: '/admin' },
    { title: 'Secciones', href: '/admin/sections' },
  ];
  const { app } = useFirebase();
  const { toast } = useToast();
  const [sections, setSections] = useState<Section[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);

  const sectionForm = useForm<SectionFormValues>({
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      grade: '',
      sectionName: '',
    },
  });

  const assignTeacherForm = useForm<AssignTeacherFormValues>({
    resolver: zodResolver(assignTeacherSchema),
  });

  useEffect(() => {
    if (!app) return;
    const db = getFirestore(app);
    // Fetch teachers
    const teachersQuery = query(collection(db, "users"), where("role", "==", "teacher"));
    const unsubscribeTeachers = onSnapshot(teachersQuery, (snapshot) => {
      const teachersData = snapshot.docs.map(doc => doc.data() as UserProfile)
        .map(({ uid, fullName }) => ({ uid, fullName }));
      setTeachers(teachersData);
    });
    
    // Fetch sections
    const sectionsQuery = query(collection(db, "sections"), orderBy("grade"));
    const unsubscribeSections = onSnapshot(sectionsQuery, async (snapshot) => {
      const sectionsDataPromises = snapshot.docs.map(async (docSnapshot) => {
        const sectionData = docSnapshot.data() as Omit<Section, 'id' | 'teacherName'>;
        let teacherName = 'No asignado';
        if (sectionData.teacherId) {
          const teacherDocRef = doc(db, 'users', sectionData.teacherId);
          const teacherDoc = await getDoc(teacherDocRef);
          if (teacherDoc.exists()) {
            teacherName = teacherDoc.data().fullName;
          }
        }
        return {
          id: docSnapshot.id,
          ...sectionData,
          teacherName,
        } as Section;
      });
      const sectionsData = await Promise.all(sectionsDataPromises);
      
      const sortedSections = sectionsData.sort((a, b) => {
        const gradeA = parseInt(a.grade.match(/\d+/)?.[0] || '0', 10);
        const gradeB = parseInt(b.grade.match(/\d+/)?.[0] || '0', 10);
        if (gradeA !== gradeB) {
          return gradeA - gradeB;
        }
        return a.sectionName.localeCompare(b.sectionName);
      });

      setSections(sortedSections);
    }, (error) => {
      console.error("Error al obtener secciones:", error);
      toast({
        variant: "destructive",
        title: "Error al cargar secciones",
        description: "No se pudieron obtener los datos.",
      });
    });

    return () => {
      unsubscribeTeachers();
      unsubscribeSections();
    };
  }, [app, toast]);
  
  useEffect(() => {
    if (selectedSection && isAssignDialogOpen) {
      assignTeacherForm.reset({
        teacherId: selectedSection.teacherId || '',
      });
    }
  }, [selectedSection, isAssignDialogOpen, assignTeacherForm]);


  const onSectionSubmit = async (data: SectionFormValues) => {
    if (!app) return;
    const db = getFirestore(app);

    try {
      await addDoc(collection(db, 'sections'), {
        ...data,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'Sección Creada',
        description: `La sección "${data.grade} - ${data.sectionName}" ha sido creada exitosamente.`,
      });
      sectionForm.reset();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error al crear la sección',
        description: error.message || 'Ocurrió un problema al guardar los datos.',
      });
    }
  };
  
  const handleAssignTeacher = (section: Section) => {
    setSelectedSection(section);
    setIsAssignDialogOpen(true);
  };
  
  const onAssignTeacherSubmit = async (data: AssignTeacherFormValues) => {
    if (!app || !selectedSection) return;
    const db = getFirestore(app);
    const sectionRef = doc(db, "sections", selectedSection.id);
    try {
      await updateDoc(sectionRef, { teacherId: data.teacherId });
      toast({
        title: "Docente Asignado",
        description: "El docente ha sido asignado a la sección correctamente.",
      });
      setIsAssignDialogOpen(false);
      setSelectedSection(null);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error al asignar",
        description: error.message || "No se pudo asignar el docente.",
      });
    }
  };

  return (
    <AuthGuard allowedRoles={['admin']}>
      {(userProfile) => (
        <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Crear Nueva Sección</CardTitle>
                <CardDescription>
                  Añade un nuevo grado y sección a la plataforma.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...sectionForm}>
                  <form onSubmit={sectionForm.handleSubmit(onSectionSubmit)} className="grid md:grid-cols-3 gap-4 items-end">
                    <FormField
                      control={sectionForm.control}
                      name="grade"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Grado</FormLabel>
                          <FormControl>
                            <Input placeholder="Ej: 1ro de Primaria" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={sectionForm.control}
                      name="sectionName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sección</FormLabel>
                          <FormControl>
                            <Input placeholder="Ej: A" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div>
                      <Button type="submit" disabled={sectionForm.formState.isSubmitting}>
                        {sectionForm.formState.isSubmitting ? 'Creando...' : 'Crear Sección'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <div>
              <h3 className="text-xl font-bold tracking-tight mb-4">Secciones Existentes</h3>
              {sections.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {sections.map((section) => (
                    <Card key={section.id}>
                      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                        <div className="space-y-1">
                           <CardTitle className="text-lg">{section.grade}</CardTitle>
                           <CardDescription>Sección {section.sectionName}</CardDescription>
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Abrir menú</span>
                                <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleAssignTeacher(section)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    <span>Asignar Docente</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive" onClick={() => toast({ title: "Próximamente", description: "La eliminación estará disponible pronto."})}>
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    <span>Eliminar</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center text-sm text-muted-foreground">
                            <User className="mr-2 h-4 w-4" />
                            <span>{section.teacherName}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                    <p className="text-sm text-muted-foreground">No hay secciones creadas todavía.</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Assign Teacher Dialog */}
          <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Asignar Docente</DialogTitle>
                <DialogDescription>
                  Selecciona un docente para la sección "{selectedSection?.grade} - {selectedSection?.sectionName}".
                </DialogDescription>
              </DialogHeader>
              <Form {...assignTeacherForm}>
                <form onSubmit={assignTeacherForm.handleSubmit(onAssignTeacherSubmit)} className="space-y-4 py-4">
                  <FormField
                    control={assignTeacherForm.control}
                    name="teacherId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Docente</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccione un docente" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {teachers.map((teacher) => (
                              <SelectItem key={teacher.uid} value={teacher.uid}>
                                {teacher.fullName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => setIsAssignDialogOpen(false)}>Cancelar</Button>
                    <Button type="submit" disabled={assignTeacherForm.formState.isSubmitting}>
                      {assignTeacherForm.formState.isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

        </DashboardLayout>
      )}
    </AuthGuard>
  );
}
