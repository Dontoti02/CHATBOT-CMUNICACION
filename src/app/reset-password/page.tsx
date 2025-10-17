'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
import { getAuth, confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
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
import { ArrowLeft, Lock, CheckCircle, AlertCircle } from "lucide-react";
import Link from "next/link";

const resetPasswordSchema = z.object({
  password: z.string()
    .min(6, "La contraseña debe tener al menos 6 caracteres.")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "La contraseña debe contener al menos una mayúscula, una minúscula y un número."),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden.",
  path: ["confirmPassword"],
});

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

// Loading component for Suspense fallback
function LoadingComponent() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 flex items-center justify-center p-4 bg-muted/40">
        <Card className="w-full max-w-md shadow-lg">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando...</p>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}

// Component that uses useSearchParams
function ResetPasswordContent() {
  const { app } = useFirebase();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [isValidCode, setIsValidCode] = useState<boolean | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const [isPasswordReset, setIsPasswordReset] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const oobCode = searchParams.get('oobCode');
  const mode = searchParams.get('mode');

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    }
  });

  useEffect(() => {
    const verifyCode = async () => {
      if (!app || !oobCode || mode !== 'resetPassword') {
        setIsValidCode(false);
        setIsLoading(false);
        return;
      }

      const auth = getAuth(app);
      
      try {
        const email = await verifyPasswordResetCode(auth, oobCode);
        setUserEmail(email);
        setIsValidCode(true);
      } catch (error: any) {
        console.error("Error verificando código:", error);
        setIsValidCode(false);
        
        let errorMessage = "El enlace de recuperación no es válido.";
        if (error.code === 'auth/expired-action-code') {
          errorMessage = "El enlace de recuperación ha expirado.";
        } else if (error.code === 'auth/invalid-action-code') {
          errorMessage = "El enlace de recuperación no es válido o ya fue usado.";
        }
        
        toast({
          variant: "destructive",
          title: "Enlace inválido",
          description: errorMessage,
        });
      } finally {
        setIsLoading(false);
      }
    };

    verifyCode();
  }, [app, oobCode, mode, toast]);

  const onSubmit: SubmitHandler<ResetPasswordFormValues> = async (data) => {
    if (!app || !oobCode) return;
    
    const auth = getAuth(app);

    try {
      await confirmPasswordReset(auth, oobCode, data.password);
      
      setIsPasswordReset(true);
      
      toast({
        title: "¡Contraseña actualizada!",
        description: "Tu contraseña ha sido cambiada exitosamente.",
      });

    } catch (error: any) {
      console.error("Error restableciendo contraseña:", error);
      
      let errorMessage = "No se pudo restablecer la contraseña.";
      if (error.code === 'auth/expired-action-code') {
        errorMessage = "El enlace ha expirado. Solicita uno nuevo.";
      } else if (error.code === 'auth/invalid-action-code') {
        errorMessage = "El enlace no es válido o ya fue usado.";
      } else if (error.code === 'auth/weak-password') {
        errorMessage = "La contraseña es muy débil.";
      }
      
      toast({
        variant: "destructive",
        title: "Error al restablecer",
        description: errorMessage,
      });
    }
  };

  const handleGoToLogin = () => {
    router.push('/login');
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 flex items-center justify-center p-4 bg-muted/40">
          <Card className="w-full max-w-md shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Verificando enlace...</p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (!isValidCode) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 flex items-center justify-center p-4 bg-muted/40">
          <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <CardTitle className="text-2xl font-headline text-red-700">
                Enlace Inválido
              </CardTitle>
              <CardDescription>
                El enlace de recuperación no es válido, ha expirado o ya fue usado.
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex flex-col gap-3">
              <Link href="/forgot-password" className="w-full">
                <Button className="w-full">
                  Solicitar nuevo enlace
                </Button>
              </Link>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={handleGoToLogin}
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

  if (isPasswordReset) {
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
                ¡Contraseña Actualizada!
              </CardTitle>
              <CardDescription>
                Tu contraseña ha sido cambiada exitosamente. Ahora puedes iniciar sesión con tu nueva contraseña.
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <Button 
                className="w-full"
                onClick={handleGoToLogin}
              >
                Ir al inicio de sesión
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
            <CardTitle className="text-3xl font-headline">Nueva Contraseña</CardTitle>
            <CardDescription>
              Ingresa tu nueva contraseña para la cuenta: <strong>{userEmail}</strong>
            </CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="grid gap-4">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nueva Contraseña</FormLabel>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="Mínimo 6 caracteres"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirmar Contraseña</FormLabel>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="Repite tu contraseña"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
                  <Lock className="w-4 h-4 mx-auto mb-2" />
                  <div className="space-y-1">
                    <p>• Mínimo 6 caracteres</p>
                    <p>• Al menos una mayúscula</p>
                    <p>• Al menos una minúscula</p>
                    <p>• Al menos un número</p>
                  </div>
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
                      <Lock className="w-4 h-4 mr-2 animate-pulse" />
                      Actualizando...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-2" />
                      Actualizar contraseña
                    </>
                  )}
                </Button>
                
                <Button 
                  type="button"
                  variant="outline" 
                  className="w-full"
                  onClick={handleGoToLogin}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Cancelar
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
      </main>
      <Footer />
    </div>
  );
}

// Main component with Suspense boundary
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<LoadingComponent />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
