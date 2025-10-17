import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';

export async function createTestUsers(app: any) {
  if (!app) {
    console.error('❌ Firebase app no disponible');
    return;
  }

  const auth = getAuth(app);
  const db = getFirestore(app);

  const testUsers = [
    {
      email: 'admin@comunicaperu.com',
      password: 'admin123456',
      fullName: 'Administrador Sistema',
      role: 'admin'
    },
    {
      email: 'profesor@comunicaperu.com',
      password: 'profesor123456',
      fullName: 'María García Profesor',
      role: 'teacher'
    },
    {
      email: 'estudiante@comunicaperu.com',
      password: 'estudiante123456',
      fullName: 'Juan Pérez Estudiante',
      role: 'student'
    }
  ];

  console.log('🔧 Creando usuarios de prueba...');

  for (const userData of testUsers) {
    try {
      console.log(`📝 Creando usuario: ${userData.email}`);
      
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        userData.email, 
        userData.password
      );
      
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        fullName: userData.fullName,
        photoURL: '',
        role: userData.role,
        status: "active",
        sectionId: userData.role === 'student' ? null : undefined,
        createdAt: serverTimestamp()
      });

      console.log(`✅ Usuario creado: ${userData.email} (${userData.role})`);
      
      // Cerrar sesión después de crear cada usuario
      await auth.signOut();
      
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        console.log(`ℹ️ Usuario ya existe: ${userData.email}`);
      } else {
        console.error(`❌ Error creando ${userData.email}:`, error);
      }
    }
  }

  console.log('🎉 Proceso de creación de usuarios completado');
}

export function getTestCredentials() {
  return {
    admin: {
      email: 'admin@comunicaperu.com',
      password: 'admin123456'
    },
    teacher: {
      email: 'profesor@comunicaperu.com',
      password: 'profesor123456'
    },
    student: {
      email: 'estudiante@comunicaperu.com',
      password: 'estudiante123456'
    }
  };
}
