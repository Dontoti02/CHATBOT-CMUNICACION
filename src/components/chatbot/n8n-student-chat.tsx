'use client'

import { useEffect } from 'react'
import { UserProfile } from '@/types/user-profile'

interface N8NStudentChatProps {
  userProfile?: UserProfile
}

export function N8NStudentChat({ userProfile }: N8NStudentChatProps) {

  // Función para abrir el chat
  const openChat = () => {
    console.log('🔘 Abriendo chat N8N...')
    
    try {
      // Método 1: Intentar con la instancia guardada globalmente
      if ((window as any).n8nChatInstance) {
        console.log('📱 Usando instancia global de N8N')
        const chatInstance = (window as any).n8nChatInstance
        
        // Probar diferentes métodos de la instancia
        if (typeof chatInstance.open === 'function') {
          console.log('🚪 Llamando chatInstance.open()')
          chatInstance.open()
          return
        }
        if (typeof chatInstance.show === 'function') {
          console.log('👁️ Llamando chatInstance.show()')
          chatInstance.show()
          return
        }
        if (typeof chatInstance.toggle === 'function') {
          console.log('🔄 Llamando chatInstance.toggle()')
          chatInstance.toggle()
          return
        }
      }

      // Método 2: Buscar elementos del chat en el DOM
      console.log('🔍 Buscando elementos del chat en el DOM')
      
      // Buscar botones de N8N que puedan abrir el chat
      const n8nButton = document.querySelector('[data-n8n-chat-button]') || 
                       document.querySelector('.n8n-chat-button') ||
                       document.querySelector('#n8n-chat button') ||
                       document.querySelector('[data-chat-button]')
      
      if (n8nButton) {
        console.log('🎯 Botón de N8N encontrado, haciendo clic')
        ;(n8nButton as HTMLElement).click()
        return
      }

      // Método 3: Manipular directamente el contenedor del chat
      const chatContainer = document.querySelector('#n8n-chat')
      if (chatContainer) {
        console.log('📦 Contenedor encontrado, aplicando estilos de visibilidad')
        
        // Hacer visible todo el contenedor
        ;(chatContainer as HTMLElement).style.display = 'block'
        ;(chatContainer as HTMLElement).style.visibility = 'visible'
        ;(chatContainer as HTMLElement).style.opacity = '1'
        ;(chatContainer as HTMLElement).style.zIndex = '10001'
        
        // Buscar y mostrar elementos internos
        const chatElements = chatContainer.querySelectorAll('*')
        chatElements.forEach(element => {
          const el = element as HTMLElement
          if (el.style.display === 'none') {
            el.style.display = 'block'
          }
          if (el.style.visibility === 'hidden') {
            el.style.visibility = 'visible'
          }
        })
        
        console.log('✅ Chat mostrado mediante manipulación del DOM')
        return
      }

      // Método 4: Intentar recrear el chat si no existe
      console.log('🔄 Intentando recrear el chat...')
      if ((window as any).createChat && userProfile) {
        const config = {
          studentName: userProfile?.fullName || 'Estudiante',
          studentEmail: userProfile?.email || '',
          firstName: (userProfile?.fullName || 'Estudiante').split(' ')[0],
          sectionId: userProfile?.sectionId || ''
        }

        // Recrear la instancia
        const newChatInstance = (window as any).createChat({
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
        
        ;(window as any).n8nChatInstance = newChatInstance
        console.log('✅ Chat recreado exitosamente')
      }

    } catch (error) {
      console.error('❌ Error abriendo chat:', error)
      // Fallback: mostrar mensaje si todo falla
      alert('¡Hola! Soy Nathan, tu asistente virtual. El chat se está cargando, por favor intenta de nuevo en un momento.')
    }
  }

  // Crear botón flotante
  const createFloatingButton = () => {
    // Verificar si ya existe
    if (document.querySelector('#n8n-chat-button')) return

    const button = document.createElement('button')
    button.id = 'n8n-chat-button'
    button.innerHTML = '💬'
    button.title = 'Abrir Chat - Nathan está aquí para ayudarte'
    
    button.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      cursor: pointer;
      font-size: 24px;
      z-index: 10000;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    `
    
    // Eventos del botón
    button.addEventListener('click', openChat)
    
    button.addEventListener('mouseenter', () => {
      button.style.transform = 'scale(1.1)'
      button.style.boxShadow = '0 6px 25px rgba(0,0,0,0.4)'
    })
    
    button.addEventListener('mouseleave', () => {
      button.style.transform = 'scale(1)'
      button.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)'
    })
    
    button.addEventListener('mousedown', () => {
      button.style.transform = 'scale(0.95)'
    })
    
    button.addEventListener('mouseup', () => {
      button.style.transform = 'scale(1.1)'
    })
    
    document.body.appendChild(button)
    console.log('✅ Botón flotante del chat creado')
  }

  useEffect(() => {
    // Solo inicializar para estudiantes
    if (userProfile?.role !== 'student') {
      return
    }

    // Crear el botón flotante inmediatamente
    createFloatingButton()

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
        const chatInstance = createChat({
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

        // Guardar la instancia globalmente para poder acceder desde openChat
        ;(window as any).n8nChatInstance = chatInstance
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
      // Limpiar el botón flotante
      const chatButton = document.querySelector('#n8n-chat-button')
      if (chatButton) {
        chatButton.remove()
      }
    }
  }, [userProfile])

  // No renderizar nada visualmente - el chat se maneja por N8N
  return null
}
