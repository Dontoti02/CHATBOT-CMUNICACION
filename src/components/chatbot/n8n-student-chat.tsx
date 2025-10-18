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

    const initializeChat = async () => {
      try {
        // Crear el contenedor si no existe
        if (!document.querySelector('#n8n-chat')) {
          const chatContainer = document.createElement('div')
          chatContainer.id = 'n8n-chat'
          document.body.appendChild(chatContainer)
        }

        // Cargar N8N dinámicamente usando script
        if (!(window as any).createChat) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script')
            script.type = 'module'
            script.innerHTML = `
              import { createChat } from 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js';
              window.createChat = createChat;
              window.dispatchEvent(new Event('n8n-loaded'));
            `
            script.onload = () => resolve(true)
            script.onerror = reject
            document.head.appendChild(script)
          })
          
          // Esperar a que se cargue
          await new Promise(resolve => {
            window.addEventListener('n8n-loaded', resolve, { once: true })
          })
        }

        const createChat = (window as any).createChat

        // Configuración del chat con tus datos
        const config = {
          studentName: userProfile?.fullName || 'Estudiante',
          studentEmail: userProfile?.email || '',
          firstName: (userProfile?.fullName || 'Estudiante').split(' ')[0],
          sectionId: userProfile?.sectionId || ''
        }

        // Crear el chat con la configuración exacta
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
            studentName: config.studentName,
            studentEmail: config.studentEmail,
            role: 'student',
            sectionId: config.sectionId,
            firstName: config.firstName
          },
          showWelcomeScreen: false,
          defaultLanguage: 'en',
          initialMessages: [
            'Hi there! 👋',
            'My name is Nathan. How can I assist you today?'
          ],
          i18n: {
            en: {
              title: 'Hi there! 👋',
              subtitle: "Start a chat. We're here to help you 24/7.",
              footer: '',
              getStarted: 'New Conversation',
              inputPlaceholder: 'Type your question..',
            },
          },
          enableStreaming: false,
        })

        console.log('✅ N8N Chat inicializado para estudiante:', config.firstName)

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
