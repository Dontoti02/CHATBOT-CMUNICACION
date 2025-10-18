'use client'

import { useEffect } from 'react'
import { UserProfile } from '@/types/user-profile'

interface N8NStudentChatProps {
  userProfile?: UserProfile
}

export function N8NStudentChat({ userProfile }: N8NStudentChatProps) {

  useEffect(() => {
    // Solo inicializar para estudiantes
    if (userProfile?.role !== 'student') {
      return
    }

    const initializeChat = () => {
      try {
        // Crear el contenedor si no existe
        if (!document.querySelector('#n8n-chat')) {
          const chatContainer = document.createElement('div')
          chatContainer.id = 'n8n-chat'
          document.body.appendChild(chatContainer)
        }

        // Crear script module exactamente como proporcionaste
        const script = document.createElement('script')
        script.type = 'module'
        script.innerHTML = `
          import { createChat } from 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js';

          createChat({
            webhookUrl: 'https://loopz02.app.n8n.cloud/webhook/c15f2155-ee4c-454e-b111-812d9222803e/chat',
            webhookConfig: {
              method: 'POST',
              headers: {}
            },
            target: '#n8n-chat',
            mode: 'window',
            chatInputKey: 'chatInput',
            chatSessionKey: 'sessionId',
            loadPreviousSession: true,
            metadata: {
              studentName: '${userProfile?.fullName || 'Estudiante'}',
              studentEmail: '${userProfile?.email || ''}',
              role: 'student',
              sectionId: '${userProfile?.sectionId || ''}'
            },
            showWelcomeScreen: false,
            defaultLanguage: 'es',
            initialMessages: [
              '¡Hola ${(userProfile?.fullName || 'Estudiante').split(' ')[0]}! 👋',
              'Soy Nathan, tu profesor virtual. ¿En qué puedo ayudarte hoy?'
            ],
            i18n: {
              es: {
                title: '¡Hola ${(userProfile?.fullName || 'Estudiante').split(' ')[0]}! 👋',
                subtitle: "Inicia una conversación. Estoy aquí para ayudarte 24/7.",
                footer: '',
                getStarted: 'Nueva Conversación',
                inputPlaceholder: 'Escribe tu pregunta...',
              },
            },
            enableStreaming: false,
          });
        `
        
        document.head.appendChild(script)
        console.log('✅ N8N Chat inicializado con script module')

      } catch (error) {
        console.error('❌ Error inicializando N8N Chat:', error)
      }
    }

    // Delay para asegurar que el DOM esté listo
    const timer = setTimeout(initializeChat, 1000)

    return () => {
      clearTimeout(timer)
      // Limpiar el contenedor al desmontar
      const chatContainer = document.querySelector('#n8n-chat')
      if (chatContainer) {
        chatContainer.remove()
      }
    }
  }, [userProfile])

  // No renderizar nada visualmente - el chat se maneja por N8N
  return null
}
