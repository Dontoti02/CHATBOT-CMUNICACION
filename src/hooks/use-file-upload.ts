import { useState } from 'react'
import { uploadFile, deleteFile, ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from '@/lib/supabase'

export interface FileUploadState {
  isUploading: boolean
  progress: number
  error: string | null
  uploadedUrl: string | null
}

export interface UseFileUploadReturn {
  uploadState: FileUploadState
  uploadFileToSupabase: (file: File, path?: string) => Promise<string | null>
  deleteFileFromSupabase: (filePath: string) => Promise<boolean>
  resetUploadState: () => void
  validateFile: (file: File) => { isValid: boolean; error?: string }
}

export function useFileUpload(): UseFileUploadReturn {
  const [uploadState, setUploadState] = useState<FileUploadState>({
    isUploading: false,
    progress: 0,
    error: null,
    uploadedUrl: null,
  })

  const resetUploadState = () => {
    setUploadState({
      isUploading: false,
      progress: 0,
      error: null,
      uploadedUrl: null,
    })
  }

  const validateFile = (file: File): { isValid: boolean; error?: string } => {
    // Validar tipo de archivo
    if (!ALLOWED_FILE_TYPES[file.type as keyof typeof ALLOWED_FILE_TYPES]) {
      return {
        isValid: false,
        error: 'Tipo de archivo no permitido. Solo se permiten archivos PDF, Word (.doc, .docx) y PowerPoint (.ppt, .pptx).'
      }
    }

    // Validar tamaño
    if (file.size > MAX_FILE_SIZE) {
      const maxSizeMB = MAX_FILE_SIZE / (1024 * 1024)
      return {
        isValid: false,
        error: `El archivo es demasiado grande. El tamaño máximo permitido es ${maxSizeMB}MB.`
      }
    }

    // Validar que el archivo no esté vacío
    if (file.size === 0) {
      return {
        isValid: false,
        error: 'El archivo está vacío.'
      }
    }

    return { isValid: true }
  }

  const uploadFileToSupabase = async (file: File, path?: string): Promise<string | null> => {
    // Validar archivo antes de subir
    const validation = validateFile(file)
    if (!validation.isValid) {
      setUploadState(prev => ({
        ...prev,
        error: validation.error || 'Archivo no válido',
        isUploading: false
      }))
      return null
    }

    setUploadState(prev => ({
      ...prev,
      isUploading: true,
      progress: 0,
      error: null,
      uploadedUrl: null,
    }))

    try {
      // Simular progreso (Supabase no proporciona progreso real)
      const progressInterval = setInterval(() => {
        setUploadState(prev => ({
          ...prev,
          progress: Math.min(prev.progress + 10, 90)
        }))
      }, 200)

      const result = await uploadFile(file, path)

      clearInterval(progressInterval)

      if (result.error) {
        setUploadState(prev => ({
          ...prev,
          isUploading: false,
          progress: 0,
          error: result.error || 'Error al subir archivo',
        }))
        return null
      }

      setUploadState(prev => ({
        ...prev,
        isUploading: false,
        progress: 100,
        error: null,
        uploadedUrl: result.url || null,
      }))

      return result.url || null

    } catch (error) {
      setUploadState(prev => ({
        ...prev,
        isUploading: false,
        progress: 0,
        error: 'Error inesperado al subir el archivo',
      }))
      return null
    }
  }

  const deleteFileFromSupabase = async (filePath: string): Promise<boolean> => {
    try {
      const result = await deleteFile(filePath)
      
      if (!result.success) {
        setUploadState(prev => ({
          ...prev,
          error: result.error || 'Error al eliminar archivo'
        }))
        return false
      }

      // Limpiar estado si el archivo eliminado era el actual
      if (uploadState.uploadedUrl?.includes(filePath)) {
        resetUploadState()
      }

      return true

    } catch (error) {
      setUploadState(prev => ({
        ...prev,
        error: 'Error inesperado al eliminar el archivo'
      }))
      return false
    }
  }

  return {
    uploadState,
    uploadFileToSupabase,
    deleteFileFromSupabase,
    resetUploadState,
    validateFile,
  }
}

// Hook para obtener información de archivos subidos
export function useFileInfo() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileType = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toLowerCase()
    
    switch (extension) {
      case 'pdf':
        return 'PDF'
      case 'doc':
      case 'docx':
        return 'Word'
      case 'ppt':
      case 'pptx':
        return 'PowerPoint'
      default:
        return 'Desconocido'
    }
  }

  return {
    isLoading,
    error,
    getFileSize,
    getFileType,
  }
}
