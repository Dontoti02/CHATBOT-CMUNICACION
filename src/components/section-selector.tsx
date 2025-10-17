'use client';

import { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { getFirestore, collection, query, orderBy, getDocs, doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { GraduationCap } from 'lucide-react';

type Section = {
  id: string;
  grade: string;
  sectionName: string;
};

type SectionSelectorProps = {
  userId: string;
  onSectionSelected: () => void;
};

export function SectionSelector({ userId, onSectionSelected }: SectionSelectorProps) {
  const { app } = useFirebase();
  const { toast } = useToast();
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [loadingSections, setLoadingSections] = useState(true);

  useEffect(() => {
    const fetchSections = async () => {
      if (!app) return;
      
      try {
        const db = getFirestore(app);
        const sectionsQuery = query(collection(db, "sections"), orderBy("grade"), orderBy("sectionName"));
        const querySnapshot = await getDocs(sectionsQuery);
        const sectionsData = querySnapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data() 
        } as Section));
        setSections(sectionsData);
      } catch (error) {
        console.error('Error fetching sections:', error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudieron cargar las secciones disponibles.",
        });
      } finally {
        setLoadingSections(false);
      }
    };

    fetchSections();
  }, [app, toast]);

  const handleSubmit = async () => {
    if (!selectedSectionId || !app) return;

    setLoading(true);
    try {
      const db = getFirestore(app);
      const userRef = doc(db, 'users', userId);
      
      await updateDoc(userRef, {
        sectionId: selectedSectionId
      });

      toast({
        title: "¡Sección asignada!",
        description: "Te has unido exitosamente a tu sección.",
      });

      onSectionSelected();
    } catch (error) {
      console.error('Error updating section:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo asignar la sección. Inténtalo de nuevo.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <GraduationCap className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Selecciona tu Sección</CardTitle>
          <CardDescription>
            Para continuar, necesitas seleccionar tu grado y sección correspondiente.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Grado y Sección</label>
            <Select 
              value={selectedSectionId} 
              onValueChange={setSelectedSectionId}
              disabled={loadingSections}
            >
              <SelectTrigger>
                <SelectValue 
                  placeholder={loadingSections ? "Cargando secciones..." : "Selecciona tu grado y sección"} 
                />
              </SelectTrigger>
              <SelectContent>
                {sections.map((section) => (
                  <SelectItem key={section.id} value={section.id}>
                    {section.grade} - {section.sectionName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button 
            onClick={handleSubmit} 
            className="w-full" 
            disabled={!selectedSectionId || loading || loadingSections}
          >
            {loading ? "Asignando..." : "Unirse a Sección"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
