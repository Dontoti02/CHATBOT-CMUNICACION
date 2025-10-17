'use client'

import { useEffect, useRef, useState } from 'react'
import { UserProfile } from '@/types/user-profile'
import { Button } from '@/components/ui/button'
import { MessageCircle } from 'lucide-react'
import '@n8n/chat/style.css'
import { createChat } from '@n8n/chat'

// Declare global types for N8N
declare global {
  interface Window {
    n8nChatInstance?: any;
  }
}

interface N8NChatbotProps {
  userProfile?: UserProfile
  className?: string
}

export function N8NChatbot({ userProfile, className }: N8NChatbotProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const hasInitialized = useRef(false)

  // Función para limpiar todos los botones duplicados
  const cleanupExistingButtons = () => {
    // Lista completa de selectores para botones de chat que pueden causar duplicados
    const selectors = [
      '#chatbot-fallback-button',
      '[data-n8n-chat-button]',
      '.n8n-chat-button',
      '[class*="n8n-chat"]',
      '[id*="n8n-chat"]',
      '[class*="chat-button"]',
      '[class*="chatbot-button"]',
      'button[style*="position: fixed"][style*="bottom"]',
      'div[style*="position: fixed"][style*="bottom"][style*="right"]'
    ]
    
    selectors.forEach(selector => {
      const elements = document.querySelectorAll(selector)
      elements.forEach(element => {
        // Solo remover si no es nuestro botón principal
        if (element.id !== 'chatbot-fallback-button' || document.querySelectorAll('#chatbot-fallback-button').length > 1) {
          element.remove()
        }
      })
    })
    
    console.log('🧹 Limpieza completa de botones duplicados realizada')
  }

  // Función para crear botón de respaldo si N8N no crea el suyo
  const createFallbackButton = () => {
    // Limpiar cualquier botón existente primero
    cleanupExistingButtons()
    
    // Verificar si ya existe un botón después de la limpieza
    const existingButton = document.querySelector('#chatbot-fallback-button')
    if (existingButton) {
      console.log('🔄 Botón de respaldo ya existe')
      return
    }

    const fallbackButton = document.createElement('button')
    fallbackButton.id = 'chatbot-fallback-button'
    fallbackButton.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C17.523 2 22 6.477 22 12C22 17.523 17.523 22 12 22H2L12 2Z" fill="currentColor"/>
        <circle cx="8" cy="12" r="1" fill="white"/>
        <circle cx="12" cy="12" r="1" fill="white"/>
        <circle cx="16" cy="12" r="1" fill="white"/>
      </svg>
    `
    fallbackButton.style.cssText = `
      position: fixed !important;
      bottom: 24px !important;
      right: 24px !important;
      width: 56px !important;
      height: 56px !important;
      border-radius: 28px !important;
      background: #ffffff !important;
      color: #374151 !important;
      border: 1px solid #e5e7eb !important;
      cursor: pointer !important;
      z-index: 99999 !important;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04) !important;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      visibility: visible !important;
      opacity: 1 !important;
      backdrop-filter: blur(8px) !important;
    `
    
    fallbackButton.addEventListener('click', openChat)
    fallbackButton.addEventListener('mouseenter', () => {
      fallbackButton.style.transform = 'translateY(-2px)'
      fallbackButton.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.12), 0 4px 8px rgba(0, 0, 0, 0.06)'
      fallbackButton.style.background = '#f9fafb'
    })
    fallbackButton.addEventListener('mouseleave', () => {
      fallbackButton.style.transform = 'translateY(0)'
      fallbackButton.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)'
      fallbackButton.style.background = '#ffffff'
    })
    fallbackButton.addEventListener('mousedown', () => {
      fallbackButton.style.transform = 'translateY(0) scale(0.95)'
    })
    fallbackButton.addEventListener('mouseup', () => {
      fallbackButton.style.transform = 'translateY(-2px) scale(1)'
    })
    
    document.body.appendChild(fallbackButton)
    console.log('✅ Botón minimalista creado y añadido al DOM')
    
    // Verificar que el botón esté visible
    setTimeout(() => {
      const button = document.querySelector('#chatbot-fallback-button') as HTMLElement
      if (button) {
        console.log('🎯 Botón verificado - Posición:', button.getBoundingClientRect())
      }
    }, 100)
  }

  useEffect(() => {
    // Evitar inicialización múltiple
    if (hasInitialized.current) {
      return
    }

    const initializeN8NChat = () => {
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
        
        // Configurar observer para limpiar elementos duplicados automáticamente
        const observer = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
            if (mutation.type === 'childList') {
              mutation.addedNodes.forEach((node) => {
                if (node.nodeType === Node.ELEMENT_NODE) {
                  const element = node as Element
                  // Si se detecta un elemento de chat duplicado, limpiarlo
                  if (element.matches && (
                    element.matches('[class*="n8n-chat"]') ||
                    element.matches('[id*="n8n-chat"]') ||
                    element.matches('button[style*="position: fixed"][style*="bottom"]')
                  )) {
                    console.log('🔍 Elemento duplicado detectado, limpiando...')
                    setTimeout(() => cleanupExistingButtons(), 100)
                  }
                }
              })
            }
          })
        })
        
        observer.observe(document.body, {
          childList: true,
          subtree: true
        })
        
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
      // Limpiar todos los botones de chat al desmontar
      cleanupExistingButtons()
      
      // Limpiar instancia global
      if (window.n8nChatInstance) {
        window.n8nChatInstance = undefined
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

  // No renderizar ningún elemento visual - solo el botón de respaldo se crea dinámicamente
  return null
}
