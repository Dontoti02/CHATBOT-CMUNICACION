'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFirebase } from '@/firebase';
import { getFirestore, collection, getDocs, doc, updateDoc, orderBy, query, getDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { UserProfile } from '@/types/user-profile';
import { Skeleton } from '@/components/ui/skeleton';
import { User } from 'lucide-react';

type Section = {
  id: string;
  grade: string;
  sectionName: string;
  teacherId?: string;
  teacherName?: string;
};

function JoinSectionContent({ userProfile }: { userProfile: UserProfile }) {
  const router = useRouter();
  const { app } = useFirebase();
  const db = app ? getFirestore(app) : null;
  const { toast } = useToast();
  
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const breadcrumb = [
    { title: 'Estudiante', href: '/student' },
    { title: 'Unirse a Sección', href: '/student/join-section' },
  ];

  useEffect(() => {
    if (!db) return;
    const fetchSections = async () => {
      setLoading(true);
      const sectionsQuery = query(collection(db, "sections"), orderBy("grade"), orderBy("sectionName"));
      const querySnapshot = await getDocs(sectionsQuery);

      const sectionsDataPromises = querySnapshot.docs.map(async (sectionDoc) => {
          const sectionData = { id: sectionDoc.id, ...sectionDoc.data() } as Section;
          
          if (sectionData.teacherId) {
              const teacherDocRef = doc(db, 'users', sectionData.teacherId);
              const teacherDoc = await getDoc(teacherDocRef);
              if (teacherDoc.exists()) {
                  sectionData.teacherName = teacherDoc.data().fullName;
              } else {
                  sectionData.teacherName = 'No asignado';
              }
          } else {
              sectionData.teacherName = 'No asignado';
          }
          return sectionData;
      });

      const sectionsData = await Promise.all(sectionsDataPromises);
      setSections(sectionsData);
      setLoading(false);
    };
    fetchSections();
  }, [db]);
  
  // If user already has a section, redirect them to the dashboard
  useEffect(() => {
    if (userProfile.sectionId) {
      router.push('/student');
    }
  }, [userProfile, router]);


  const handleJoinSection = async () => {
    if (!db || !selectedSection) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Por favor, selecciona una sección.',
      });
      return;
    }

    setIsSubmitting(true);
    const userRef = doc(db, 'users', userProfile.uid);

    try {
      await updateDoc(userRef, { sectionId: selectedSection });
      toast({
        title: '¡Te has unido a la sección!',
        description: 'Serás redirigido a tu panel principal.',
      });
      router.push('/student');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error al unirse a la sección',
        description: error.message || 'No se pudo completar la acción.',
      });
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout userProfile={userProfile} breadcrumb={breadcrumb}>
      <div className="flex items-center justify-center h-full">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Únete a una Sección</CardTitle>
            <CardDescription>
              Para continuar, por favor selecciona el grado y la sección a la que perteneces.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="font-medium">Selecciona tu sección</p>
              {loading ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select onValueChange={setSelectedSection} value={selectedSection}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona tu grado y sección" />
                  </SelectTrigger>
                  <SelectContent>
                    {sections.map((section) => (
                      <SelectItem key={section.id} value={section.id}>
                        <div className="flex flex-col">
                            <span>{section.grade} - {section.sectionName}</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <User className="h-3 w-3"/> {section.teacherName}
                            </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <Button 
              onClick={handleJoinSection} 
              disabled={!selectedSection || isSubmitting || loading}
              className="w-full"
            >
              {isSubmitting ? 'Uniéndote...' : 'Unirme a la Sección'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

export default function JoinSectionPage() {
  return (
    <AuthGuard allowedRoles={['student']}>
      {(userProfile) => <JoinSectionContent userProfile={userProfile} />}
    </AuthGuard>
  );
}
