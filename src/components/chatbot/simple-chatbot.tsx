'use client'

import { useEffect } from 'react'
import { UserProfile } from '@/types/user-profile'

interface SimpleChatbotProps {
  userProfile?: UserProfile
  className?: string
}

export function SimpleChatbot({ userProfile, className }: SimpleChatbotProps) {

  // Función para abrir el chat
  const openChat = () => {
    console.log('🔘 Botón de chat clickeado')

    try {
      // Intentar con la instancia de N8N si existe
      if ((window as any).n8nChatInstance) {
        console.log('📱 Intentando abrir con n8nChatInstance')
        
        const chatInstance = (window as any).n8nChatInstance
        
        // Probar diferentes métodos de apertura
        if (typeof chatInstance.open === 'function') {
          console.log('🚪 Llamando a open()')
          chatInstance.open()
          return
        } else if (typeof chatInstance.show === 'function') {
          console.log('👁️ Llamando a show()')
          chatInstance.show()
          return
        } else if (typeof chatInstance.toggle === 'function') {
          console.log('🔄 Llamando a toggle()')
          chatInstance.toggle()
          return
        }
      }

      // Fallback: intentar acceder directamente al elemento del DOM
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
        
        console.log('✅ Contenedor mostrado directamente')
      } else {
        // Si no hay N8N disponible, mostrar mensaje
        console.log('❌ No se encontró el contenedor n8n-chat')
        alert('¡Hola! Soy tu asistente virtual. El chat completo estará disponible pronto.')
      }

    } catch (error) {
      console.error('❌ Error abriendo chat:', error)
      alert('¡Hola! Soy tu asistente virtual. El chat completo estará disponible pronto.')
    }
  }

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
      openChat()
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
    // Crear el botón
    createSimpleButton()

    // Intentar inicializar N8N de manera segura
    const initializeN8N = async () => {
      try {
        // Solo intentar si N8N está disponible globalmente
        if (typeof window !== 'undefined' && (window as any).n8nChat) {
          console.log('🚀 Inicializando N8N Chat...')
          
          const config = {
            studentName: userProfile?.fullName || 'Estudiante',
            studentEmail: userProfile?.email || '',
            firstName: (userProfile?.fullName || 'Estudiante').split(' ')[0],
            sectionId: userProfile?.sectionId || ''
          }

          // Configurar N8N si está disponible
          const n8nConfig = {
            webhookUrl: 'https://loopz02.app.n8n.cloud/webhook/c15f2155-ee4c-454e-b111-812d9222803e/chat',
            mode: 'window',
            metadata: {
              studentName: config.studentName,
              studentEmail: config.studentEmail,
              role: 'student',
              sectionId: config.sectionId
            },
            showWelcomeScreen: true,
            initialMessages: [
              '¡Hola! 👋',
              `Soy tu profesor virtual de comunicación. ¿En qué puedo ayudarte hoy, ${config.firstName}?`
            ]
          }

          // Intentar crear la instancia de chat
          if ((window as any).n8nChat?.createChat) {
            (window as any).n8nChatInstance = (window as any).n8nChat.createChat(n8nConfig)
            console.log('✅ N8N Chat inicializado correctamente')
          }
        }
      } catch (error) {
        console.log('⚠️ N8N no disponible, usando fallback:', error)
      }
    }

    // Ejecutar inicialización después de un pequeño delay
    setTimeout(initializeN8N, 1000)

    // Cleanup function
    return () => {
      const existingButton = document.querySelector('#simple-chat-button')
      if (existingButton) {
        existingButton.remove()
      }
    }
  }, [userProfile])

  // No renderizar nada - solo el botón se maneja en useEffect
  return null
}
