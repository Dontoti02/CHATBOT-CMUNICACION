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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Badge } from '@/components/ui/badge';
import { useFirebase } from '@/firebase';
import { collection, deleteDoc, doc, getFirestore, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, ToggleLeft, ToggleRight, Trash2, Edit } from 'lucide-react';

const editStudentSchema = z.object({
  fullName: z.string().min(1, 'El nombre completo es requerido.'),
  email: z.string().email('Correo electrónico inválido.'),
});

type EditStudentFormValues = z.infer<typeof editStudentSchema>;

type Student = {
  id: string;
  uid: string;
  fullName: string;
  email: string;
  status: 'active' | 'inactive';
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
};

export default function AdminStudentsPage() {
  const breadcrumb = [
    { title: 'Admin', href: '/admin' },
    { title: 'Gestion Estudiantes', href: '/admin/students' },
  ];
  const { app } = useFirebase();
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const form = useForm<EditStudentFormValues>({
    resolver: zodResolver(editStudentSchema),
  });

  useEffect(() => {
    if (!app) return;
    const db = getFirestore(app);
    const studentsQuery = query(collection(db, "users"), where("role", "==", "student"));

    const unsubscribe = onSnapshot(studentsQuery, (snapshot) => {
      const studentsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Student));
      setStudents(studentsData);
    }, (error) => {
      console.error("Error al obtener estudiantes:", error);
      toast({
        variant: "destructive",
        title: "Error al cargar estudiantes",
        description: "No se pudieron obtener los datos de los estudiantes.",
      });
    });

    return () => unsubscribe();
  }, [app, toast]);

  useEffect(() => {
    if (selectedStudent && isEditDialogOpen) {
      form.reset({
        fullName: selectedStudent.fullName,
        email: selectedStudent.email,
      });
    }
  }, [selectedStudent, isEditDialogOpen, form]);

  const handleToggleStatus = async (student: Student) => {
    if (!app) return;
    const db = getFirestore(app);
    const studentRef = doc(db, 'users', student.uid);
    const newStatus = student.status === 'active' ? 'inactive' : 'active';
    try {
      await updateDoc(studentRef, { status: newStatus });
      toast({
        title: "Estado Actualizado",
        description: `El estudiante ${student.fullName} ha sido ${newStatus === 'active' ? 'habilitado' : 'inhabilitado'}.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error al actualizar",
        description: error.message || "No se pudo cambiar el estado del estudiante.",
      });
    }
  };
  
  const handleEdit = (student: Student) => {
    setSelectedStudent(student);
    setIsEditDialogOpen(true);
  };
  
  const handleDelete = (student: Student) => {
    setSelectedStudent(student);
    setIsDeleteDialogOpen(true);
  };

  const onEditSubmit = async (data: EditStudentFormValues) => {
    if (!app || !selectedStudent) return;
    const db = getFirestore(app);
    const studentRef = doc(db, 'users', selectedStudent.uid);
    try {
      await updateDoc(studentRef, { 
        fullName: data.fullName,
        email: data.email,
       });
      toast({
        title: "Estudiante Actualizado",
        description: "Los datos del estudiante han sido actualizados.",
      });
      setIsEditDialogOpen(false);
      setSelectedStudent(null);
    } catch (error: any) {
       toast({
        variant: "destructive",
        title: "Error al actualizar",
        description: error.message || "No se pudieron actualizar los datos.",
      });
    }
  };

  const confirmDelete = async () => {
    if (!app || !selectedStudent) return;
    const db = getFirestore(app);
    const studentRef = doc(db, 'users', selectedStudent.uid);
    try {
      await deleteDoc(studentRef);
      // NOTE: Deleting the user from Firebase Auth requires a backend function for security.
      // This action only removes the user's data from Firestore.
      toast({
        title: "Estudiante Eliminado",
        description: `El estudiante ${selectedStudent.fullName} ha sido eliminado de la base de datos.`,
      });
      setIsDeleteDialogOpen(false);
      setSelectedStudent(null);
    } catch (error: any) {
       toast({
        variant: "destructive",
        title: "Error al eliminar",
        description: error.message || "No se pudo eliminar al estudiante.",
      });
    }
  };

  return (
    <AuthGuard allowedRoles={['admin']}>
      {(userProfile) => (
        <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
          <Card>
            <CardHeader>
              <CardTitle>Gestión de Estudiantes</CardTitle>
              <CardDescription>
                Lista de todos los estudiantes registrados en la plataforma.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Fecha de Registro</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.fullName}</TableCell>
                      <TableCell>{student.email}</TableCell>
                      <TableCell>
                        {student.createdAt ? new Date(student.createdAt.seconds * 1000).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={student.status === 'active' ? 'default' : 'destructive'}>
                          {student.status === 'active' ? 'Habilitado' : 'Inhabilitado'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Abrir menú</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleToggleStatus(student)}>
                              {student.status === 'active' ? (
                                <ToggleLeft className="mr-2 h-4 w-4" />
                              ) : (
                                <ToggleRight className="mr-2 h-4 w-4" />
                              )}
                              <span>{student.status === 'active' ? 'Inhabilitar' : 'Habilitar'}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEdit(student)}>
                              <Edit className="mr-2 h-4 w-4" />
                              <span>Editar</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(student)}>
                              <Trash2 className="mr-2 h-4 w-4" />
                              <span>Eliminar</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
          {/* Edit Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Editar Estudiante</DialogTitle>
                <DialogDescription>
                  Actualiza los datos del estudiante. Haz clic en guardar para aplicar los cambios.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onEditSubmit)} className="space-y-4 py-4">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre Completo</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Correo Electrónico</FormLabel>
                        <FormControl>
                          <Input type="email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => setIsEditDialogOpen(false)}>Cancelar</Button>
                    <Button type="submit" disabled={form.formState.isSubmitting}>
                      {form.formState.isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          {/* Delete Alert Dialog */}
          <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Estás seguro de eliminar a este estudiante?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción es permanente y no se puede deshacer. Se eliminarán los datos del estudiante de la base de datos, pero la cuenta de autenticación permanecerá (requiere acción manual o una función de backend).
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setSelectedStudent(null)}>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DashboardLayout>
      )}
    </AuthGuard>
  );
}
