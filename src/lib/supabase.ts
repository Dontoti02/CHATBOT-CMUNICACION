import { createClient } from '@supabase/supabase-js'

// Configuración de Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://enipnlbzguhqzeiacebj.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVuaXBubGJ6Z3VocXplaWFjZWJqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA2MzUzMjUsImV4cCI6MjA3NjIxMTMyNX0.slH_ccjkvwwtp2aKpIuPUG5ZRfIw990T3VDL3xNUtn0'

// Crear cliente de Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Configuración del bucket
export const STORAGE_BUCKET = 'archives'

// Tipos de archivos permitidos
export const ALLOWED_FILE_TYPES = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.ms-powerpoint': '.ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
}

// Tamaño máximo de archivo (50MB)
export const MAX_FILE_SIZE = 50 * 1024 * 1024

/**
 * Sube un archivo al storage de Supabase
 * @param file - Archivo a subir
 * @param path - Ruta donde guardar el archivo (opcional)
 * @returns Promise con la URL pública del archivo o error
 */
export async function uploadFile(file: File, path?: string): Promise<{ url?: string; error?: string }> {
  try {
    // Validar tipo de archivo
    if (!ALLOWED_FILE_TYPES[file.type as keyof typeof ALLOWED_FILE_TYPES]) {
      return { error: 'Tipo de archivo no permitido. Solo se permiten PDF, Word y PowerPoint.' }
    }

    // Validar tamaño
    if (file.size > MAX_FILE_SIZE) {
      return { error: 'El archivo es demasiado grande. Máximo 50MB.' }
    }

    // Generar nombre único para el archivo
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    const fileExtension = ALLOWED_FILE_TYPES[file.type as keyof typeof ALLOWED_FILE_TYPES]
    const fileName = `${timestamp}_${randomString}${fileExtension}`
    
    // Usar path personalizado o generar uno por defecto
    const filePath = path ? `${path}/${fileName}` : `uploads/${fileName}`

    // Subir archivo
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) {
      console.error('Error uploading file:', error)
      return { error: `Error al subir archivo: ${error.message}` }
    }

    // Obtener URL pública
    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(data.path)

    return { url: urlData.publicUrl }

  } catch (error) {
    console.error('Unexpected error:', error)
    return { error: 'Error inesperado al subir el archivo' }
  }
}

/**
 * Elimina un archivo del storage de Supabase
 * @param filePath - Ruta del archivo a eliminar
 * @returns Promise con resultado de la eliminación
 */
export async function deleteFile(filePath: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([filePath])

    if (error) {
      console.error('Error deleting file:', error)
      return { success: false, error: `Error al eliminar archivo: ${error.message}` }
    }

    return { success: true }

  } catch (error) {
    console.error('Unexpected error:', error)
    return { success: false, error: 'Error inesperado al eliminar el archivo' }
  }
}

/**
 * Lista archivos en una carpeta específica
 * @param folder - Carpeta a listar (opcional)
 * @returns Promise con lista de archivos
 */
export async function listFiles(folder?: string): Promise<{ files?: any[]; error?: string }> {
  try {
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .list(folder || '', {
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' }
      })

    if (error) {
      console.error('Error listing files:', error)
      return { error: `Error al listar archivos: ${error.message}` }
    }

    return { files: data }

  } catch (error) {
    console.error('Unexpected error:', error)
    return { error: 'Error inesperado al listar archivos' }
  }
}

/**
 * Obtiene la URL de descarga de un archivo
 * @param filePath - Ruta del archivo
 * @returns URL de descarga
 */
export function getFileUrl(filePath: string): string {
  const { data } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(filePath)
  
  return data.publicUrl
}

/**
 * Obtiene información de un archivo
 * @param filePath - Ruta del archivo
 * @returns Promise con información del archivo
 */
export async function getFileInfo(filePath: string): Promise<{ info?: any; error?: string }> {
  try {
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .list('', {
        search: filePath
      })

    if (error) {
      console.error('Error getting file info:', error)
      return { error: `Error al obtener información del archivo: ${error.message}` }
    }

    const fileInfo = data?.find(file => file.name === filePath.split('/').pop())
    return { info: fileInfo }

  } catch (error) {
    console.error('Unexpected error:', error)
    return { error: 'Error inesperado al obtener información del archivo' }
  }
}
