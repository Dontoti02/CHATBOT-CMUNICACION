'use client'

import { useState, useCallback } from 'react'
import { UserProfile } from '@/types/user-profile'
import { isAppropriateMessage } from '@/services/sim-ai'

export interface ChatMessage {
  id: string
  text: string
  isBot: boolean
  timestamp: Date
  type?: 'text' | 'quick-reply' | 'action'
  actions?: ChatAction[]
}

export interface ChatAction {
  id: string
  label: string
  action: () => void
  icon?: string
}

export interface QuickReply {
  id: string
  text: string
  response: string
}

export function useChatbot(userProfile?: UserProfile) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      text: `¡Hola${userProfile ? ` ${userProfile.fullName.split(' ')[0]}` : ''}! 👋 Soy tu Profesor Virtual de Comunicación para Primaria, potenciado por n8n. 

🎓 **Especializado en:**
📚 Comprensión lectora y escritura
🗣️ Expresión oral y comunicación
📝 Gramática y ortografía
📖 Literatura infantil y cuentos
✍️ Redacción y composición

¿En qué tema de comunicación te gustaría que te ayude hoy? 🌟`,
      isBot: true,
      timestamp: new Date(),
      type: 'quick-reply',
      actions: [
        { id: 'reading', label: '📖 Comprensión lectora', action: () => {} },
        { id: 'writing', label: '✍️ Ayuda con redacción', action: () => {} },
        { id: 'grammar', label: '📝 Gramática y ortografía', action: () => {} },
        { id: 'literature', label: '📚 Literatura infantil', action: () => {} }
      ]
    }
  ])
  
  const [isTyping, setIsTyping] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [showSimAI, setShowSimAI] = useState(false)

  // Respuestas rápidas sugeridas para comunicación primaria
  const quickReplies: QuickReply[] = [
    { id: '1', text: '📖 ¿Cómo mejorar mi comprensión lectora?', response: 'lectura' },
    { id: '2', text: '✍️ ¿Me ayudas a escribir un texto?', response: 'escritura' },
    { id: '3', text: '📝 ¿Cómo uso las mayúsculas?', response: 'ortografia' },
    { id: '4', text: '🗣️ ¿Cómo expresarme mejor?', response: 'expresion' },
    { id: '5', text: '📚 ¿Qué significa esta palabra?', response: 'vocabulario' },
    { id: '6', text: '📖 ¿Me cuentas un cuento?', response: 'literatura' }
  ]

  const generateBotResponse = useCallback(async (userMessage: string): Promise<{ text: string; followUp?: string[] }> => {
    // Validar que el mensaje sea apropiado
    if (!isAppropriateMessage(userMessage)) {
      return {
        text: '🌟 Recuerda usar palabras amables y respetuosas. Como profesor, me gusta que nos comuniquemos de manera positiva. ¿Podrías reformular tu pregunta de una manera más cordial? ¡Estoy aquí para ayudarte! 😊',
        followUp: ['📖 ¿Cómo mejorar mi comprensión lectora?', '✍️ ¿Me ayudas a escribir un texto?', '📝 ¿Cómo uso las mayúsculas?']
      }
    }

    try {
      // Llamar a la API local
      const userName = userProfile?.fullName.split(' ')[0]
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          studentName: userName,
          context: 'Profesor de comunicación para primaria'
        })
      })

      const data = await response.json()
      
      return {
        text: data.message || 'Lo siento, no pude procesar tu mensaje.',
        followUp: data.followUp || ['📖 ¿Cómo mejorar mi comprensión lectora?', '✍️ ¿Me ayudas a escribir un texto?', '📝 ¿Cómo uso las mayúsculas?']
      }
    } catch (error) {
      console.error('Error al generar respuesta:', error)
      
      // Respuesta de fallback local
      return {
        text: `¡Hola! 👋 Soy tu Profesor de Comunicación y estoy aquí para ayudarte con tus estudios de comunicación. Puedo ayudarte con lectura, escritura, gramática y ortografía. ¿En qué tema te gustaría que te apoye? 📚✨`,
        followUp: ['📖 ¿Cómo mejorar mi comprensión lectora?', '✍️ ¿Me ayudas a escribir un texto?', '📝 ¿Cómo uso las mayúsculas?']
      }
    }
  }, [userProfile])

  const sendMessage = useCallback(async (text: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text,
      isBot: false,
      timestamp: new Date(),
      type: 'text'
    }

    setMessages(prev => [...prev, userMessage])
    setIsTyping(true)

    // Generar respuesta con n8n
    setTimeout(async () => {
      try {
        const botResponse = await generateBotResponse(text)
        const botMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: botResponse.text,
          isBot: true,
          timestamp: new Date(),
          type: 'text',
          actions: botResponse.followUp?.map((followUp: string, index: number) => ({
            id: `followup-${index}`,
            label: followUp,
            action: () => sendMessage(followUp)
          }))
        }

        setMessages(prev => [...prev, botMessage])
        setIsTyping(false)
      } catch (error) {
        console.error('Error al generar respuesta:', error)
        const fallbackMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: '¡Hola! 👋 Soy tu profesor de comunicación. Parece que tengo un pequeño problema técnico, pero estoy aquí para ayudarte. ¿En qué tema de comunicación te gustaría que te apoye? 📚✨',
          isBot: true,
          timestamp: new Date(),
          type: 'text'
        }
        setMessages(prev => [...prev, fallbackMessage])
        setIsTyping(false)
      }
    }, 1500 + Math.random() * 1000) // 1.5-2.5 segundos para simular pensamiento del profesor
  }, [generateBotResponse])

  const sendQuickReply = useCallback((replyId: string) => {
    const reply = quickReplies.find(r => r.id === replyId)
    if (reply) {
      sendMessage(reply.text)
    }
  }, [sendMessage])

  const clearChat = useCallback(() => {
    setMessages([
      {
        id: '1',
        text: `¡Hola${userProfile ? ` ${userProfile.fullName.split(' ')[0]}` : ''}! 👋 Soy tu Profesor Virtual de Comunicación para Primaria, potenciado por n8n. 

🎓 **Especializado en:**
📚 Comprensión lectora y escritura
🗣️ Expresión oral y comunicación
📝 Gramática y ortografía
📖 Literatura infantil y cuentos
✍️ Redacción y composición

¿En qué tema de comunicación te gustaría que te ayude hoy? 🌟`,
        isBot: true,
        timestamp: new Date(),
        type: 'quick-reply',
        actions: [
          { id: 'platform', label: '💻 ¿Cómo funciona la plataforma?', action: () => {} },
          { id: 'homework', label: '📚 Ayuda con tareas', action: () => {} },
          { id: 'grades', label: '📊 Consultar calificaciones', action: () => {} },
          { id: 'simia', label: '⚡ Usar SIM.ai ChattyIA', action: () => {} }
        ]
      }
    ])
  }, [userProfile])

  const toggleChat = useCallback(() => {
    setIsOpen(prev => !prev)
  }, [])

  return {
    messages,
    isTyping,
    isOpen,
    showSimAI,
    quickReplies,
    sendMessage,
    sendQuickReply,
    clearChat,
    toggleChat,
    setIsOpen,
    setShowSimAI
  }
}
