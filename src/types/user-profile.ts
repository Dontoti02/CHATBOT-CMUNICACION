export type UserProfile = {
  uid: string;
  fullName: string;
  email: string;
  photoURL: string;
  role: 'admin' | 'teacher' | 'student';
  status: 'active' | 'inactive';
  sectionId?: string;
};
