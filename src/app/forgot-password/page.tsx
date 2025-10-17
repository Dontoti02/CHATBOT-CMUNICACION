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
import { getAuth, sendPasswordResetEmail } from "firebase/auth";
import { getFirestore, doc, onSnapshot } from "firebase/firestore";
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
import { ArrowLeft, Mail, CheckCircle } from "lucide-react";

const forgotPasswordSchema = z.object({
  email: z.string().email("Correo electrónico inválido."),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const { app } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();
  const [platformName, setPlatformName] = useState('ComunicaPerú');
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [sentEmail, setSentEmail] = useState('');

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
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

  const onSubmit: SubmitHandler<ForgotPasswordFormValues> = async (data) => {
    if (!app) return;
    const auth = getAuth(app);

    try {
      // Configurar el idioma para los emails
      auth.languageCode = 'es';
      
      await sendPasswordResetEmail(auth, data.email, {
        url: `${window.location.origin}/login`,
        handleCodeInApp: false,
      });

      setSentEmail(data.email);
      setIsEmailSent(true);
      
      toast({
        title: "¡Correo enviado!",
        description: "Revisa tu bandeja de entrada para restablecer tu contraseña.",
      });

    } catch (error: any) {
      console.error("Error enviando correo de recuperación:", error);
      
      let errorMessage = "No se pudo enviar el correo de recuperación.";
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = "No existe una cuenta con este correo electrónico.";
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = "El correo electrónico no es válido.";
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = "Demasiados intentos. Intenta de nuevo más tarde.";
      }
      
      toast({
        variant: "destructive",
        title: "Error al enviar correo",
        description: errorMessage,
      });
    }
  };

  const handleBackToLogin = () => {
    router.push('/login');
  };

  const handleResendEmail = () => {
    if (sentEmail) {
      form.setValue('email', sentEmail);
      setIsEmailSent(false);
      onSubmit({ email: sentEmail });
    }
  };

  if (isEmailSent) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 flex items-center justify-center p-4 bg-muted/40">
          <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-2xl font-headline text-green-700">
                ¡Correo Enviado!
              </CardTitle>
              <CardDescription className="text-center">
                Hemos enviado las instrucciones para restablecer tu contraseña a:
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="bg-muted/50 rounded-lg p-4 mb-6">
                <Mail className="w-5 h-5 text-primary mx-auto mb-2" />
                <p className="font-medium text-sm">{sentEmail}</p>
              </div>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>• Revisa tu bandeja de entrada</p>
                <p>• También verifica la carpeta de spam</p>
                <p>• El enlace expira en 1 hora</p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button 
                onClick={handleResendEmail}
                variant="outline" 
                className="w-full"
              >
                Reenviar correo
              </Button>
              <Button 
                onClick={handleBackToLogin}
                className="w-full"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver al inicio de sesión
              </Button>
            </CardFooter>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 flex items-center justify-center p-4 bg-muted/40">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-headline">Recuperar Contraseña</CardTitle>
            <CardDescription>
              Ingresa tu correo electrónico y te enviaremos las instrucciones para restablecer tu contraseña.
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
                        <Input 
                          type="email" 
                          placeholder="tu@email.com" 
                          {...field} 
                          className="text-center"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="text-xs text-muted-foreground text-center bg-muted/50 p-3 rounded-lg">
                  <Mail className="w-4 h-4 mx-auto mb-1" />
                  Recibirás un correo con un enlace para crear una nueva contraseña
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? (
                    <>
                      <Mail className="w-4 h-4 mr-2 animate-pulse" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 mr-2" />
                      Enviar correo de recuperación
                    </>
                  )}
                </Button>
                
                <Button 
                  type="button"
                  variant="outline" 
                  className="w-full"
                  onClick={handleBackToLogin}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Volver al inicio de sesión
                </Button>
                
                <div className="text-center text-sm mt-2">
                  <span className="text-muted-foreground">¿No tienes cuenta? </span>
                  <Link href="/register" className="font-medium text-primary hover:underline">
                    Regístrate aquí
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
