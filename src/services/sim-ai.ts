// Funciones básicas para el chatbot local

/**
 * Respuesta de fallback cuando SIM IA no está disponible
 */
function getFallbackTeacherResponse(userMessage: string, studentName?: string): string {
  const name = studentName ? ` ${studentName}` : ''
  const message = userMessage.toLowerCase()

  // Respuestas específicas de comunicación para primaria
  if (message.includes('tarea') || message.includes('actividad')) {
    return `¡Hola${name}! 📚 Me alegra que quieras hacer tu tarea. Para las actividades de comunicación, recuerda leer con atención las instrucciones. Si tienes dudas sobre alguna palabra, puedes buscarla en el diccionario. ¿En qué parte específica necesitas ayuda? ¡Estoy aquí para apoyarte! 🌟`
  }

  if (message.includes('leer') || message.includes('lectura')) {
    return `¡Excelente${name}! 📖 La lectura es muy importante para mejorar nuestra comunicación. Te recomiendo leer despacio, pronunciar bien cada palabra y pensar en lo que significa el texto. ¿Qué tipo de texto estás leyendo? ¿Un cuento, una noticia, o algo más? ¡Me encanta ayudarte con la lectura! ✨`
  }

  if (message.includes('escribir') || message.includes('redactar')) {
    return `¡Qué bueno${name}! ✏️ Escribir es una habilidad muy valiosa. Recuerda empezar con una idea clara, usar mayúsculas al inicio y punto al final. También es importante revisar tu texto cuando termines. ¿Qué tipo de texto quieres escribir? ¿Una carta, un cuento, o una descripción? ¡Vamos a crear algo hermoso juntos! 💡`
  }

  if (message.includes('gramática') || message.includes('sustantivo') || message.includes('verbo')) {
    return `¡Muy bien${name}! 📝 La gramática nos ayuda a comunicarnos mejor. Los sustantivos son las palabras que nombran personas, animales o cosas (como "niño", "perro", "mesa"). Los verbos son las acciones (como "correr", "saltar", "estudiar"). ¿Quieres que practiquemos identificando estas palabras en una oración? ¡Será divertido! 🎯`
  }

  if (message.includes('ortografía') || message.includes('escribo mal')) {
    return `No te preocupes${name}! 🌟 Todos estamos aprendiendo a escribir correctamente. La ortografía mejora con la práctica. Te sugiero leer mucho, escribir en un cuaderno especial y revisar las palabras que te cuestan trabajo. ¿Hay alguna palabra específica que te da dificultad? ¡Juntos la vamos a dominar! 💪`
  }

  // Respuesta general del profesor de comunicación
  return `¡Hola${name}! 👋 Soy tu profesor virtual de comunicación y estoy aquí para ayudarte a mejorar tu expresión oral y escrita. Puedo ayudarte con tareas, lectura, escritura, gramática y ortografía. ¿En qué tema de comunicación te gustaría que te apoye hoy? ¡Recuerda que cada pregunta es una oportunidad para aprender algo nuevo! 📚✨`
}


/**
 * Valida si el mensaje es apropiado para un contexto educativo
 */
export function isAppropriateMessage(message: string): boolean {
  const inappropriateWords = ['malo', 'tonto', 'odio', 'feo']
  const lowerMessage = message.toLowerCase()
  
  return !inappropriateWords.some(word => lowerMessage.includes(word))
}
