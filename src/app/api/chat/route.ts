import { NextRequest, NextResponse } from 'next/server'

// n8n webhook URL
const N8N_WEBHOOK_URL = 'https://loopz02.app.n8n.cloud/webhook/c15f2155-ee4c-454e-b111-812d9222803e/chat'

export async function POST(request: NextRequest) {
  let requestData: any = {}
  
  try {
    requestData = await request.json()
    const { message, studentName, context } = requestData

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Mensaje requerido' },
        { status: 400 }
      )
    }

    // Enviar mensaje a n8n webhook
    console.log('🚀 Enviando a n8n:', { message, studentName, context })
    
    try {
      const payload = {
        message: message,
        studentName: studentName || 'Estudiante',
        context: context || 'Profesor de comunicación para primaria',
        timestamp: new Date().toISOString()
      }
      
      console.log('📤 Payload para n8n:', payload)
      
      const n8nResponse = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      })

      console.log('📥 Respuesta n8n status:', n8nResponse.status)

      if (!n8nResponse.ok) {
        const errorText = await n8nResponse.text()
        console.error('❌ Error n8n:', errorText)
        
        // Si es error 500, probablemente el workflow necesita configuración
        if (n8nResponse.status === 500) {
          throw new Error(`El workflow de n8n necesita configuración. Error: ${errorText}`)
        }
        
        throw new Error(`n8n webhook error: ${n8nResponse.status} - ${errorText}`)
      }

      const n8nData = await n8nResponse.json()
      console.log('✅ Datos de n8n:', n8nData)
      
      // Extraer respuesta de n8n
      const responseMessage = n8nData.response || n8nData.message || n8nData.output || n8nData.text || 'Respuesta procesada por n8n'
      
      console.log('💬 Respuesta final:', responseMessage)
      
      return NextResponse.json({
        success: true,
        message: responseMessage,
        followUp: [
          '📖 ¿Cómo mejorar mi comprensión lectora?',
          '✍️ ¿Me ayudas a escribir un texto?',
          '📝 ¿Cómo uso las mayúsculas?',
          '🗣️ ¿Cómo expresarme mejor?'
        ],
        source: 'n8n'
      })

    } catch (n8nError) {
      console.error('❌ Error con n8n webhook:', n8nError)
      
      // Fallback a respuesta local si n8n falla
      const fallbackMessage = getFallbackResponse(message, studentName)
      
      console.log('🔄 Usando fallback:', fallbackMessage)
      
      return NextResponse.json({
        success: true,
        message: fallbackMessage,
        followUp: [
          '📖 ¿Cómo mejorar mi comprensión lectora?',
          '✍️ ¿Me ayudas a escribir un texto?',
          '📝 ¿Cómo uso las mayúsculas?',
          '🗣️ ¿Cómo expresarme mejor?'
        ],
        fallback: true,
        error: n8nError instanceof Error ? n8nError.message : 'Error desconocido'
      })
    }

  } catch (error) {
    console.error('Error en API de chat:', error)
    
    // Respuesta de fallback como asistente general
    const fallbackResponse = getFallbackResponse(
      requestData.message || '',
      requestData.studentName
    )
    
    return NextResponse.json({
      success: false,
      message: fallbackResponse,
      followUp: [
        '¿Cómo funciona la plataforma?',
        '¿Puedes ayudarme con mis tareas?',
        '¿Cómo puedo mejorar mis estudios?',
        '¿Tienes consejos para aprender mejor?'
      ],
      error: error instanceof Error ? error.message : 'Error desconocido'
    })
  }
}

/**
 * Respuesta de fallback cuando SIM IA no está disponible
 */
function getFallbackResponse(userMessage: string, userName?: string): string {
  const name = userName ? ` ${userName}` : ''
  const message = userMessage?.toLowerCase() || ''

  // Respuestas generales del asistente virtual
  if (message.includes('tarea') || message.includes('actividad') || message.includes('estudio')) {
    return `¡Hola${name}! 📚 Estoy aquí para ayudarte con tus tareas y estudios. Puedo asistirte con explicaciones, resolver dudas, o darte consejos para organizar mejor tu tiempo de estudio. ¿En qué materia o tema específico necesitas ayuda? ¡Vamos a trabajar juntos! 🌟`
  }

  if (message.includes('plataforma') || message.includes('funciona') || message.includes('usar')) {
    return `¡Perfecto${name}! 💻 Te puedo ayudar a navegar por ComunicaPerú. La plataforma tiene diferentes secciones para estudiantes, profesores y administradores. Puedes acceder a tus actividades, revisar calificaciones, descargar recursos y mucho más. ¿Qué función específica te gustaría conocer? ¡Estoy aquí para guiarte! ✨`
  }

  if (message.includes('problema') || message.includes('error') || message.includes('no funciona')) {
    return `No te preocupes${name}! 🔧 Los problemas técnicos pueden ocurrir. Te sugiero: 1) Actualizar la página (F5), 2) Verificar tu conexión a internet, 3) Cerrar y abrir el navegador. Si el problema persiste, puedes contactar al soporte técnico. ¿Puedes describirme exactamente qué está pasando? 🛠️`
  }

  if (message.includes('ayuda') || message.includes('apoyo') || message.includes('necesito')) {
    return `¡Por supuesto${name}! 🤝 Estoy aquí para ayudarte con lo que necesites. Puedo asistirte con tareas académicas, explicarte cómo usar la plataforma, resolver dudas técnicas, o simplemente conversar sobre temas educativos. ¿En qué puedo apoyarte específicamente hoy? 💪`
  }

  if (message.includes('calificación') || message.includes('nota') || message.includes('evaluación')) {
    return `¡Hola${name}! 📊 Las calificaciones son importantes para tu progreso académico. En la plataforma puedes revisar tus notas, ver el progreso por unidades y entender cómo se calculan tus promedios. ¿Te gustaría que te explique cómo consultar tus calificaciones o tienes alguna duda específica sobre una evaluación? 📈`
  }

  // Respuesta general del asistente virtual
  return `¡Hola${name}! 👋 Soy tu Asistente Virtual de ComunicaPerú y estoy aquí para ayudarte con cualquier consulta. Puedo asistirte con tareas académicas, explicarte el funcionamiento de la plataforma, resolver problemas técnicos básicos, o simplemente conversar sobre temas educativos. ¿En qué puedo ayudarte hoy? ¡Estoy aquí para apoyarte! 🚀✨`
}
