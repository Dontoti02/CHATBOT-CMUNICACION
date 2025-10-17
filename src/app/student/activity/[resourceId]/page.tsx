'use client';

import React, { useEffect, useState, useRef } from 'react';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useFirebase } from '@/firebase';
import { getFirestore, doc, onSnapshot, getDocs, collection, addDoc, serverTimestamp, Timestamp, query, orderBy, setDoc } from 'firebase/firestore';
import { UserProfile } from '@/types/user-profile';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Paperclip, Link as LinkIcon, Download, Send, Upload } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { uploadFile } from '@/lib/supabase';
import { Badge } from '@/components/ui/badge';

// Types
type Attachment = {
    id: string;
    name: string;
    type: 'link' | 'pdf' | 'word' | 'powerpoint';
    url: string;
};

type Resource = {
    id: string;
    title: string;
    description: string;
    type: 'forum' | 'exam' | 'activity' | 'task';
    attachments: Attachment[];
    sessionId: string;
    startDate: Timestamp;
    endDate: Timestamp;
};

type Submission = {
    studentId: string;
    comment: string;
    attachmentUrl?: string;
    attachmentName?: string;
    submittedAt: Timestamp;
};

const submissionSchema = z.object({
  comment: z.string().optional(),
  attachmentUrl: z.string().optional().refine((val) => {
    if (!val) return true; // Allow empty string
    try {
      new URL(val);
      return true;
    } catch {
      return false;
    }
  }, "Debe ser una URL válida."),
});
type SubmissionFormValues = z.infer<typeof submissionSchema>;

function ActivityPageContent({ userProfile, resourceId }: { userProfile: UserProfile, resourceId: string }) {
  const { app } = useFirebase();
  const db = app ? getFirestore(app) : null;
  const { toast } = useToast();

  const [resource, setResource] = useState<Resource | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachmentType, setAttachmentType] = useState<'file' | 'link'>('file');

  const breadcrumb = [
    { title: 'Estudiante', href: '/student' },
    { title: 'Sesiones', href: '/student/sessions' },
    { title: resource ? resource.title : 'Actividad', href: `/student/activity/${resourceId}` },
  ];

  const form = useForm<SubmissionFormValues>({
    resolver: zodResolver(submissionSchema),
  });

  useEffect(() => {
    if (!db || !userProfile.sectionId) return;
    setLoading(true);

    const resourceRef = doc(db, 'sections', userProfile.sectionId, 'resources', resourceId);
    const unsubscribeResource = onSnapshot(resourceRef, async (docSnap) => {
      if (docSnap.exists()) {
        const resourceData = { id: docSnap.id, ...docSnap.data() } as Resource;
        
        const attachmentsQuery = query(collection(db, 'sections', userProfile.sectionId!, 'resources', resourceId, 'attachments'), orderBy('createdAt', 'asc'));
        const attachmentsSnapshot = await getDocs(attachmentsQuery);
        resourceData.attachments = attachmentsSnapshot.docs.map(attachmentDoc => ({ id: attachmentDoc.id, ...attachmentDoc.data()} as Attachment));

        setResource(resourceData);
      } else {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo encontrar la actividad.' });
      }
      setLoading(false);
    });

    const submissionRef = doc(db, 'sections', userProfile.sectionId, 'resources', resourceId, 'submissions', userProfile.uid);
    const unsubscribeSubmission = onSnapshot(submissionRef, (docSnap) => {
        if (docSnap.exists()) {
            setSubmission(docSnap.data() as Submission);
        }
    });

    return () => {
      unsubscribeResource();
      unsubscribeSubmission();
    };
  }, [db, userProfile.sectionId, userProfile.uid, resourceId, toast]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      form.setValue('attachmentUrl', '');
    }
  };

  const onSubmit = async (data: SubmissionFormValues) => {
    if (!db || !userProfile.sectionId || !resource) return;

    if (!selectedFile && (!data.attachmentUrl || data.attachmentUrl.trim() === '')) {
      toast({ variant: 'destructive', title: 'Entrega incompleta', description: 'Debes adjuntar un archivo o un enlace.' });
      return;
    }

    setIsSubmitting(true);
    let finalAttachmentUrl = data.attachmentUrl;
    let finalAttachmentName = data.attachmentUrl ? 'Enlace web' : '';

    try {
      if (selectedFile) {
        toast({ title: 'Subiendo tu entrega...', description: 'Esto puede tardar un momento.' });
        const folder = `submissions/${userProfile.sectionId}/${resourceId}/${userProfile.uid}`;
        const result = await uploadFile(selectedFile, folder);
        
        if (result.error) {
          throw new Error(result.error);
        }
        
        finalAttachmentUrl = result.url || '';
        finalAttachmentName = selectedFile.name;
      }
      
      const submissionRef = doc(db, 'sections', userProfile.sectionId, 'resources', resourceId, 'submissions', userProfile.uid);
      await setDoc(submissionRef, {
          studentId: userProfile.uid,
          comment: data.comment || '',
          attachmentUrl: finalAttachmentUrl,
          attachmentName: finalAttachmentName,
          submittedAt: serverTimestamp(),
      });

      toast({ title: '¡Entrega realizada!', description: 'Tu docente ha recibido tu trabajo.' });
      form.reset();
      setSelectedFile(null);
      if(fileInputRef.current) fileInputRef.current.value = '';

    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error al entregar', description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isActivityActive = resource && resource.startDate && resource.endDate && resource.startDate <= Timestamp.now() && resource.endDate >= Timestamp.now();
  const isActivityOver = resource && resource.endDate && resource.endDate < Timestamp.now();


  if (loading) {
    return (
      <DashboardLayout userProfile={userProfile} breadcrumb={[{ title: 'Cargando...', href: '#' }]}>
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Separator />
          <Card><CardContent className="p-6"><Skeleton className="h-40 w-full" /></CardContent></Card>
          <Card><CardContent className="p-6"><Skeleton className="h-40 w-full" /></CardContent></Card>
        </div>
      </DashboardLayout>
    );
  }

  if (!resource) {
    return (
        <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
            <div className="text-center">
                <p>No se encontró la actividad.</p>
            </div>
        </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
      <div className="max-w-4xl mx-auto">
        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">{resource.title}</h1>
          <p className="text-lg text-muted-foreground mt-1">{resource.description}</p>
           <div className="flex gap-2 mt-2">
            <Badge variant="secondary">{resource.type}</Badge>
            <Badge variant={isActivityActive ? "default" : isActivityOver ? "destructive" : "secondary"}>
                {isActivityOver ? `Finalizó el ${resource.endDate?.toDate().toLocaleDateString() || 'Fecha no disponible'}` : `Disponible hasta el ${resource.endDate?.toDate().toLocaleDateString() || 'Fecha no disponible'}`}
            </Badge>
          </div>
        </header>

        <Separator />

        {resource.attachments.length > 0 && (
            <Card className="my-6">
                <CardHeader>
                    <CardTitle>Materiales Adjuntos</CardTitle>
                    <CardDescription>Archivos o enlaces proporcionados por tu docente.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-3">
                        {resource.attachments.map(att => (
                            <li key={att.id} className="flex items-center justify-between rounded-md border p-3">
                                <div className="flex items-center gap-3">
                                    {att.type === 'link' ? <LinkIcon className="h-5 w-5 text-muted-foreground" /> : <Paperclip className="h-5 w-5 text-muted-foreground" />}
                                    <span className="font-medium">{att.name}</span>
                                </div>
                                <Button asChild variant="outline" size="sm">
                                    <a 
                                        href={att.url} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        download={att.type !== 'link' ? att.name : undefined}
                                    >
                                        <Download className="mr-2 h-4 w-4" />
                                        {att.type === 'link' ? 'Abrir Enlace' : 'Descargar'}
                                    </a>
                                </Button>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        )}
        
        {submission ? (
            <Card className="my-6 bg-green-50 border-green-200">
                 <CardHeader>
                    <CardTitle>Tu Entrega</CardTitle>
                    <CardDescription>Entregaste esta actividad el {submission.submittedAt?.toDate().toLocaleString('es-ES') || 'Fecha no disponible'}.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {submission.comment && (
                        <div>
                            <h4 className="font-semibold text-sm">Comentario:</h4>
                            <p className="text-sm text-muted-foreground p-3 bg-background rounded-md">{submission.comment}</p>
                        </div>
                    )}
                     <div>
                        <h4 className="font-semibold text-sm">Adjunto:</h4>
                         <div className="flex items-center justify-between rounded-md border p-3 bg-background">
                            <div className="flex items-center gap-3">
                                {submission.attachmentName?.includes('.') ? <Paperclip className="h-5 w-5 text-muted-foreground" /> : <LinkIcon className="h-5 w-5 text-muted-foreground" />}
                                <span className="font-medium">{submission.attachmentName || 'Enlace'}</span>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <a 
                                    href={submission.attachmentUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    download={submission.attachmentName?.includes('.') ? submission.attachmentName : undefined}
                                >
                                    <Download className="mr-2 h-4 w-4" />
                                    {submission.attachmentName?.includes('.') ? 'Descargar' : 'Ver Enlace'}
                                </a>
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        ) : isActivityOver ? (
            <Card className="my-6 border-destructive">
                <CardHeader>
                    <CardTitle className="text-destructive">Actividad Finalizada</CardTitle>
                    <CardDescription>El plazo para entregar esta actividad ha terminado.</CardDescription>
                </CardHeader>
            </Card>
        ) : (
             <Card className="my-6">
                <CardHeader>
                    <CardTitle>Realizar Entrega</CardTitle>
                    <CardDescription>Sube tu archivo o pega un enlace para completar la actividad.</CardDescription>
                </CardHeader>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-6">
                    <FormField
                        control={form.control}
                        name="comment"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Añadir un comentario (opcional)</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Escribe un comentario para tu docente..." {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <div className="space-y-2">
                        <FormLabel>Adjuntar trabajo</FormLabel>
                        <div className="flex gap-2">
                            <Button type="button" variant={attachmentType === 'file' ? 'default' : 'outline'} onClick={() => setAttachmentType('file')}>Subir Archivo</Button>
                            <Button type="button" variant={attachmentType === 'link' ? 'default' : 'outline'} onClick={() => setAttachmentType('link')}>Pegar Enlace</Button>
                        </div>

                        {attachmentType === 'file' ? (
                             <FormItem>
                                <FormControl>
                                    <div className="flex items-center gap-2">
                                        <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                                            <Upload className="mr-2 h-4 w-4" />
                                            Seleccionar Archivo
                                        </Button>
                                        <span className="text-sm text-muted-foreground truncate">{selectedFile ? selectedFile.name : 'Ningún archivo seleccionado'}</span>
                                        <Input 
                                            type="file"
                                            ref={fileInputRef}
                                            className="hidden"
                                            onChange={handleFileChange}
                                            accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.gif"
                                        />
                                    </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        ) : (
                            <FormField
                                control={form.control}
                                name="attachmentUrl"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <Input placeholder="https://ejemplo.com/trabajo" {...field} onChange={(e) => {field.onChange(e); setSelectedFile(null)}}/>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={isSubmitting || !isActivityActive}>
                        <Send className="mr-2 h-4 w-4" />
                        {isSubmitting ? 'Enviando...' : 'Enviar Entrega'}
                    </Button>
                </CardFooter>
                </form>
                </Form>
            </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function StudentActivityPage({ params }: { params: Promise<{ resourceId: string }> }) {
  const { resourceId } = React.use(params);
  return (
    <AuthGuard allowedRoles={['student']}>
      {(userProfile) => <ActivityPageContent userProfile={userProfile} resourceId={resourceId} />}
    </AuthGuard>
  );
}
