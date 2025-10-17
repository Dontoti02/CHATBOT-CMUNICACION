'use client';

import * as React from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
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
import { useFirebase } from "@/firebase";
import { getFirestore, doc, onSnapshot, setDoc } from "firebase/firestore";


const generalFormSchema = z.object({
  platformName: z.string().min(1, "El nombre de la plataforma es requerido."),
});
type GeneralFormValues = z.infer<typeof generalFormSchema>;

const securityFormSchema = z.object({
  loginAttempts: z.coerce.number().min(1, "Debe ser al menos 1.").max(10, "No debe ser mayor a 10."),
});
type SecurityFormValues = z.infer<typeof securityFormSchema>;


function SettingsContent({ userProfile }: { userProfile: UserProfile }) {
  const { toast } = useToast();
  const { app } = useFirebase();

  const breadcrumb = [
    { title: 'Admin', href: '/admin' },
    { title: 'Configuración', href: '/admin/settings' },
  ];

  const generalForm = useForm<GeneralFormValues>({
    resolver: zodResolver(generalFormSchema),
    defaultValues: {
      platformName: "",
    },
  });

  const securityForm = useForm<SecurityFormValues>({
    resolver: zodResolver(securityFormSchema),
    defaultValues: {
      loginAttempts: 5,
    },
  });

  React.useEffect(() => {
    if (!app) return;
    const db = getFirestore(app);
    const settingsRef = doc(db, 'settings', 'general');

    const unsubscribe = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        const settings = docSnap.data();
        generalForm.reset({ platformName: settings.platformName });
        if (settings.loginAttempts) {
          securityForm.reset({ loginAttempts: settings.loginAttempts });
        }
      }
    });

    return () => unsubscribe();
  }, [app, generalForm, securityForm]);

  const onGeneralSubmit = async (data: GeneralFormValues) => {
    if (!app) return;
    const db = getFirestore(app);
    const settingsRef = doc(db, 'settings', 'general');
    try {
      await setDoc(settingsRef, { platformName: data.platformName }, { merge: true });
      toast({
        title: "Ajustes Guardados",
        description: "El nombre de la plataforma ha sido actualizado.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error al guardar",
        description: error.message || "No se pudieron guardar los ajustes.",
      });
    }
  };

  const onSecuritySubmit = async (data: SecurityFormValues) => {
    if (!app) return;
    const db = getFirestore(app);
    const settingsRef = doc(db, 'settings', 'general');
    try {
      await setDoc(settingsRef, { loginAttempts: data.loginAttempts }, { merge: true });
      toast({
        title: "Ajustes de Seguridad Guardados",
        description: "El número de intentos de inicio de sesión ha sido actualizado.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error al guardar",
        description: error.message || "No se pudieron guardar los ajustes de seguridad.",
      });
    }
  };

  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
      <div className="space-y-6">
          <div>
              <h2 className="text-2xl font-bold tracking-tight">Configuración de Administrador</h2>
              <p className="text-muted-foreground">
                  Gestiona la configuración general y de seguridad de la plataforma.
              </p>
          </div>
          <Separator />

          <Tabs defaultValue="general" className="space-y-4">
              <TabsList>
                  <TabsTrigger value="general">General</TabsTrigger>
                  <TabsTrigger value="security">Seguridad</TabsTrigger>
              </TabsList>
              
              <TabsContent value="general">
                  <Card>
                      <CardHeader>
                          <CardTitle>Configuración General</CardTitle>
                          <CardDescription>
                              Ajustes generales para toda la plataforma.
                          </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Form {...generalForm}>
                          <form onSubmit={generalForm.handleSubmit(onGeneralSubmit)} className="space-y-6">
                            <FormField
                              control={generalForm.control}
                              name="platformName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Nombre de la Plataforma</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                   <FormDescription>
                                    Este es el nombre que se mostrará en toda la aplicación.
                                  </FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <Button type="submit" disabled={generalForm.formState.isSubmitting}>Guardar Cambios</Button>
                          </form>
                        </Form>
                      </CardContent>
                  </Card>
              </TabsContent>

              <TabsContent value="security">
                    <Card>
                      <CardHeader>
                          <CardTitle>Seguridad</CardTitle>
                          <CardDescription>
                              Gestiona las políticas de seguridad de la plataforma.
                          </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <Form {...securityForm}>
                           <form onSubmit={securityForm.handleSubmit(onSecuritySubmit)} className="space-y-6 rounded-lg border p-4">
                              <FormField
                                control={securityForm.control}
                                name="loginAttempts"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Intentos de Inicio de Sesión</FormLabel>
                                    <FormControl>
                                      <Input type="number" className="max-w-24" {...field} />
                                    </FormControl>
                                    <FormDescription>
                                      Define el número máximo de intentos fallidos antes de bloquear una cuenta.
                                    </FormDescription>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <Button type="submit" disabled={securityForm.formState.isSubmitting}>Guardar</Button>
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


export default function AdminSettingsPage() {
  return (
    <AuthGuard allowedRoles={['admin']}>
      {(userProfile) => <SettingsContent userProfile={userProfile} />}
    </AuthGuard>
  );
}
