'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { DashboardLoader } from '@/components/layout/dashboard-layout';
import { UserProfile } from '@/types/user-profile';


export function AuthGuard({
  children,
  allowedRoles,
}: {
  children: (userProfile: UserProfile) => React.ReactNode;
  allowedRoles: Array<UserProfile['role']>;
}) {
  const { user, loading: authLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const pathname = usePathname();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      router.push(`/login?redirect=${pathname}`);
      return;
    }

    const fetchUserProfile = async () => {
      if (!firestore) {
        setLoading(false);
        return;
      }
      const userDocRef = doc(firestore, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const profile = userDoc.data() as UserProfile;
        
        if (allowedRoles.includes(profile.role)) {
          // If the user is a student and doesn't have a sectionId, redirect them to the dashboard where they can select one.
          if (profile.role === 'student' && !profile.sectionId && pathname !== '/student') {
            router.push('/student');
            return; // Stop further execution until they have a section
          }
          setUserProfile(profile);
        } else {
          // User does not have the required role, redirect them
          if (profile.role === 'admin') router.push('/admin');
          else if (profile.role === 'teacher') router.push('/teacher');
          else if (profile.role === 'student') router.push('/student');
          else router.push('/');
        }
      } else {
        // User document doesn't exist, maybe log them out or redirect
        router.push('/login');
      }
      setLoading(false);
    };

    fetchUserProfile();
  }, [user, authLoading, router, firestore, allowedRoles, pathname]);

  if (authLoading || loading || !userProfile) {
    return <DashboardLoader />;
  }

  // If a student still doesn't have a sectionId, we show the loader until the redirect happens.
  if (userProfile.role === 'student' && !userProfile.sectionId && pathname !== '/student') {
    return <DashboardLoader />;
  }

  return <>{children(userProfile)}</>;
}
