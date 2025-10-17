// Respuestas inteligentes del chatbot para estudiantes

export interface ChatbotResponse {
  keywords: string[]
  response: string
  category: 'academic' | 'technical' | 'navigation' | 'general'
  followUp?: string[]
}

export const chatbotResponses: ChatbotResponse[] = [
  // Saludos y cortesía
  {
    keywords: ['hola', 'buenos días', 'buenas tardes', 'buenas noches', 'hi', 'hello'],
    response: '¡Hola! 👋 Me alegra verte por aquí. Soy tu asistente virtual y estoy aquí para ayudarte con todo lo relacionado a tus estudios. ¿En qué puedo asistirte hoy?',
    category: 'general',
    followUp: ['Ver mis actividades pendientes', 'Consultar mis calificaciones', 'Ayuda con la plataforma']
  },
  
  // Actividades académicas
  {
    keywords: ['actividades', 'tareas', 'trabajos', 'asignaciones', 'deberes'],
    response: '📚 Para ver tus actividades puedes:\n\n• Ir a "Actividades" en el menú principal\n• Revisar tu dashboard donde aparecen las pendientes\n• Filtrar por fecha de entrega o estado\n\n¿Te ayudo con alguna actividad específica?',
    category: 'academic',
    followUp: ['¿Cómo entrego una tarea?', '¿Dónde veo las fechas límite?', 'Actividades vencidas']
  },
  
  {
    keywords: ['entregar', 'subir tarea', 'enviar trabajo', 'submission'],
    response: '📤 Para entregar una tarea:\n\n1. Ve a la actividad específica\n2. Haz clic en "Entregar Tarea"\n3. Escribe tu comentario (opcional)\n4. Adjunta archivos si es necesario\n5. Haz clic en "Enviar Entrega"\n\n¡Recuerda revisar antes de enviar!',
    category: 'academic',
    followUp: ['¿Qué formatos de archivo puedo subir?', '¿Puedo editar mi entrega?', 'Problemas al subir archivos']
  },
  
  // Calificaciones
  {
    keywords: ['calificaciones', 'notas', 'puntuación', 'grades', 'promedio'],
    response: '📊 Tus calificaciones están disponibles en:\n\n• Dashboard principal (resumen)\n• Sección "Calificaciones" del menú\n• Dentro de cada actividad entregada\n\nTu promedio se calcula automáticamente según el peso de cada unidad.',
    category: 'academic',
    followUp: ['¿Cómo se calcula mi promedio?', '¿Cuándo se publican las notas?', 'Mi calificación parece incorrecta']
  },
  
  {
    keywords: ['promedio', 'nota final', 'cálculo notas', 'ponderado'],
    response: '🧮 Tu promedio se calcula así:\n\n• Cada unidad tiene un peso específico\n• Se multiplica tu nota por el peso de la unidad\n• Se suman todos los resultados\n• Se divide entre la suma de los pesos\n\nPuedes ver el detalle en tu sección de calificaciones.',
    category: 'academic',
    followUp: ['¿Qué peso tiene cada unidad?', 'Ver mis calificaciones detalladas', '¿Cuál es la nota mínima para aprobar?']
  },
  
  // Recursos y materiales
  {
    keywords: ['recursos', 'materiales', 'archivos', 'documentos', 'pdfs'],
    response: '📁 Los recursos están organizados por unidades:\n\n• Ve a "Recursos" en el menú\n• Selecciona la unidad que necesitas\n• Descarga PDFs, videos y enlaces\n• Algunos recursos requieren completar actividades previas',
    category: 'academic',
    followUp: ['No puedo descargar un archivo', '¿Hay recursos adicionales?', 'Recursos por unidad']
  },
  
  {
    keywords: ['descargar', 'download', 'bajar archivo', 'guardar'],
    response: '⬇️ Para descargar recursos:\n\n1. Haz clic en el archivo deseado\n2. Selecciona "Descargar"\n3. Elige la ubicación en tu dispositivo\n4. Espera a que termine la descarga\n\n💡 Tip: Verifica tu conexión a internet si la descarga es lenta.',
    category: 'technical',
    followUp: ['La descarga no funciona', '¿Puedo ver archivos sin descargar?', 'Problemas de conexión']
  },
  
  // Navegación y uso de la plataforma
  {
    keywords: ['como usar', 'navegación', 'menú', 'plataforma', 'interfaz'],
    response: '🧭 Guía rápida de la plataforma:\n\n• **Dashboard**: Resumen general y estadísticas\n• **Actividades**: Tareas pendientes y completadas\n• **Recursos**: Materiales de estudio por unidad\n• **Calificaciones**: Tus notas y promedio\n• **Perfil**: Configuración personal',
    category: 'navigation',
    followUp: ['¿Cómo cambio mi perfil?', 'Atajos de teclado', 'Personalizar dashboard']
  },
  
  {
    keywords: ['perfil', 'configuración', 'datos personales', 'contraseña'],
    response: '👤 Para gestionar tu perfil:\n\n• Haz clic en tu nombre (esquina superior derecha)\n• Selecciona "Perfil" o "Configuración"\n• Actualiza tus datos personales\n• Cambia tu foto de perfil\n\n⚠️ Para cambiar contraseña, contacta a tu profesor.',
    category: 'navigation',
    followUp: ['¿Cómo cambio mi foto?', 'Actualizar información personal', 'Problemas con mi cuenta']
  },
  
  // Fechas y horarios
  {
    keywords: ['fechas', 'calendario', 'horarios', 'vencimiento', 'deadline'],
    response: '📅 Para ver fechas importantes:\n\n• Dashboard: Próximas fechas límite\n• Cada actividad muestra su fecha de vencimiento\n• Calendario integrado con todas las fechas\n• Notificaciones automáticas antes del vencimiento',
    category: 'academic',
    followUp: ['¿Puedo entregar después de la fecha?', 'Configurar recordatorios', 'Actividades vencidas']
  },
  
  {
    keywords: ['vencido', 'tarde', 'retrasado', 'fecha pasada'],
    response: '⏰ Si una actividad está vencida:\n\n• Aparecerá marcada en rojo\n• Aún puedes intentar entregarla\n• Tu profesor decidirá si la acepta\n• Puede haber penalización en la nota\n\n💡 Consejo: Comunícate con tu profesor para explicar la situación.',
    category: 'academic',
    followUp: ['¿Cómo contacto a mi profesor?', 'Política de entregas tardías', 'Solicitar extensión']
  },
  
  // Problemas técnicos
  {
    keywords: ['no funciona', 'error', 'problema', 'bug', 'falla'],
    response: '🔧 Si encuentras problemas técnicos:\n\n1. **Refresca la página** (F5 o Ctrl+R)\n2. **Verifica tu conexión** a internet\n3. **Cierra otras pestañas** para liberar memoria\n4. **Prueba en modo incógnito**\n5. **Contacta soporte** si persiste',
    category: 'technical',
    followUp: ['La página va muy lenta', 'No puedo iniciar sesión', 'Error al subir archivos']
  },
  
  {
    keywords: ['lento', 'carga', 'velocidad', 'demora', 'tarda'],
    response: '🐌 Para mejorar la velocidad:\n\n• **Verifica tu conexión** a internet\n• **Cierra pestañas** innecesarias del navegador\n• **Limpia el caché** del navegador\n• **Usa Chrome o Firefox** actualizados\n• **Evita horas pico** si es posible',
    category: 'technical',
    followUp: ['¿Cómo limpio el caché?', 'Navegadores recomendados', 'Problemas de conexión']
  },
  
  {
    keywords: ['archivo', 'subir', 'upload', 'adjuntar', 'formato'],
    response: '📎 Formatos de archivo permitidos:\n\n• **Documentos**: PDF, DOC, DOCX\n• **Presentaciones**: PPT, PPTX\n• **Tamaño máximo**: 50MB por archivo\n• **Múltiples archivos**: Sí, puedes subir varios\n\n⚠️ Si tienes problemas, verifica el formato y tamaño.',
    category: 'technical',
    followUp: ['Mi archivo es muy grande', 'Formatos no permitidos', 'Error al subir']
  },
  
  // Comunicación con profesores
  {
    keywords: ['profesor', 'docente', 'maestro', 'contactar', 'preguntar'],
    response: '👨‍🏫 Para contactar a tu profesor:\n\n• **Comentarios** en las actividades\n• **Mensajes** a través de la plataforma\n• **Email** (si está disponible en su perfil)\n• **Horarios de consulta** publicados\n\n💡 Sé específico en tus consultas para obtener mejor ayuda.',
    category: 'general',
    followUp: ['¿Cuándo responde el profesor?', 'Horarios de atención', 'Consultas académicas']
  },
  
  // Dudas académicas
  {
    keywords: ['duda', 'pregunta', 'no entiendo', 'ayuda', 'explicación'],
    response: '🤔 Para resolver dudas académicas:\n\n1. **Revisa los recursos** de la unidad correspondiente\n2. **Consulta ejemplos** en actividades similares\n3. **Pregunta a compañeros** en foros de discusión\n4. **Contacta al profesor** para dudas específicas\n5. **Usa este chat** para dudas sobre la plataforma',
    category: 'academic',
    followUp: ['¿Hay foros de estudiantes?', 'Recursos adicionales', 'Contactar al profesor']
  },
  
  // Agradecimientos
  {
    keywords: ['gracias', 'thank you', 'perfecto', 'excelente', 'genial'],
    response: '¡De nada! 😊 Me alegra poder ayudarte. Recuerda que estoy aquí 24/7 para cualquier consulta sobre tus estudios o la plataforma.\n\n¿Hay algo más en lo que pueda asistirte?',
    category: 'general',
    followUp: ['Más consejos de estudio', 'Funciones de la plataforma', 'Cerrar chat']
  }
]

// Función para encontrar la mejor respuesta
export function findBestResponse(userMessage: string): ChatbotResponse | null {
  const message = userMessage.toLowerCase().trim()
  
  // Buscar coincidencia exacta primero
  for (const response of chatbotResponses) {
    if (response.keywords.some(keyword => message === keyword)) {
      return response
    }
  }
  
  // Buscar coincidencias parciales
  for (const response of chatbotResponses) {
    if (response.keywords.some(keyword => 
      message.includes(keyword) || keyword.includes(message)
    )) {
      return response
    }
  }
  
  return null
}

// Respuesta por defecto cuando no se encuentra coincidencia
export const defaultResponse: ChatbotResponse = {
  keywords: ['default'],
  response: '🤔 No estoy seguro de cómo responder a eso. Puedo ayudarte con:\n\n📚 **Actividades y tareas**\n📊 **Calificaciones y notas**\n📁 **Recursos de estudio**\n🔧 **Problemas técnicos**\n📅 **Fechas importantes**\n\n¿Sobre qué te gustaría saber más?',
  category: 'general',
  followUp: ['Ver mis actividades', 'Consultar calificaciones', 'Ayuda técnica', 'Recursos de estudio']
}
