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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Badge } from '@/components/ui/badge';
import { useFirebase } from '@/firebase';
import { createUserWithEmailAndPassword, getAuth } from 'firebase/auth';
import { collection, doc, getFirestore, onSnapshot, query, serverTimestamp, setDoc, where, updateDoc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { initializeApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';
import { Edit, Trash2, MoreHorizontal, UserCheck, UserX, Plus } from 'lucide-react';

type User = {
  id: string;
  fullName: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  status: 'active' | 'inactive';
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
};

const newUserSchema = z.object({
  fullName: z.string().min(1, 'El nombre completo es requerido.'),
  email: z.string().email('Correo electrónico inválido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
  role: z.enum(['admin', 'teacher'], {
    errorMap: () => ({ message: 'Debes seleccionar un rol.' }),
  }),
});

const editUserSchema = z.object({
  fullName: z.string().min(1, 'El nombre completo es requerido.'),
  email: z.string().email('Correo electrónico inválido.'),
  role: z.enum(['admin', 'teacher', 'student'], {
    errorMap: () => ({ message: 'Debes seleccionar un rol.' }),
  }),
});

type NewUserFormValues = z.infer<typeof newUserSchema>;
type EditUserFormValues = z.infer<typeof editUserSchema>;


export default function AdminUsersPage() {
  const breadcrumb = [
    { title: 'Admin', href: '/admin' },
    { title: 'Usuarios', href: '/admin/users' },
  ];
  const { app } = useFirebase();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const form = useForm<NewUserFormValues>({
    resolver: zodResolver(newUserSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
    },
  });

  const editForm = useForm<EditUserFormValues>({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      fullName: '',
      email: '',
      role: 'teacher',
    },
  });

  useEffect(() => {
    if (!app) return;
    const db = getFirestore(app);
    const usersQuery = query(collection(db, "users"));

    const unsubscribe = onSnapshot(usersQuery, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setUsers(usersData);
    }, (error) => {
      console.error("Error al obtener usuarios:", error);
      toast({
        variant: "destructive",
        title: "Error al cargar usuarios",
        description: "No se pudieron obtener los datos de los usuarios.",
      });
    });

    return () => unsubscribe();
  }, [app, toast]);

  // Function to handle user editing
  const handleEditUser = (user: User) => {
    setEditingUser(user);
    editForm.reset({
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    });
    setIsEditDialogOpen(true);
  };

  // Function to handle user deletion
  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!app) return;
    
    try {
      const db = getFirestore(app);
      await deleteDoc(doc(db, "users", userId));
      
      toast({
        title: "Usuario eliminado",
        description: `${userName} ha sido eliminado del sistema.`,
      });
    } catch (error: any) {
      console.error("Error al eliminar usuario:", error);
      toast({
        variant: "destructive",
        title: "Error al eliminar usuario",
        description: error.message || "No se pudo eliminar el usuario.",
      });
    }
  };

  // Function to toggle user status
  const handleToggleUserStatus = async (userId: string, currentStatus: string, userName: string) => {
    if (!app) return;
    
    try {
      const db = getFirestore(app);
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      
      await updateDoc(doc(db, "users", userId), {
        status: newStatus
      });
      
      toast({
        title: `Usuario ${newStatus === 'active' ? 'habilitado' : 'inhabilitado'}`,
        description: `${userName} ha sido ${newStatus === 'active' ? 'habilitado' : 'inhabilitado'}.`,
      });
    } catch (error: any) {
      console.error("Error al cambiar estado del usuario:", error);
      toast({
        variant: "destructive",
        title: "Error al cambiar estado",
        description: error.message || "No se pudo cambiar el estado del usuario.",
      });
    }
  };


  // Function to update user
  const onEditSubmit = async (data: EditUserFormValues) => {
    if (!app || !editingUser) return;
    
    try {
      const db = getFirestore(app);
      await updateDoc(doc(db, "users", editingUser.id), {
        fullName: data.fullName,
        email: data.email,
        role: data.role,
      });
      
      toast({
        title: "Usuario actualizado",
        description: `Los datos de ${data.fullName} han sido actualizados.`,
      });
      
      setIsEditDialogOpen(false);
      setEditingUser(null);
      editForm.reset();
    } catch (error: any) {
      console.error("Error al actualizar usuario:", error);
      toast({
        variant: "destructive",
        title: "Error al actualizar usuario",
        description: error.message || "No se pudo actualizar el usuario.",
      });
    }
  };

  const onSubmit = async (data: NewUserFormValues) => {
    if (!app) return;
    
    const secondaryApp = initializeApp(firebaseConfig, `secondary-app-${Date.now()}`);
    const secondaryAuth = getAuth(secondaryApp);
    const db = getFirestore(app);

     try {
      const userCredential = await createUserWithEmailAndPassword(secondaryAuth, data.email, data.password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        fullName: data.fullName,
        photoURL: '',
        role: data.role,
        status: 'active',
        createdAt: serverTimestamp()
      });
      
      toast({
        title: "Usuario Creado",
        description: `La cuenta para ${data.fullName} ha sido creada con éxito.`,
      });
      
      setIsCreateDialogOpen(false);
      form.reset();
    } catch (error: any) {
      console.error("Error al crear usuario:", error);
      toast({
        variant: "destructive",
        title: "Error al crear usuario",
        description: error.message || "No se pudo crear la cuenta.",
      });
    }
  };


  return (
    <AuthGuard allowedRoles={['admin']}>
      {(userProfile) => (
        <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
          <div className="space-y-6">
            {/* Header with Create Button */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Gestión de Usuarios</h2>
                <p className="text-muted-foreground">
                  Administra todos los usuarios del sistema: crear, editar, eliminar y cambiar estados.
                </p>
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Crear Usuario
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Crear Nuevo Usuario</DialogTitle>
                    <DialogDescription>
                      Crea una nueva cuenta. La contraseña se debe comunicar al usuario.
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="fullName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nombre Completo</FormLabel>
                            <FormControl>
                              <Input placeholder="Nombre del usuario" {...field} />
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
                              <Input type="email" placeholder="usuario@email.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contraseña Temporal</FormLabel>
                            <FormControl>
                              <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="role"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rol</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecciona un rol" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="teacher">Docente</SelectItem>
                                <SelectItem value="admin">Administrador</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <DialogFooter>
                        <Button type="submit" disabled={form.formState.isSubmitting}>
                          {form.formState.isSubmitting ? 'Creando...' : 'Crear Usuario'}
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Users Table */}
            <Card>
              <CardHeader>
                <CardTitle>Lista de Usuarios</CardTitle>
                <CardDescription>
                  Todos los usuarios registrados en el sistema con sus respectivos roles y estados.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Fecha de Creación</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.fullName}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant={
                            user.role === 'admin' ? 'default' : 
                            user.role === 'teacher' ? 'secondary' : 
                            'outline'
                          }>
                            {user.role === 'admin' ? 'Administrador' :
                             user.role === 'teacher' ? 'Docente' : 'Estudiante'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.status === 'active' ? 'default' : 'destructive'}>
                            {user.status === 'active' ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {user.createdAt ? new Date(user.createdAt.seconds * 1000).toLocaleDateString() : '-'}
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
                              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleEditUser(user)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleToggleUserStatus(user.id, user.status || 'active', user.fullName)}
                              >
                                {user.status === 'active' ? (
                                  <>
                                    <UserX className="mr-2 h-4 w-4" />
                                    Inhabilitar
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="mr-2 h-4 w-4" />
                                    Habilitar
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Eliminar
                                  </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Esta acción no se puede deshacer. Esto eliminará permanentemente la cuenta de {user.fullName} y todos sus datos asociados.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction 
                                      onClick={() => handleDeleteUser(user.id, user.fullName)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Eliminar
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Edit User Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Editar Usuario</DialogTitle>
                  <DialogDescription>
                    Modifica los datos del usuario. Los cambios se guardarán inmediatamente.
                  </DialogDescription>
                </DialogHeader>
                <Form {...editForm}>
                  <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
                    <FormField
                      control={editForm.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre Completo</FormLabel>
                          <FormControl>
                            <Input placeholder="Nombre del usuario" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Correo Electrónico</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="usuario@email.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rol</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecciona un rol" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="student">Estudiante</SelectItem>
                              <SelectItem value="teacher">Docente</SelectItem>
                              <SelectItem value="admin">Administrador</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="submit" disabled={editForm.formState.isSubmitting}>
                        {editForm.formState.isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </DashboardLayout>
      )}
    </AuthGuard>
  );
}
