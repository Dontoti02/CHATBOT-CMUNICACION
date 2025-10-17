'use client';

import Link from "next/link";
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, getDoc, onSnapshot } from "firebase/firestore";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";

const loginSchema = z.object({
  email: z.string().email("Correo electrónico inválido."),
  password: z.string().min(1, "La contraseña es requerida."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { app } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();
  const [platformName, setPlatformName] = useState('ComunicaPerú');

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    }
  });

  useEffect(() => {
    if (!app) return;
    const db = getFirestore(app);
    const settingsRef = doc(db, 'settings', 'general');
    const unsubscribe = onSnapshot(settingsRef, (doc) => {
      if (doc.exists()) {
        setPlatformName(doc.data().platformName || 'ComunicaPerú');
      }
    });
    return () => unsubscribe();
  }, [app]);

  const onSubmit: SubmitHandler<LoginFormValues> = async (data) => {
    if (!app) return;
    const auth = getAuth(app);
    const db = getFirestore(app);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      const userDocRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const userData = userDoc.data();
        const role = userData.role;
        
        toast({
          title: "¡Inicio de sesión exitoso!",
          description: "Bienvenido de nuevo.",
        });

        // Redirect based on role
        if (role === 'admin') {
          router.push('/admin');
        } else if (role === 'teacher') {
          router.push('/teacher');
        } else if (role === 'student') {
          router.push('/student');
        } else {
          router.push('/'); // Fallback to home
        }
      } else {
         throw new Error("No se encontró el perfil de usuario.");
      }

    } catch (error: any) {
      console.error("Error en el inicio de sesión:", error);
      
      let errorMessage = "Correo o contraseña incorrectos.";
      let errorTitle = "Error en el inicio de sesión";
      
      // Manejo específico de errores de Firebase Auth
      if (error.code) {
        switch (error.code) {
          case 'auth/invalid-credential':
            errorMessage = "Las credenciales proporcionadas son incorrectas. Verifica tu correo y contraseña.";
            break;
          case 'auth/user-not-found':
            errorMessage = "No existe una cuenta con este correo electrónico.";
            break;
          case 'auth/wrong-password':
            errorMessage = "La contraseña es incorrecta.";
            break;
          case 'auth/invalid-email':
            errorMessage = "El formato del correo electrónico no es válido.";
            break;
          case 'auth/user-disabled':
            errorMessage = "Esta cuenta ha sido deshabilitada. Contacta al administrador.";
            break;
          case 'auth/too-many-requests':
            errorMessage = "Demasiados intentos fallidos. Intenta de nuevo más tarde o restablece tu contraseña.";
            break;
          case 'auth/network-request-failed':
            errorMessage = "Error de conexión. Verifica tu conexión a internet.";
            break;
          case 'auth/configuration-not-found':
            errorTitle = "Error de configuración";
            errorMessage = "Hay un problema con la configuración de Firebase. Contacta al soporte técnico.";
            break;
          default:
            errorMessage = `Error: ${error.message}`;
        }
      }
      
      toast({
        variant: "destructive",
        title: errorTitle,
        description: errorMessage,
      });
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 flex items-center justify-center p-4 bg-muted/40">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-headline">Iniciar Sesión</CardTitle>
            <CardDescription>
              Accede a tu panel de control de {platformName}.
            </CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="grid gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Correo Electrónico</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="tu@email.com" {...field} />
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
                      <div className="flex items-center justify-between">
                        <FormLabel>Contraseña</FormLabel>
                        <Link 
                          href="/forgot-password" 
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          ¿Olvidaste tu contraseña?
                        </Link>
                      </div>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Ingresando..." : "Ingresar"}
                </Button>
                
                <div className="text-center text-sm mt-2">
                  <Link href="/register" className="font-medium text-primary hover:underline">
                    Si eres un estudiante, regístrate para ingresar
                  </Link>
                </div>
              </CardFooter>
            </form>
          </Form>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
