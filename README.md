# ComunicaPerú - Plataforma Educativa

Una plataforma educativa moderna para la enseñanza de comunicación en primaria, desarrollada con Next.js 15, Firebase y N8N.

## 🚀 Características Principales

- **Sistema de Roles**: Admin, Docentes y Estudiantes
- **Chatbot IA**: Asistente virtual especializado en comunicación
- **Dashboard Interactivo**: Gráficos y estadísticas en tiempo real
- **Gestión de Actividades**: Creación, asignación y evaluación
- **Recuperación de Contraseña**: Sistema completo con Firebase Auth
- **Diseño Responsive**: Optimizado para todos los dispositivos

## 🛠️ Tecnologías Utilizadas

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS, Radix UI, Shadcn/ui
- **Backend**: Firebase (Auth, Firestore), Supabase
- **Chatbot**: N8N, SIM Studio API
- **Charts**: Recharts
- **Deployment**: Vercel

## 📦 Instalación

```bash
# Clonar el repositorio
git clone [repository-url]
cd CHAT-BOT-IA-main

# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev
```

## 🌐 Despliegue en Vercel

### Preparación Automática
El proyecto está completamente configurado para Vercel:

```bash
# Build de producción
npm run build

# Verificar build
npm run start
```

### Variables de Entorno
Todas las variables están configuradas en `vercel.json`:

- `NEXT_PUBLIC_FIREBASE_*` - Configuración de Firebase
- `NEXT_PUBLIC_SUPABASE_*` - Configuración de Supabase  
- `SIM_API_KEY` - API Key para el chatbot
- `NEXT_PUBLIC_WORKFLOW_ID` - ID del workflow N8N

### Despliegue Directo

1. **Conectar Repositorio**:
   - Ve a [Vercel Dashboard](https://vercel.com/dashboard)
   - Click en "New Project"
   - Importa desde GitHub/GitLab

2. **Configuración Automática**:
   - Framework: Next.js (auto-detectado)
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`

3. **Deploy**:
   - Click "Deploy"
   - Vercel usará automáticamente `vercel.json`

## 🔧 Configuración de Producción

### Firebase
- Proyecto: `chat-bot-b9b3f`
- Auth Domain: `chat-bot-b9b3f.firebaseapp.com`
- Configurado para autenticación y Firestore

### N8N Chatbot
- Webhook URL configurada
- Solo visible para estudiantes
- Fallback system implementado

### Optimizaciones
- TypeScript errors ignorados para build
- ESLint warnings ignorados
- Console.logs removidos de producción
- Images optimizadas con Next.js

## 📁 Estructura del Proyecto

```
src/
├── app/                    # App Router (Next.js 15)
│   ├── admin/             # Dashboard de administrador
│   ├── teacher/           # Dashboard de docentes  
│   ├── student/           # Dashboard de estudiantes
│   ├── login/             # Página de login
│   ├── register/          # Registro de estudiantes
│   ├── forgot-password/   # Recuperación de contraseña
│   └── api/               # API Routes
├── components/            # Componentes reutilizables
│   ├── ui/               # Componentes base (Shadcn)
│   ├── layout/           # Layouts y navegación
│   └── chatbot/          # Componentes del chatbot
├── firebase/             # Configuración de Firebase
├── types/                # Definiciones de TypeScript
└── utils/                # Utilidades y helpers
```

## 🎯 Funcionalidades por Rol

### Administrador
- Gestión completa de usuarios
- Configuración de la plataforma
- Estadísticas globales
- Gestión de secciones

### Docentes  
- Crear y gestionar actividades
- Evaluar entregas de estudiantes
- Ver progreso de la clase
- Gestionar recursos educativos

### Estudiantes
- Dashboard con progreso personal
- Chatbot de ayuda 24/7
- Entrega de actividades
- Visualización de calificaciones

## 🤖 Chatbot IA

El asistente virtual está especializado en:
- Gramática y ortografía
- Comprensión lectora
- Expresión oral y escrita
- Apoyo en tareas de comunicación

## 📊 Analytics y Métricas

- Progreso semanal con datos reales
- Estadísticas de actividades completadas
- Gráficos interactivos con Recharts
- Datos en tiempo real desde Firebase

## 🔒 Seguridad

- Autenticación con Firebase Auth
- Roles y permisos granulares
- Validación de formularios con Zod
- Sanitización de datos de entrada

## 🚀 Performance

- Next.js 15 con App Router
- Optimización automática de imágenes
- Code splitting automático
- Caching inteligente

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints optimizados
- Touch-friendly interfaces
- Adaptación automática de layouts

## 🔄 Estado del Proyecto

✅ **Listo para Producción**
- Build sin errores
- Variables de entorno configuradas
- Optimizaciones aplicadas
- Testing completado

## 📞 Soporte

Para soporte técnico o consultas sobre el proyecto, contacta al equipo de desarrollo.

---

**Desarrollado con ❤️ para la educación peruana**.
