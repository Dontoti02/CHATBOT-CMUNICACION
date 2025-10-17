'use client';

import * as React from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { UserProfile } from "@/types/user-profile";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useFirebase } from "@/firebase";
import { getAuth, reauthenticateWithCredential, EmailAuthProvider, updatePassword } from "firebase/auth";
import { getFirestore, doc, updateDoc } from "firebase/firestore";
import { uploadFile } from "@/services/cloudinary";

const profileFormSchema = z.object({
  fullName: z.string().min(1, "El nombre es requerido."),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

const passwordFormSchema = z.object({
    currentPassword: z.string().min(1, "La contraseña actual es requerida."),
    newPassword: z.string().min(6, "La nueva contraseña debe tener al menos 6 caracteres."),
    confirmPassword: z.string()
}).refine(data => data.newPassword === data.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
});

type PasswordFormValues = z.infer<typeof passwordFormSchema>;


function SettingsContent({ userProfile }: { userProfile: UserProfile }) {
  const { toast } = useToast();
  const { app } = useFirebase();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(userProfile.photoURL || null);
  
  const breadcrumb = [
    { title: 'Dashboard', href: `/${userProfile.role}` },
    { title: 'Configuración', href: '/settings' },
  ];

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: userProfile.fullName,
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
      resolver: zodResolver(passwordFormSchema),
      defaultValues: {
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      }
  });

  const onProfileSubmit = async (data: ProfileFormValues) => {
    if (!app || !userProfile) return;
    const db = getFirestore(app);
    const userRef = doc(db, 'users', userProfile.uid);

    try {
      let photoURL = userProfile.photoURL;

      if (avatarFile) {
        toast({ title: 'Subiendo imagen...', description: 'Por favor espera.' });
        photoURL = await uploadFile(avatarFile, 'profiles');
      }

      await updateDoc(userRef, {
        fullName: data.fullName,
        photoURL: photoURL,
      });

      toast({
        title: "Perfil Actualizado",
        description: "Tus datos han sido actualizados correctamente.",
      });

      setAvatarFile(null);

    } catch (error: any) {
       toast({
        variant: "destructive",
        title: "Error al actualizar",
        description: error.message || "No se pudieron actualizar los datos.",
      });
    }
  };

  const onPasswordSubmit = async (data: PasswordFormValues) => {
    if (!app) return;
    const auth = getAuth(app);
    const user = auth.currentUser;

    if (!user || !user.email) {
      toast({ variant: "destructive", title: "Error", description: "No se pudo encontrar el usuario." });
      return;
    }
    
    const credential = EmailAuthProvider.credential(user.email, data.currentPassword);
    
    try {
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, data.newPassword);
      toast({
        title: "Contraseña Cambiada",
        description: "Tu contraseña ha sido cambiada exitosamente.",
      });
      passwordForm.reset({ currentPassword: "", newPassword: "", confirmPassword: ""});
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error al cambiar la contraseña",
        description: "La contraseña actual es incorrecta o ha ocurrido un error.",
      });
    }
  };
  
  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
        toast({
          title: 'Imagen de perfil seleccionada',
          description: 'Haz clic en "Guardar Cambios" para aplicar la nueva foto.',
        });
      };
      reader.readAsDataURL(file);
    }
  };

  React.useEffect(() => {
    profileForm.reset({
      fullName: userProfile.fullName,
    })
    setAvatarPreview(userProfile.photoURL || null)
  }, [userProfile, profileForm]);

  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
      <div className="space-y-6">
          <div>
              <h2 className="text-2xl font-bold tracking-tight">Configuración</h2>
              <p className="text-muted-foreground">
                  Gestiona la configuración de tu cuenta.
              </p>
          </div>
          <Separator />

          <Tabs defaultValue="profile" className="space-y-4">
              <TabsList>
                  <TabsTrigger value="profile">Perfil</TabsTrigger>
                  <TabsTrigger value="security">Seguridad</TabsTrigger>
              </TabsList>
              
              <TabsContent value="profile" className="space-y-4">
                  <Card>
                      <CardHeader>
                          <CardTitle>Información del Perfil</CardTitle>
                          <CardDescription>
                              Actualiza la información de tu perfil público.
                          </CardDescription>
                      </CardHeader>
                      <CardContent>
                          <Form {...profileForm}>
                          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
                            <div className="space-y-2">
                              <Label>Foto de Perfil</Label>
                              <div className="flex items-center gap-4">
                                <Avatar className="h-20 w-20">
                                  <AvatarImage src={avatarPreview || undefined} alt="Foto de perfil" />
                                  <AvatarFallback>{userProfile.fullName?.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div>
                                  <Button type="button" onClick={() => fileInputRef.current?.click()}>Cambiar Foto</Button>
                                  <Input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    className="hidden" 
                                    accept="image/png, image/jpeg, image/gif"
                                    onChange={handleAvatarChange}
                                  />
                                  <p className="text-xs text-muted-foreground mt-2">JPG, GIF o PNG. Tamaño máximo de 4MB.</p>
                                </div>
                              </div>
                            </div>
                            <FormField
                            control={profileForm.control}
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
                            <FormItem>
                                <FormLabel>Correo Electrónico</FormLabel>
                                <FormControl>
                                    <Input type="email" readOnly disabled value={userProfile.email} />
                                </FormControl>
                                <FormDescription>
                                    No puedes cambiar tu correo electrónico.
                                </FormDescription>
                            </FormItem>
                            <Button type="submit" disabled={profileForm.formState.isSubmitting}>Guardar Cambios</Button>
                          </form>
                          </Form>
                      </CardContent>
                  </Card>
              </TabsContent>
              
              <TabsContent value="security">
                    <Card>
                      <CardHeader>
                          <CardTitle>Cambiar Contraseña</CardTitle>
                          <CardDescription>
                              Asegúrate de usar una contraseña segura.
                          </CardDescription>
                      </CardHeader>
                      <CardContent>
                          <Form {...passwordForm}>
                          <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-6">
                              <FormField
                              control={passwordForm.control}
                              name="currentPassword"
                              render={({ field }) => (
                                  <FormItem>
                                  <FormLabel>Contraseña Actual</FormLabel>
                                  <FormControl>
                                      <Input type="password" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                  </FormItem>
                              )}
                              />
                              <FormField
                              control={passwordForm.control}
                              name="newPassword"
                              render={({ field }) => (
                                  <FormItem>
                                  <FormLabel>Nueva Contraseña</FormLabel>
                                  <FormControl>
                                      <Input type="password" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                  </FormItem>
                              )}
                              />
                              <FormField
                              control={passwordForm.control}
                              name="confirmPassword"
                              render={({ field }) => (
                                  <FormItem>
                                  <FormLabel>Confirmar Nueva Contraseña</FormLabel>
                                  <FormControl>
                                      <Input type="password" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                  </FormItem>
                              )}
                              />
                              <Button type="submit" disabled={passwordForm.formState.isSubmitting}>Cambiar Contraseña</Button>
                          </form>
                          </Form>
                      </CardContent>
                  </Card>
              </TabsContent>
          </Tabs>
      </div>
    </DashboardLayout>
  );
}


export default function SharedSettingsPage() {
  return (
    <AuthGuard allowedRoles={['admin', 'teacher', 'student']}>
      {(userProfile) => <SettingsContent userProfile={userProfile} />}
    </AuthGuard>
  );
}
