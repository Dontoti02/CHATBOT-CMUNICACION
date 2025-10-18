'use client'

import { useEffect } from 'react'
import { UserProfile } from '@/types/user-profile'

interface N8NChatbotProps {
  userProfile?: UserProfile
  className?: string
}

export function N8NChatbot({ userProfile, className }: N8NChatbotProps) {

  // Crear botón simple del chatbot
  const createSimpleButton = () => {
    // Verificar si ya existe
    if (document.querySelector('#simple-chat-button')) return

    const button = document.createElement('button')
    button.id = 'simple-chat-button'
    button.innerHTML = '💬'
    button.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: #ef4444;
      color: white;
      border: none;
      cursor: pointer;
      font-size: 24px;
      z-index: 9999;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      transition: transform 0.2s;
    `
    
    button.addEventListener('click', () => {
      alert('¡Hola! El chatbot estará disponible pronto.')
    })
    
    button.addEventListener('mouseenter', () => {
      button.style.transform = 'scale(1.1)'
    })
    
    button.addEventListener('mouseleave', () => {
      button.style.transform = 'scale(1)'
    })
    
    document.body.appendChild(button)
  }

  useEffect(() => {
    createSimpleButton()

    // Cleanup function
    return () => {
      const existingButton = document.querySelector('#simple-chat-button')
      if (existingButton) {
        existingButton.remove()
      }
    }
  }, [])

  // No renderizar nada - solo el botón se maneja en useEffect
  return null
}
      try {
        console.log('🚀 Inicializando N8N Chatbot con package local...')

        // Crear configuración dinámica
        const config = {
          studentName: userProfile?.fullName || 'Estudiante',
          studentEmail: userProfile?.email || '',
          firstName: (userProfile?.fullName || 'Estudiante').split(' ')[0],
          sectionId: userProfile?.sectionId || ''
        }

        // Inicializar N8N Chat con el package local
        const chatInstance = createChat({
          webhookUrl: 'https://loopz02.app.n8n.cloud/webhook/c15f2155-ee4c-454e-b111-812d9222803e/chat',
          webhookConfig: {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            }
          },
          mode: 'window',
          chatInputKey: 'chatInput',
          chatSessionKey: 'sessionId',
          loadPreviousSession: true,
          metadata: {
            studentName: config.studentName,
            studentEmail: config.studentEmail,
            role: 'student',
            sectionId: config.sectionId
          },
          showWelcomeScreen: true,
          defaultLanguage: 'en',
          initialMessages: [
            '¡Hola! 👋',
            `Soy tu profesor virtual de comunicación. ¿En qué puedo ayudarte hoy, ${config.firstName}?`
          ],
          i18n: {
            en: {
              title: '¡Hola! 👋',
              subtitle: 'Soy tu profesor virtual de comunicación. Estoy aquí para ayudarte 24/7.',
              footer: '',
              getStarted: 'Nueva Conversación',
              inputPlaceholder: 'Escribe tu pregunta aquí...',
              closeButtonTooltip: 'Cerrar chat',
            },
          },
          enableStreaming: false,
        })

        // Hacer que el chat sea accesible globalmente
        window.n8nChatInstance = chatInstance
        
        console.log('🎉 N8N Chatbot inicializado correctamente con package local')
        console.log('📊 Chat instance:', chatInstance)
        
        // Crear botón de respaldo inmediatamente (no esperar a N8N)
        console.log('🔨 Creando botón de chat garantizado')
        createFallbackButton()
        
        hasInitialized.current = true
        setIsLoaded(true)

      } catch (error) {
        console.error('❌ Error en initializeN8NChat:', error)
        // Crear botón incluso si hay error
        createFallbackButton()
        setIsLoaded(true)
      }
    }

    initializeN8NChat()

    // Cleanup function
    return () => {
      // Limpiar botón de respaldo si existe
      const existingButton = document.querySelector('#chatbot-fallback-button')
      if (existingButton) {
        existingButton.remove()
      }
    }
  }, [userProfile])

  const openChat = () => {
    console.log('🔘 Botón de chat clickeado')

    try {
      // Primero intentar con la instancia de N8N
      if (window.n8nChatInstance) {
        console.log('📱 Intentando abrir con n8nChatInstance')
        console.log('🔍 Chat instance disponible:', window.n8nChatInstance)

        // Probar diferentes métodos de apertura
        if (typeof window.n8nChatInstance.open === 'function') {
          console.log('🚪 Llamando a open()')
          window.n8nChatInstance.open()
          console.log('✅ Chat abierto con open()')
          return
        } else if (typeof window.n8nChatInstance.show === 'function') {
          console.log('👁️ Llamando a show()')
          window.n8nChatInstance.show()
          console.log('✅ Chat abierto con show()')
          return
        } else if (typeof window.n8nChatInstance.toggle === 'function') {
          console.log('🔄 Llamando a toggle()')
          window.n8nChatInstance.toggle()
          console.log('✅ Chat abierto con toggle()')
          return
        } else if (typeof window.n8nChatInstance.start === 'function') {
          console.log('▶️ Llamando a start()')
          window.n8nChatInstance.start()
          console.log('✅ Chat abierto con start()')
          return
        }

        console.log('📋 Métodos disponibles en chatInstance:', Object.getOwnPropertyNames(Object.getPrototypeOf(window.n8nChatInstance)))
      }

      // Fallback 1: intentar acceder directamente al elemento del DOM
      console.log('🔄 Intentando método fallback con DOM')
      const chatContainer = document.getElementById('n8n-chat')
      if (chatContainer) {
        console.log('🎯 Contenedor encontrado, aplicando estilos')

        // Aplicar estilos para asegurar visibilidad
        chatContainer.style.display = 'block'
        chatContainer.style.visibility = 'visible'
        chatContainer.style.opacity = '1'
        chatContainer.style.zIndex = '9999'
        chatContainer.style.position = 'fixed'
        chatContainer.style.bottom = '80px'
        chatContainer.style.right = '20px'
        chatContainer.style.width = '380px'
        chatContainer.style.height = '600px'

        // Forzar reflow
        chatContainer.offsetHeight

        console.log('✅ Contenedor mostrado directamente')
      } else {
        console.error('❌ No se encontró el contenedor n8n-chat')

        // Crear contenedor manualmente si no existe
        console.log('🔨 Creando contenedor manualmente')
        const newContainer = document.createElement('div')
        newContainer.id = 'n8n-chat'
        newContainer.innerHTML = `
          <div style="
            position: fixed;
            bottom: 80px;
            right: 20px;
            width: 380px;
            height: 600px;
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            z-index: 9999;
            display: flex;
            flex-direction: column;
          ">
            <div style="
              padding: 16px;
              background: linear-gradient(135deg, #f59e0b, #f97316);
              color: white;
              border-radius: 8px 8px 0 0;
              font-weight: bold;
            ">
              Profesor Virtual de Comunicación
            </div>
            <div style="
              flex: 1;
              padding: 16px;
              display: flex;
              align-items: center;
              justify-content: center;
              color: #6b7280;
            ">
              Cargando conversación...
            </div>
          </div>
        `
        document.body.appendChild(newContainer)
        console.log('✅ Contenedor creado manualmente')
      }

    } catch (error) {
      console.error('❌ Error abriendo chat:', error)
    }
  }

  // No renderizar nada - solo el botón de respaldo se maneja en useEffect
  return null
}
