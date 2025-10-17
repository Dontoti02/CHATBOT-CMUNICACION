'use client';

import React, { useEffect, useState, useRef } from 'react';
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormDescription,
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
import { getFirestore, collection, addDoc, serverTimestamp, onSnapshot, query, orderBy, doc, Timestamp, getDocs } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, BookText, MessageSquare, FileText, ClipboardCheck, PenSquare, Paperclip, Link as LinkIcon, Upload, CalendarIcon, Users, GraduationCap } from 'lucide-react';
import { uploadFile } from '@/lib/supabase';
import { UserProfile } from '@/types/user-profile';
import { Skeleton } from '@/components/ui/skeleton';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Link from 'next/link';
import { GradesManager } from '@/components/grades/grades-manager';

// Zod Schemas
const resourceSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.'),
  type: z.enum(['forum', 'exam', 'activity', 'task']),
  startDate: z.date({ required_error: 'La fecha de inicio es requerida.' }),
  endDate: z.date({ required_error: 'La fecha de fin es requerida.' }),
});
type ResourceFormValues = z.infer<typeof resourceSchema>;

const linkAttachmentSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  url: z.string().url('Debe ser una URL válida.'),
});
type LinkAttachmentFormValues = z.infer<typeof linkAttachmentSchema>;

const fileAttachmentSchema = z.object({
    name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
    type: z.enum(['pdf', 'word', 'powerpoint']),
});
type FileAttachmentFormValues = z.infer<typeof fileAttachmentSchema>;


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
    sessionId: string; // To link back to the session
    startDate: Timestamp;
    endDate: Timestamp;
    submissionCount?: number;
};

type Session = {
  id: string;
  title: string;
  description: string;
  content: string;
};

type Unit = {
  id: string;
  title: string;
  description: string;
  sessions: Session[];
};

type Section = {
  id: string;
  grade: string;
  sectionName: string;
}

const resourceTypes = [
  { value: 'forum', label: 'Foro', icon: MessageSquare },
  { value: 'exam', label: 'Examen', icon: FileText },
  { value: 'activity', label: 'Actividad', icon: ClipboardCheck },
  { value: 'task', label: 'Tarea', icon: PenSquare },
];

const fileTypes = [
    { value: 'pdf', label: 'PDF' },
    { value: 'word', label: 'Documento de Word' },
    { value: 'powerpoint', label: 'Presentación de PowerPoint' },
];

const ResourceIcon = ({ type }: { type: Resource['type'] }) => {
  const Icon = resourceTypes.find(rt => rt.value === type)?.icon;
  return Icon ? <Icon className="h-5 w-5 text-primary" /> : <BookText className="h-5 w-5 text-primary" />;
};


function TeacherContentPage({ userProfile, sectionId }: { userProfile: UserProfile, sectionId: string }) {
  const { app } = useFirebase();
  const db = app ? getFirestore(app) : null;
  const { toast } = useToast();
  
  const [section, setSection] = useState<Section | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isResourceDialogOpen, setIsResourceDialogOpen] = useState(false);
  const [isLinkAttachmentDialogOpen, setIsLinkAttachmentDialogOpen] = useState(false);
  const [isFileAttachmentDialogOpen, setIsFileAttachmentDialogOpen] = useState(false);

  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const breadcrumb = [
    { title: 'Docente', href: '/teacher' },
    { title: 'Mis Secciones', href: '/teacher/sections' },
    { title: section ? `${section.grade} - ${section.sectionName}` : 'Sección', href: `/teacher/sections/${sectionId}` },
  ];

  const resourceForm = useForm<ResourceFormValues>({
    resolver: zodResolver(resourceSchema),
    defaultValues: { title: '', description: '', type: 'forum' }
  });

  const linkAttachmentForm = useForm<LinkAttachmentFormValues>({
      resolver: zodResolver(linkAttachmentSchema),
      defaultValues: { name: '', url: '' }
  });

  const fileAttachmentForm = useForm<FileAttachmentFormValues>({
      resolver: zodResolver(fileAttachmentSchema),
      defaultValues: { name: '', type: 'pdf' }
  });

  // Fetch Section Details
  useEffect(() => {
    if (!db) return;
    const sectionRef = doc(db, 'sections', sectionId);
    const unsubscribe = onSnapshot(sectionRef, (docSnap) => {
        if (docSnap.exists()) {
            setSection({ id: docSnap.id, ...docSnap.data() } as Section);
        } else {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo encontrar la sección.'});
        }
    });
    return () => unsubscribe();
  }, [db, sectionId, toast]);

  // Fetch Units, Sessions, and Section-specific Resources
  useEffect(() => {
    if (!db) return;
    setLoading(true);

    const unitsQuery = query(collection(db, 'units'), orderBy('createdAt', 'asc'));
  
    const unsubscribeUnits = onSnapshot(unitsQuery, (unitsSnapshot) => {
      const unitsPromises = unitsSnapshot.docs.map(unitDoc => {
        return new Promise<Unit>(async resolveUnit => {
          const unitData = { id: unitDoc.id, ...unitDoc.data(), sessions: [] } as Unit;
          
          const sessionsQuery = query(collection(db, 'units', unitDoc.id, 'sessions'), orderBy('createdAt', 'asc'));
          const sessionsSnapshot = await getDocs(sessionsQuery);
          unitData.sessions = sessionsSnapshot.docs.map(sessionDoc => ({ id: sessionDoc.id, ...sessionDoc.data() } as Session));
          
          resolveUnit(unitData);
        });
      });
  
      Promise.all(unitsPromises).then(setUnits);
  
    }, (error) => {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar las unidades.' });
    });

    const resourcesQuery = query(collection(db, 'sections', sectionId, 'resources'), orderBy('createdAt', 'asc'));
    const unsubscribeResources = onSnapshot(resourcesQuery, (resourcesSnapshot) => {
        const resourcesPromises = resourcesSnapshot.docs.map(resourceDoc => {
            return new Promise<Resource>(async resolveResource => {
                const resourceData = { id: resourceDoc.id, ...resourceDoc.data(), attachments: [] } as Resource;
                const attachmentsQuery = query(collection(db, 'sections', sectionId, 'resources', resourceDoc.id, 'attachments'), orderBy('createdAt', 'asc'));
                const attachmentsSnapshot = await getDocs(attachmentsQuery);
                resourceData.attachments = attachmentsSnapshot.docs.map(attachmentDoc => ({ id: attachmentDoc.id, ...attachmentDoc.data()} as Attachment));
                
                const submissionsQuery = query(collection(db, 'sections', sectionId, 'resources', resourceDoc.id, 'submissions'));
                const submissionsSnapshot = await getDocs(submissionsQuery);
                resourceData.submissionCount = submissionsSnapshot.size;

                resolveResource(resourceData);
            });
        });
        Promise.all(resourcesPromises).then(setResources);
    });

    setLoading(false);
  
    return () => {
        unsubscribeUnits();
        unsubscribeResources();
    };
  }, [db, sectionId, toast]);
  

  const onResourceSubmit = async (data: ResourceFormValues) => {
    if (!db || !selectedSessionId) return;
    try {
      const resourceCollectionRef = collection(db, 'sections', sectionId, 'resources');
      await addDoc(resourceCollectionRef, { 
          ...data,
          startDate: Timestamp.fromDate(data.startDate),
          endDate: Timestamp.fromDate(data.endDate),
          sessionId: selectedSessionId, 
          createdAt: serverTimestamp() 
      });
      toast({ title: 'Recurso Creado', description: `El recurso "${data.title}" ha sido añadido a esta sección.` });
      resourceForm.reset();
      setIsResourceDialogOpen(false);
      setSelectedSessionId(null);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error al crear el recurso', description: error.message });
    }
  };

  const onLinkAttachmentSubmit = async (data: LinkAttachmentFormValues) => {
      if (!db || !selectedResourceId) return;
      try {
          const attachmentsRef = collection(db, 'sections', sectionId, 'resources', selectedResourceId, 'attachments');
          await addDoc(attachmentsRef, { ...data, type: 'link', createdAt: serverTimestamp() });
          toast({ title: 'Enlace Añadido' });
          linkAttachmentForm.reset();
          setIsLinkAttachmentDialogOpen(false);
          setSelectedResourceId(null);
      } catch (error: any) {
          toast({ variant: 'destructive', title: 'Error al añadir enlace', description: error.message });
      }
  };

  const onFileAttachmentSubmit = async (data: FileAttachmentFormValues) => {
      if (!db || !selectedResourceId || !selectedFile) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se ha seleccionado ningún archivo.' });
        return;
      };

      try {
        toast({ title: 'Subiendo archivo...', description: 'Esto puede tardar un momento.' });
        const folder = `sections/${sectionId}/${selectedResourceId}`;
        const result = await uploadFile(selectedFile, folder);

        if (result.error) {
          throw new Error(result.error);
        }

        const attachmentsRef = collection(db, 'sections', sectionId, 'resources', selectedResourceId, 'attachments');
        await addDoc(attachmentsRef, { name: data.name, type: data.type, url: result.url, createdAt: serverTimestamp() });
        toast({ title: 'Archivo Adjuntado' });
        
        fileAttachmentForm.reset();
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        setIsFileAttachmentDialogOpen(false);
        setSelectedResourceId(null);

      } catch (error: any) {
          toast({ variant: 'destructive', title: 'Error al subir archivo', description: error.message });
      }
  };
  
  const openResourceDialog = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    resourceForm.reset({ title: '', description: '', type: 'forum' });
    setIsResourceDialogOpen(true);
  };

  const openLinkAttachmentDialog = (resourceId: string) => {
    setSelectedResourceId(resourceId);
    linkAttachmentForm.reset({ name: '', url: '' });
    setIsLinkAttachmentDialogOpen(true);
  };

  const openFileAttachmentDialog = (resourceId: string) => {
    setSelectedResourceId(resourceId);
    fileAttachmentForm.reset({ name: '', type: 'pdf' });
    setIsFileAttachmentDialogOpen(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  if (loading || !section) {
      return (
          <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
              <div className="space-y-4">
                <Skeleton className="h-8 w-1/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="space-y-4 pt-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                </div>
              </div>
          </DashboardLayout>
      )
  }

  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Gestión de {section.grade} - {section.sectionName}</h2>
            <p className="text-muted-foreground">
                Administra el contenido y las calificaciones de tus estudiantes.
            </p>
        </div>
        
        <Tabs defaultValue="content" className="space-y-6 pt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="content" className="flex items-center gap-2">
              <BookText className="w-4 h-4" />
              Contenido y Recursos
            </TabsTrigger>
            <TabsTrigger value="grades" className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4" />
              Calificaciones
            </TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="space-y-6">
            {units.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
                {units.map((unit) => (
                <AccordionItem value={unit.id} key={unit.id}>
                    <AccordionTrigger className="text-lg font-semibold hover:no-underline">{unit.title}</AccordionTrigger>
                    <AccordionContent className="space-y-4">
                        <p className="text-muted-foreground">{unit.description}</p>
                            {unit.sessions.length > 0 ? (
                                <div className="space-y-4">
                                    {unit.sessions.map((session) => (
                                        <Card key={session.id} className="bg-muted/50">
                                            <CardHeader>
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="font-semibold">{session.title}</p>
                                                        <p className="text-sm text-muted-foreground">{session.description}</p>
                                                    </div>
                                                    <Button variant="outline" size="sm" onClick={() => openResourceDialog(session.id)}>
                                                        <PlusCircle className="mr-2 h-4 w-4" />
                                                        Añadir Recurso
                                                    </Button>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                <h4 className="text-sm font-semibold mb-2">Recursos de la sección:</h4>
                                                {resources.filter(r => r.sessionId === session.id).length > 0 ? (
                                                    <div className="space-y-2">
                                                        {resources.filter(r => r.sessionId === session.id).map(resource => (
                                                            <div key={resource.id} className="flex items-center gap-4 rounded-md border bg-background p-3">
                                                                <ResourceIcon type={resource.type} />
                                                                <div className="flex-1">
                                                                    <p className="font-semibold">{resource.title}</p>
                                                                    <p className="text-sm text-muted-foreground">{resource.description}</p>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <Button asChild variant="secondary" size="sm">
                                                                        <Link href={`/teacher/submissions/${resource.id}?sectionId=${sectionId}`}>
                                                                            <Users className="mr-2 h-4 w-4" />
                                                                            Entregas ({resource.submissionCount || 0})
                                                                        </Link>
                                                                    </Button>
                                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openFileAttachmentDialog(resource.id)}>
                                                                        <Paperclip className="h-4 w-4"/>
                                                                    </Button>
                                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openLinkAttachmentDialog(resource.id)}>
                                                                        <LinkIcon className="h-4 w-4"/>
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-sm text-center text-muted-foreground py-2">No has añadido recursos a esta sesión.</p>
                                                )}
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                    <p className="text-sm text-center text-muted-foreground py-4">No hay sesiones en esta unidad todavía.</p>
                            )}
                    </AccordionContent>
                </AccordionItem>
                ))}
            </Accordion>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                    <p className="text-sm text-muted-foreground">El administrador aún no ha creado unidades de contenido.</p>
                </div>
            )}
        </TabsContent>

        <TabsContent value="grades" className="space-y-6">
            <GradesManager sectionId={sectionId} userProfile={userProfile} />
        </TabsContent>
    </Tabs>
    </DashboardLayout>
  );
}


export default function TeacherSectionPage({ params }: { params: Promise<{ sectionId: string }> }) {
    const { sectionId } = React.use(params);
    return (
        <AuthGuard allowedRoles={['teacher']}>
            {(userProfile) => <TeacherContentPage userProfile={userProfile} sectionId={sectionId} />}
        </AuthGuard>
    )
}
