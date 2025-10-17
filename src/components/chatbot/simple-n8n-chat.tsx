'use client'

import { useEffect } from 'react'
import '@n8n/chat/style.css'
import { createChat } from '@n8n/chat'

interface SimpleN8NChatProps {
  userProfile?: {
    fullName?: string
    email?: string
    sectionId?: string
  }
}

export const SimpleN8NChat = ({ userProfile }: SimpleN8NChatProps) => {
  useEffect(() => {
    console.log('🚀 Inicializando N8N Chat Simple...')
    
    try {
      // Configuración simple y directa como en el ejemplo
      const chatInstance = createChat({
        webhookUrl: 'https://loopz02.app.n8n.cloud/webhook/c15f2155-ee4c-454e-b111-812d9222803e/chat',
        mode: 'window',
        showWelcomeScreen: true,
        metadata: {
          studentName: userProfile?.fullName || 'Estudiante',
          studentEmail: userProfile?.email || '',
          sectionId: userProfile?.sectionId || ''
        }
      })

      // Hacer accesible globalmente
      window.n8nChatInstance = chatInstance
      
      console.log('✅ N8N Chat Simple inicializado:', chatInstance)
      
      // Verificar después de 1 segundo
      setTimeout(() => {
        if (window.n8nChatInstance) {
          console.log('✅ N8N Chat confirmado después de delay')
          
          // Intentar abrir automáticamente para probar
          if (typeof window.n8nChatInstance.open === 'function') {
            console.log('🎯 Método open() disponible')
          }
          if (typeof window.n8nChatInstance.show === 'function') {
            console.log('🎯 Método show() disponible')
          }
          if (typeof window.n8nChatInstance.toggle === 'function') {
            console.log('🎯 Método toggle() disponible')
          }
        }
      }, 1000)
      
    } catch (error) {
      console.error('❌ Error inicializando N8N Chat Simple:', error)
    }
  }, [userProfile])

  return null // No renderiza nada, solo inicializa N8N
}

// Declarar tipos globales
declare global {
  interface Window {
    n8nChatInstance?: any
  }
}
