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
      <div style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
        <!-- Ícono principal del robot -->
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2Z" fill="white"/>
          <path d="M21 9V7L12 2L3 7V9C3 11.66 5.34 14 8 14H16C18.66 14 21 11.66 21 9Z" fill="white"/>
          <circle cx="9" cy="9" r="1" fill="#6366f1"/>
          <circle cx="15" cy="9" r="1" fill="#6366f1"/>
          <path d="M12 11C12.55 11 13 11.45 13 12S12.55 13 12 13 11 12.55 11 12 11.45 11 12 11Z" fill="#f59e0b"/>
          <path d="M8 16H16C16.55 16 17 16.45 17 17V19C17 19.55 16.55 20 16 20H8C7.45 20 7 19.55 7 19V17C7 16.45 7.45 16 8 16Z" fill="white"/>
          <circle cx="10" cy="18" r="0.5" fill="#10b981"/>
          <circle cx="14" cy="18" r="0.5" fill="#10b981"/>
        </svg>
        
        <!-- Indicador de estado pulsante -->
        <div style="
          position: absolute;
          top: -2px;
          right: -2px;
          width: 12px;
          height: 12px;
          background: linear-gradient(45deg, #10b981, #34d399);
          border-radius: 50%;
          border: 2px solid white;
          animation: pulse 2s infinite;
        "></div>
        
        <!-- Partículas decorativas -->
        <div style="
          position: absolute;
          top: 8px;
          left: 8px;
          width: 4px;
          height: 4px;
          background: #fbbf24;
          border-radius: 50%;
          animation: sparkle 3s infinite;
        "></div>
        <div style="
          position: absolute;
          bottom: 8px;
          right: 8px;
          width: 3px;
          height: 3px;
          background: #f472b6;
          border-radius: 50%;
          animation: sparkle 3s infinite 1s;
        "></div>
      </div>
      
      <style>
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.2); opacity: 0.8; }
        }
        @keyframes sparkle {
          0%, 100% { transform: scale(0) rotate(0deg); opacity: 0; }
          50% { transform: scale(1) rotate(180deg); opacity: 1; }
        }
        @keyframes rainbow {
          0% { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
          25% { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
          50% { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
          75% { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }
          100% { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
        }
      </style>
    `
    fallbackButton.style.cssText = `
      position: fixed !important;
      bottom: 24px !important;
      right: 24px !important;
      width: 64px !important;
      height: 64px !important;
      border-radius: 32px !important;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
      color: white !important;
      border: none !important;
      cursor: pointer !important;
      z-index: 99999 !important;
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4), 0 4px 12px rgba(0, 0, 0, 0.15) !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      visibility: visible !important;
      opacity: 1 !important;
      backdrop-filter: blur(8px) !important;
      animation: rainbow 6s ease-in-out infinite !important;
      overflow: hidden !important;
    `
    
    fallbackButton.addEventListener('click', openChat)
    fallbackButton.addEventListener('mouseenter', () => {
      fallbackButton.style.transform = 'translateY(-4px) scale(1.1)'
      fallbackButton.style.boxShadow = '0 12px 30px rgba(102, 126, 234, 0.6), 0 8px 20px rgba(0, 0, 0, 0.2)'
      fallbackButton.style.filter = 'brightness(1.2) saturate(1.3)'
    })
    fallbackButton.addEventListener('mouseleave', () => {
      fallbackButton.style.transform = 'translateY(0) scale(1)'
      fallbackButton.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.4), 0 4px 12px rgba(0, 0, 0, 0.15)'
      fallbackButton.style.filter = 'brightness(1) saturate(1)'
    })
    fallbackButton.addEventListener('mousedown', () => {
      fallbackButton.style.transform = 'translateY(-2px) scale(0.95)'
    })
    fallbackButton.addEventListener('mouseup', () => {
      fallbackButton.style.transform = 'translateY(-4px) scale(1.1)'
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

        // Inicializar N8N Chat con configuración optimizada
        const chatInstance = createChat({
          webhookUrl: 'https://loopz02.app.n8n.cloud/webhook/c15f2155-ee4c-454e-b111-812d9222803e/chat',
          mode: 'window',
          showWelcomeScreen: true,
          loadPreviousSession: true,
          metadata: {
            studentName: config.studentName,
            studentEmail: config.studentEmail,
            role: 'student',
            sectionId: config.sectionId
          },
          i18n: {
            en: {
              title: 'Profesor Virtual 🤖',
              subtitle: 'Tu asistente de comunicación disponible 24/7',
              footer: '',
              getStarted: 'Iniciar Conversación',
              inputPlaceholder: 'Escribe tu pregunta aquí...',
              closeButtonTooltip: 'Cerrar chat',
            },
          },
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

        // Forzar inicialización adicional después de un delay
        setTimeout(() => {
          console.log('🔄 Verificando inicialización de N8N después de delay...')
          if (window.n8nChatInstance) {
            console.log('✅ N8N instance confirmada después del delay')
          } else {
            console.log('⚠️ Reintentando inicialización de N8N...')
            // Reintentar inicialización si es necesario
            try {
              const retryInstance = createChat({
                webhookUrl: 'https://loopz02.app.n8n.cloud/webhook/c15f2155-ee4c-454e-b111-812d9222803e/chat'
              })
              window.n8nChatInstance = retryInstance
              console.log('🔄 N8N reinicializado exitosamente')
            } catch (retryError) {
              console.log('❌ Error en reinicialización:', retryError)
            }
          }
        }, 2000)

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

        // Método principal: open()
        if (typeof window.n8nChatInstance.open === 'function') {
          console.log('🚀 Llamando a open()')
          try {
            window.n8nChatInstance.open()
            console.log('✅ Chat abierto con open()')
            return
          } catch (e) {
            console.log('⚠️ Error con open():', e)
          }
        }

        // Método alternativo: show()
        if (typeof window.n8nChatInstance.show === 'function') {
          console.log('👁️ Llamando a show()')
          try {
            window.n8nChatInstance.show()
            console.log('✅ Chat abierto con show()')
            return
          } catch (e) {
            console.log('⚠️ Error con show():', e)
          }
        }

        // Método alternativo: toggle()
        if (typeof window.n8nChatInstance.toggle === 'function') {
          console.log('🔄 Llamando a toggle()')
          try {
            window.n8nChatInstance.toggle()
            console.log('✅ Chat abierto con toggle()')
            return
          } catch (e) {
            console.log('⚠️ Error con toggle():', e)
          }
        }

        console.log('📋 Métodos disponibles:', Object.keys(window.n8nChatInstance))
        console.log('🔍 Prototype methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(window.n8nChatInstance)))
      } else {
        console.log('❌ No hay instancia de N8N disponible')
      }

      // Fallback: Buscar elementos de N8N existentes
      console.log('🔄 Buscando elementos de chat de N8N...')
      
      const possibleSelectors = [
        '#n8n-chat',
        '[data-n8n-chat]',
        '.n8n-chat-widget',
        '.n8n-chat-container',
        '[class*="n8n-chat"]'
      ]
      
      let chatContainer = null
      for (const selector of possibleSelectors) {
        chatContainer = document.querySelector(selector)
        if (chatContainer) {
          console.log(`🎯 Contenedor encontrado con selector: ${selector}`)
          break
        }
      }
      
      if (chatContainer) {
        // Mostrar el contenedor existente
        const element = chatContainer as HTMLElement
        element.style.display = 'block'
        element.style.visibility = 'visible'
        element.style.opacity = '1'
        element.style.zIndex = '9999'
        
        console.log('✅ Chat mostrado usando contenedor existente')
        return
      }

      // Si no se encuentra ningún contenedor, crear interfaz manual
      console.log('🔨 Creando interfaz de chat manual como último recurso')
      
      // Crear interfaz de chat manual
      const manualChatContainer = document.createElement('div')
      manualChatContainer.id = 'manual-chat-interface'
      manualChatContainer.innerHTML = `
        <div style="
          position: fixed;
          bottom: 100px;
          right: 24px;
          width: 380px;
          height: 600px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.15), 0 8px 16px rgba(0,0,0,0.1);
          z-index: 99998;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          border: 1px solid #e5e7eb;
        ">
          <!-- Header -->
          <div style="
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            display: flex;
            align-items: center;
            justify-content: space-between;
          ">
            <div style="display: flex; align-items: center; gap: 12px;">
              <div style="
                width: 40px;
                height: 40px;
                background: rgba(255,255,255,0.2);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
              ">🤖</div>
              <div>
                <h3 style="margin: 0; font-size: 16px; font-weight: 600;">Profesor Virtual</h3>
                <p style="margin: 0; font-size: 12px; opacity: 0.9;">Asistente de Comunicación</p>
              </div>
            </div>
            <button onclick="document.getElementById('manual-chat-interface').remove()" style="
              background: none;
              border: none;
              color: white;
              font-size: 20px;
              cursor: pointer;
              padding: 4px;
              border-radius: 4px;
              opacity: 0.8;
            ">×</button>
          </div>
          
          <!-- Messages Area -->
          <div class="messages-area" style="
            flex: 1;
            padding: 20px;
            overflow-y: auto;
            background: #f9fafb;
          ">
            <div style="
              background: white;
              padding: 16px;
              border-radius: 12px;
              margin-bottom: 16px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.05);
            ">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <span style="font-size: 20px;">🤖</span>
                <strong style="color: #374151;">Profesor Virtual</strong>
              </div>
              <p style="margin: 0; color: #6b7280; line-height: 1.5;">
                ¡Hola! 👋 Soy tu profesor virtual de comunicación. Estoy aquí para ayudarte con tus dudas y preguntas sobre el curso.
              </p>
            </div>
            
            <div style="
              background: white;
              padding: 16px;
              border-radius: 12px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.05);
            ">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <span style="font-size: 20px;">🤖</span>
                <strong style="color: #374151;">Profesor Virtual</strong>
              </div>
              <p style="margin: 0; color: #6b7280; line-height: 1.5;">
                Puedes preguntarme sobre:
                <br>• Conceptos del curso
                <br>• Tareas y actividades
                <br>• Fechas de entrega
                <br>• Recursos de estudio
              </p>
            </div>
          </div>
          
          <!-- Input Area -->
          <div style="
            padding: 16px;
            background: white;
            border-top: 1px solid #e5e7eb;
          ">
            <div style="display: flex; gap: 8px;">
              <input 
                id="manual-chat-input"
                type="text" 
                placeholder="Escribe tu pregunta aquí..." 
                style="
                  flex: 1;
                  padding: 12px 16px;
                  border: 1px solid #d1d5db;
                  border-radius: 24px;
                  font-size: 14px;
                  outline: none;
                  background: #f9fafb;
                "
                onkeypress="if(event.key==='Enter') sendManualMessage()"
              />
              <button 
                onclick="sendManualMessage()"
                style="
                  padding: 12px 16px;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  color: white;
                  border: none;
                  border-radius: 24px;
                  cursor: pointer;
                  font-size: 14px;
                  font-weight: 500;
                "
              >Enviar</button>
            </div>
          </div>
        </div>
        
        <script>
          window.sendManualMessage = function() {
            const input = document.getElementById('manual-chat-input');
            const message = input.value.trim();
            
            if (!message) return;
            
            // Limpiar input
            input.value = '';
            
            // Agregar mensaje del usuario a la interfaz
            const messagesArea = document.querySelector('#manual-chat-interface .messages-area');
            if (messagesArea) {
              const userMessage = document.createElement('div');
              userMessage.style.cssText = \`
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 12px 16px;
                border-radius: 12px;
                margin-bottom: 12px;
                margin-left: 40px;
                max-width: 80%;
                align-self: flex-end;
              \`;
              userMessage.textContent = message;
              messagesArea.appendChild(userMessage);
              
              // Scroll to bottom
              messagesArea.scrollTop = messagesArea.scrollHeight;
            }
            
            // Enviar a N8N webhook
            fetch('https://loopz02.app.n8n.cloud/webhook/c15f2155-ee4c-454e-b111-812d9222803e/chat', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                chatInput: message,
                studentName: '${userProfile?.fullName || 'Estudiante'}',
                studentEmail: '${userProfile?.email || ''}',
                sectionId: '${userProfile?.sectionId || ''}',
                role: 'student'
              })
            })
            .then(response => response.json())
            .then(data => {
              // Agregar respuesta del bot
              if (messagesArea && data.output) {
                const botMessage = document.createElement('div');
                botMessage.style.cssText = \`
                  background: white;
                  padding: 16px;
                  border-radius: 12px;
                  margin-bottom: 16px;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                  border: 1px solid #e5e7eb;
                \`;
                botMessage.innerHTML = \`
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                    <span style="font-size: 20px;">🤖</span>
                    <strong style="color: #374151;">Profesor Virtual</strong>
                  </div>
                  <p style="margin: 0; color: #6b7280; line-height: 1.5;">\${data.output}</p>
                \`;
                messagesArea.appendChild(botMessage);
                messagesArea.scrollTop = messagesArea.scrollHeight;
              }
            })
            .catch(error => {
              console.error('Error enviando mensaje:', error);
              if (messagesArea) {
                const errorMessage = document.createElement('div');
                errorMessage.style.cssText = \`
                  background: #fef2f2;
                  color: #dc2626;
                  padding: 12px 16px;
                  border-radius: 12px;
                  margin-bottom: 12px;
                  border: 1px solid #fecaca;
                \`;
                errorMessage.textContent = 'Error al enviar mensaje. Por favor, intenta de nuevo.';
                messagesArea.appendChild(errorMessage);
                messagesArea.scrollTop = messagesArea.scrollHeight;
              }
            });
          }
        </script>
      `
      
      document.body.appendChild(manualChatContainer)
      console.log('✅ Interfaz de chat manual creada')
      
      // También intentar forzar la apertura del chat de N8N si existe la instancia
      if (window.n8nChatInstance) {
        setTimeout(() => {
          const newContainer = document.querySelector('[data-n8n-chat], .n8n-chat-widget, [class*="n8n-chat"]')
          if (newContainer) {
            console.log('✅ Chat de N8N detectado después del delay')
            // Remover interfaz manual si N8N funciona
            const manualInterface = document.getElementById('manual-chat-interface')
            if (manualInterface) manualInterface.remove()
            
            const element = newContainer as HTMLElement
            element.style.display = 'block'
            element.style.visibility = 'visible'
            element.style.opacity = '1'
          }
        }, 500)
      }

    } catch (error) {
      console.error('❌ Error abriendo chat:', error)
    }
  }

  // No renderizar ningún elemento visual - solo el botón de respaldo se crea dinámicamente
  return null
}
