'use client';

import { useEffect, useState, useRef } from 'react';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { getFirestore, collection, addDoc, serverTimestamp, onSnapshot, query, orderBy, doc, DocumentData, updateDoc, writeBatch, getDocs, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, BookText, MessageSquare, FileText, ClipboardCheck, PenSquare, Paperclip, Link as LinkIcon, Upload, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { uploadFile } from '@/services/cloudinary'; 

// Zod Schemas
const unitSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.'),
});
type UnitFormValues = z.infer<typeof unitSchema>;

const sessionSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.'),
  content: z.string().min(20, 'El contenido debe tener al menos 20 caracteres.'),
});
type SessionFormValues = z.infer<typeof sessionSchema>;

const resourceSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.'),
  type: z.enum(['forum', 'exam', 'activity', 'task']),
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
};

type Session = {
  id: string;
  title: string;
  description: string;
  content: string;
  resources: Resource[];
};

type Unit = {
  id: string;
  title: string;
  description: string;
  sessions: Session[];
};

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


export default function AdminContentPage() {
  const breadcrumb = [
    { title: 'Admin', href: '/admin' },
    { title: 'Contenido', href: '/admin/content' },
  ];
  const { app } = useFirebase();
  const db = app ? getFirestore(app) : null;
  const { toast } = useToast();
  const [units, setUnits] = useState<Unit[]>([]);
  
  const [isUnitDialogOpen, setIsUnitDialogOpen] = useState(false);
  const [isSessionDialogOpen, setIsSessionDialogOpen] = useState(false);
  const [isResourceDialogOpen, setIsResourceDialogOpen] = useState(false);
  const [isLinkAttachmentDialogOpen, setIsLinkAttachmentDialogOpen] = useState(false);
  const [isFileAttachmentDialogOpen, setIsFileAttachmentDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [editingSession, setEditingSession] = useState<{ unitId: string, session: Session } | null>(null);
  
  const [deletingItem, setDeletingItem] = useState<{ type: 'unit' | 'session', id: string, parentId?: string } | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState<{ unitId: string; sessionId: string } | null>(null);
  const [selectedResource, setSelectedResource] = useState<{ unitId: string; sessionId: string; resourceId: string} | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const unitForm = useForm<UnitFormValues>({
    resolver: zodResolver(unitSchema),
    defaultValues: { title: '', description: '' },
  });

  const sessionForm = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: { title: '', description: '', content: '' },
  });
  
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

  useEffect(() => {
    if (!db) return;
    const unitsQuery = query(collection(db, 'units'), orderBy('createdAt', 'asc'));
  
    const unsubscribeUnits = onSnapshot(unitsQuery, (unitsSnapshot) => {
      const unitPromises = unitsSnapshot.docs.map(unitDoc => {
        return new Promise<Unit>(resolveUnit => {
          const unitData = { id: unitDoc.id, ...unitDoc.data(), sessions: [] } as Unit;
  
          const sessionsQuery = query(collection(db, 'units', unitDoc.id, 'sessions'), orderBy('createdAt', 'asc'));
          onSnapshot(sessionsQuery, (sessionsSnapshot) => {
            const sessionPromises = sessionsSnapshot.docs.map(sessionDoc => {
              return new Promise<Session>(resolveSession => {
                const sessionData = { id: sessionDoc.id, ...sessionDoc.data(), resources: [] } as Session;
                
                const resourcesQuery = query(collection(db, 'units', unitDoc.id, 'sessions', sessionDoc.id, 'resources'), orderBy('createdAt', 'asc'));
                onSnapshot(resourcesQuery, (resourcesSnapshot) => {
                  const resourcePromises = resourcesSnapshot.docs.map(resourceDoc => {
                      return new Promise<Resource>(resolveResource => {
                          const resourceData = { id: resourceDoc.id, ...resourceDoc.data(), attachments: [] } as Resource;
                          
                          const attachmentsQuery = query(collection(db, 'units', unitDoc.id, 'sessions', sessionDoc.id, 'resources', resourceDoc.id, 'attachments'), orderBy('createdAt', 'asc'));
                          onSnapshot(attachmentsQuery, (attachmentsSnapshot) => {
                              resourceData.attachments = attachmentsSnapshot.docs.map(attachmentDoc => ({
                                  id: attachmentDoc.id,
                                  ...attachmentDoc.data()
                              } as Attachment));
                              resolveResource(resourceData);
                          });
                      });
                  });
                  Promise.all(resourcePromises).then(resources => {
                    sessionData.resources = resources;
                    resolveSession(sessionData);
                  });
                });
              });
            });
            Promise.all(sessionPromises).then(sessions => {
              unitData.sessions = sessions;
              resolveUnit(unitData);
            });
          });
        });
      });
  
      Promise.all(unitPromises).then(completedUnits => {
        setUnits(completedUnits);
      });
  
    }, (error) => {
      console.error("Error fetching units:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar las unidades.' });
    });
  
    return () => unsubscribeUnits();
  }, [db, toast]);

  const onUnitSubmit = async (data: UnitFormValues) => {
    if (!db) return;
    try {
      if (editingUnit) {
        const unitRef = doc(db, 'units', editingUnit.id);
        await updateDoc(unitRef, data);
        toast({ title: 'Unidad Actualizada', description: `La unidad "${data.title}" ha sido actualizada.` });
      } else {
        await addDoc(collection(db, 'units'), { ...data, createdAt: serverTimestamp() });
        toast({ title: 'Unidad Creada', description: `La unidad "${data.title}" ha sido creada.` });
      }
      unitForm.reset();
      setIsUnitDialogOpen(false);
      setEditingUnit(null);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error al guardar unidad', description: error.message });
    }
  };
  
  const onSessionSubmit = async (data: SessionFormValues) => {
    if (!db) return;
    try {
      if (editingSession) {
        const sessionRef = doc(db, 'units', editingSession.unitId, 'sessions', editingSession.session.id);
        await updateDoc(sessionRef, data);
        toast({ title: 'Sesión Actualizada', description: `La sesión "${data.title}" ha sido actualizada.` });
      } else if (selectedUnitId) {
        const sessionCollectionRef = collection(db, 'units', selectedUnitId, 'sessions');
        await addDoc(sessionCollectionRef, { ...data, createdAt: serverTimestamp() });
        toast({ title: 'Sesión Creada', description: `La sesión "${data.title}" ha sido añadida.` });
      }
      sessionForm.reset();
      setIsSessionDialogOpen(false);
      setSelectedUnitId(null);
      setEditingSession(null);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error al crear la sesión', description: error.message });
    }
  };
  
  const onResourceSubmit = async (data: ResourceFormValues) => {
    if (!db || !selectedSession) return;
    const { unitId, sessionId } = selectedSession;
    try {
      const resourceCollectionRef = collection(db, 'units', unitId, 'sessions', sessionId, 'resources');
      await addDoc(resourceCollectionRef, { ...data, createdAt: serverTimestamp() });
      toast({ title: 'Recurso Creado', description: `El recurso "${data.title}" ha sido añadido.` });
      resourceForm.reset();
      setIsResourceDialogOpen(false);
      setSelectedSession(null);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error al crear el recurso', description: error.message });
    }
  };

  const onLinkAttachmentSubmit = async (data: LinkAttachmentFormValues) => {
      if (!db || !selectedResource) return;
      const { unitId, sessionId, resourceId } = selectedResource;
      try {
          const attachmentsRef = collection(db, 'units', unitId, 'sessions', sessionId, 'resources', resourceId, 'attachments');
          await addDoc(attachmentsRef, { ...data, type: 'link', createdAt: serverTimestamp() });
          toast({ title: 'Enlace Añadido' });
          linkAttachmentForm.reset();
          setIsLinkAttachmentDialogOpen(false);
          setSelectedResource(null);
      } catch (error: any) {
          toast({ variant: 'destructive', title: 'Error al añadir enlace', description: error.message });
      }
  };

  const onFileAttachmentSubmit = async (data: FileAttachmentFormValues) => {
      if (!db || !selectedResource || !selectedFile) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se ha seleccionado ningún archivo.' });
        return;
      };
      const { unitId, sessionId, resourceId } = selectedResource;

      try {
        toast({ title: 'Subiendo archivo...', description: 'Esto puede tardar un momento.' });
        const folder = `content/${unitId}/${sessionId}/${resourceId}`;
        const fileUrl = await uploadFile(selectedFile, folder);

        const attachmentsRef = collection(db, 'units', unitId, 'sessions', sessionId, 'resources', resourceId, 'attachments');
        await addDoc(attachmentsRef, { name: data.name, type: data.type, url: fileUrl, createdAt: serverTimestamp() });
        toast({ title: 'Archivo Adjuntado' });
        
        fileAttachmentForm.reset();
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        setIsFileAttachmentDialogOpen(false);
        setSelectedResource(null);

      } catch (error: any) {
          toast({ variant: 'destructive', title: 'Error al subir archivo', description: error.message });
      }
  };

  const deleteCollection = async (path: string) => {
    if (!db) return;
    const collectionRef = collection(db, path);
    const snapshot = await getDocs(collectionRef);
    const batch = writeBatch(db);
    snapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
    });
    await batch.commit();
  };

  const handleDeleteItem = async () => {
    if (!db || !deletingItem) return;

    try {
        if (deletingItem.type === 'unit') {
            const unitPath = `units/${deletingItem.id}`;
            const sessionsSnapshot = await getDocs(collection(db, `${unitPath}/sessions`));
            for (const sessionDoc of sessionsSnapshot.docs) {
                const resourcesSnapshot = await getDocs(collection(db, `${unitPath}/sessions/${sessionDoc.id}/resources`));
                for (const resourceDoc of resourcesSnapshot.docs) {
                    await deleteCollection(`${unitPath}/sessions/${sessionDoc.id}/resources/${resourceDoc.id}/attachments`);
                }
                await deleteCollection(`${unitPath}/sessions/${sessionDoc.id}/resources`);
            }
            await deleteCollection(`${unitPath}/sessions`);
            await deleteDoc(doc(db, unitPath));
            toast({ title: 'Unidad Eliminada', description: 'La unidad y todo su contenido han sido eliminados.' });

        } else if (deletingItem.type === 'session' && deletingItem.parentId) {
            const sessionPath = `units/${deletingItem.parentId}/sessions/${deletingItem.id}`;
            const resourcesSnapshot = await getDocs(collection(db, `${sessionPath}/resources`));
            for (const resourceDoc of resourcesSnapshot.docs) {
                await deleteCollection(`${sessionPath}/resources/${resourceDoc.id}/attachments`);
            }
            await deleteCollection(`${sessionPath}/resources`);
            await deleteDoc(doc(db, sessionPath));
            toast({ title: 'Sesión Eliminada', description: 'La sesión y todo su contenido han sido eliminados.' });
        }
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error al eliminar', description: error.message });
    } finally {
        setIsDeleteDialogOpen(false);
        setDeletingItem(null);
    }
  };


  const openUnitDialog = (unit: Unit | null = null) => {
    setEditingUnit(unit);
    unitForm.reset(unit ? { title: unit.title, description: unit.description } : { title: '', description: '' });
    setIsUnitDialogOpen(true);
  };
  
  const openSessionDialog = (unitId: string, session: Session | null = null) => {
    setSelectedUnitId(unitId);
    setEditingSession(session ? { unitId, session } : null);
    sessionForm.reset(session ? { title: session.title, description: session.description, content: session.content } : { title: '', description: '', content: '' });
    setIsSessionDialogOpen(true);
  };
  
  const openResourceDialog = (unitId: string, sessionId: string) => {
    setSelectedSession({ unitId, sessionId });
    resourceForm.reset({ title: '', description: '', type: 'forum' });
    setIsResourceDialogOpen(true);
  };

  const openLinkAttachmentDialog = (unitId: string, sessionId: string, resourceId: string) => {
    setSelectedResource({ unitId, sessionId, resourceId });
    linkAttachmentForm.reset({ name: '', url: '' });
    setIsLinkAttachmentDialogOpen(true);
  };

  const openFileAttachmentDialog = (unitId: string, sessionId: string, resourceId: string) => {
    setSelectedResource({ unitId, sessionId, resourceId });
    fileAttachmentForm.reset({ name: '', type: 'pdf' });
    setIsFileAttachmentDialogOpen(true);
  };

  const openDeleteDialog = (type: 'unit' | 'session', id: string, parentId?: string) => {
    setDeletingItem({ type, id, parentId });
    setIsDeleteDialogOpen(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };


  return (
    <AuthGuard allowedRoles={['admin']}>
      {(userProfile) => (
        <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
          <div className="grid gap-6 md:grid-cols-3">
            {/* Create Unit Area */}
            <div className="md:col-span-1">
                <Button onClick={() => openUnitDialog()} className="w-full">
                    <PlusCircle className="mr-2 h-4 w-4" /> Crear Nueva Unidad
                </Button>
            </div>
            
            {/* Units and Sessions Display */}
            <div className="md:col-span-3 space-y-6">
                 <h3 className="text-xl font-bold tracking-tight">Unidades y Sesiones Creadas</h3>
                {units.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                    {units.map((unit) => (
                    <AccordionItem value={unit.id} key={unit.id}>
                        <div className="flex items-center w-full">
                            <AccordionTrigger className="flex-1 text-lg font-semibold hover:no-underline">
                                <span>{unit.title}</span>
                            </AccordionTrigger>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => openUnitDialog(unit)}>
                                        <Edit className="mr-2 h-4 w-4"/> Editar
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => openDeleteDialog('unit', unit.id)} className="text-destructive">
                                        <Trash2 className="mr-2 h-4 w-4"/> Eliminar
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                        <AccordionContent className="space-y-4">
                            <p className="text-muted-foreground">{unit.description}</p>
                             <Card>
                                <CardHeader className="flex flex-row items-center justify-between pb-4">
                                     <div>
                                        <CardTitle className="text-md">Sesiones</CardTitle>
                                        <CardDescription>Sesiones dentro de esta unidad.</CardDescription>
                                     </div>
                                     <Button size="sm" onClick={() => openSessionDialog(unit.id)}>
                                        <PlusCircle className="mr-2 h-4 w-4" />
                                        Añadir Sesión
                                     </Button>
                                </CardHeader>
                                <CardContent>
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
                                                            <div className="flex items-center gap-1">
                                                                <Button variant="outline" size="sm" onClick={() => openResourceDialog(unit.id, session.id)}>
                                                                    <PlusCircle className="mr-2 h-4 w-4" />
                                                                    Añadir Recurso
                                                                </Button>
                                                                <DropdownMenu>
                                                                    <DropdownMenuTrigger asChild>
                                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                            <MoreVertical className="h-4 w-4" />
                                                                        </Button>
                                                                    </DropdownMenuTrigger>
                                                                    <DropdownMenuContent align="end">
                                                                        <DropdownMenuItem onClick={() => openSessionDialog(unit.id, session)}>
                                                                            <Edit className="mr-2 h-4 w-4"/> Editar
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem onClick={() => openDeleteDialog('session', session.id, unit.id)} className="text-destructive">
                                                                            <Trash2 className="mr-2 h-4 w-4"/> Eliminar
                                                                        </DropdownMenuItem>
                                                                    </DropdownMenuContent>
                                                                </DropdownMenu>
                                                            </div>
                                                        </div>
                                                    </CardHeader>
                                                    <CardContent>
                                                        <h4 className="text-sm font-semibold mb-2">Recursos:</h4>
                                                        {session.resources.length > 0 ? (
                                                            <div className="space-y-2">
                                                                {session.resources.map(resource => (
                                                                    <div key={resource.id} className="flex items-center gap-4 rounded-md border bg-background p-3">
                                                                        <ResourceIcon type={resource.type} />
                                                                        <div className="flex-1">
                                                                            <p className="font-semibold">{resource.title}</p>
                                                                            <p className="text-sm text-muted-foreground">{resource.description}</p>
                                                                        </div>
                                                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openFileAttachmentDialog(unit.id, session.id, resource.id)}>
                                                                            <Paperclip className="h-4 w-4"/>
                                                                        </Button>
                                                                         <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openLinkAttachmentDialog(unit.id, session.id, resource.id)}>
                                                                            <LinkIcon className="h-4 w-4"/>
                                                                        </Button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p className="text-sm text-center text-muted-foreground py-2">No hay recursos en esta sesión.</p>
                                                        )}
                                                    </CardContent>
                                                </Card>
                                            ))}
                                        </div>
                                    ) : (
                                         <p className="text-sm text-center text-muted-foreground py-4">No hay sesiones en esta unidad todavía.</p>
                                    )}
                                </CardContent>
                             </Card>
                        </AccordionContent>
                    </AccordionItem>
                    ))}
                </Accordion>
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                        <p className="text-sm text-muted-foreground">No hay unidades creadas. Empieza por crear una.</p>
                    </div>
                )}
            </div>
          </div>
          
          {/* Create/Edit Unit Dialog */}
          <Dialog open={isUnitDialogOpen} onOpenChange={setIsUnitDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{editingUnit ? 'Editar Unidad' : 'Crear Nueva Unidad'}</DialogTitle>
                <DialogDescription>
                  {editingUnit ? 'Modifica los detalles de la unidad.' : 'Las unidades agrupan sesiones relacionadas.'}
                </DialogDescription>
              </DialogHeader>
              <Form {...unitForm}>
                <form onSubmit={unitForm.handleSubmit(onUnitSubmit)} className="space-y-6 py-4">
                  <FormField
                    control={unitForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Título de la Unidad</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={unitForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descripción de la Unidad</FormLabel>
                        <FormControl><Textarea {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => setIsUnitDialogOpen(false)}>Cancelar</Button>
                    <Button type="submit" disabled={unitForm.formState.isSubmitting}>
                      {unitForm.formState.isSubmitting ? 'Guardando...' : 'Guardar Unidad'}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          {/* Create/Edit Session Dialog */}
          <Dialog open={isSessionDialogOpen} onOpenChange={(isOpen) => {
              if(!isOpen) {
                  setEditingSession(null);
                  setSelectedUnitId(null);
              }
              setIsSessionDialogOpen(isOpen);
          }}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{editingSession ? 'Editar Sesión' : 'Crear Nueva Sesión'}</DialogTitle>
                <DialogDescription>
                  Rellena los detalles para la sesión.
                </DialogDescription>
              </DialogHeader>
              <Form {...sessionForm}>
                <form onSubmit={sessionForm.handleSubmit(onSessionSubmit)} className="space-y-4 py-4">
                  <FormField
                    control={sessionForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Título de la Sesión</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={sessionForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descripción Corta</FormLabel>
                        <FormControl><Textarea {...field} rows={2} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={sessionForm.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contenido Principal</FormLabel>
                        <FormControl><Textarea {...field} rows={5} /></FormControl>
                         <FormDescription>Puedes usar Markdown para formatear el texto.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => setIsSessionDialogOpen(false)}>Cancelar</Button>
                    <Button type="submit" disabled={sessionForm.formState.isSubmitting}>
                      {sessionForm.formState.isSubmitting ? 'Guardando...' : 'Guardar Sesión'}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          {/* Create Resource Dialog */}
          <Dialog open={isResourceDialogOpen} onOpenChange={setIsResourceDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Crear Nuevo Recurso</DialogTitle>
                <DialogDescription>
                  Añade un nuevo recurso (foro, examen, etc.) a la sesión.
                </DialogDescription>
              </DialogHeader>
              <Form {...resourceForm}>
                <form onSubmit={resourceForm.handleSubmit(onResourceSubmit)} className="space-y-4 py-4">
                  <FormField
                    control={resourceForm.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo de Recurso</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona un tipo" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {resourceTypes.map(rt => (
                                <SelectItem key={rt.value} value={rt.value}>{rt.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={resourceForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Título del Recurso</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={resourceForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descripción</FormLabel>
                        <FormControl><Textarea {...field} rows={3} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => setIsResourceDialogOpen(false)}>Cancelar</Button>
                    <Button type="submit" disabled={resourceForm.formState.isSubmitting}>
                      {resourceForm.formState.isSubmitting ? 'Guardando...' : 'Guardar Recurso'}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
          
          {/* Add Link Attachment Dialog */}
          <Dialog open={isLinkAttachmentDialogOpen} onOpenChange={setIsLinkAttachmentDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Añadir Enlace</DialogTitle>
                        <DialogDescription>
                            Adjunta un enlace web al recurso.
                        </DialogDescription>
                    </DialogHeader>
                    <Form {...linkAttachmentForm}>
                        <form onSubmit={linkAttachmentForm.handleSubmit(onLinkAttachmentSubmit)} className="space-y-4 py-4">
                            <FormField
                                control={linkAttachmentForm.control}
                                name="name"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre del Enlace</FormLabel>
                                    <FormControl><Input {...field} placeholder="Ej: Video de la lección" /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                             <FormField
                                control={linkAttachmentForm.control}
                                name="url"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>URL</FormLabel>
                                    <FormControl><Input {...field} placeholder="https://..." /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <DialogFooter>
                                <Button type="button" variant="ghost" onClick={() => setIsLinkAttachmentDialogOpen(false)}>Cancelar</Button>
                                <Button type="submit" disabled={linkAttachmentForm.formState.isSubmitting}>
                                {linkAttachmentForm.formState.isSubmitting ? 'Guardando...' : 'Guardar Enlace'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

            {/* Add File Attachment Dialog */}
            <Dialog open={isFileAttachmentDialogOpen} onOpenChange={setIsFileAttachmentDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Adjuntar Archivo</DialogTitle>
                        <DialogDescription>
                           Sube un archivo (PDF, Word, PowerPoint) al recurso.
                        </DialogDescription>
                    </DialogHeader>
                     <Form {...fileAttachmentForm}>
                        <form onSubmit={fileAttachmentForm.handleSubmit(onFileAttachmentSubmit)} className="space-y-4 py-4">
                            <FormField
                                control={fileAttachmentForm.control}
                                name="name"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre del Archivo</FormLabel>
                                    <FormControl><Input {...field} placeholder="Ej: Guía de estudio" /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={fileAttachmentForm.control}
                                name="type"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tipo de Archivo</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                        <SelectValue placeholder="Selecciona un tipo" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {fileTypes.map(ft => (
                                            <SelectItem key={ft.value} value={ft.value}>{ft.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormItem>
                                <FormLabel>Archivo</FormLabel>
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
                                            accept=".pdf,.doc,.docx,.ppt,.pptx"
                                        />
                                    </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                             <DialogFooter>
                                <Button type="button" variant="ghost" onClick={() => setIsFileAttachmentDialogOpen(false)}>Cancelar</Button>
                                <Button type="submit" disabled={fileAttachmentForm.formState.isSubmitting || !selectedFile}>
                                {fileAttachmentForm.formState.isSubmitting ? 'Subiendo...' : 'Subir y Guardar'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción es permanente. Se eliminará {deletingItem?.type === 'unit' ? 'la unidad' : 'la sesión'} y todo su contenido anidado (sesiones, recursos, etc.).
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setDeletingItem(null)}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteItem} className="bg-destructive hover:bg-destructive/90">
                            Sí, eliminar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>


        </DashboardLayout>
      )}
    </AuthGuard>
  );
}
