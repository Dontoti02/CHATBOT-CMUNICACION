'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent } from '@/components/ui/card'
import { useFileUpload, useFileInfo } from '@/hooks/use-file-upload'
import { ALLOWED_FILE_TYPES } from '@/lib/supabase'
import { 
  Upload, 
  File, 
  X, 
  CheckCircle, 
  AlertCircle, 
  FileText, 
  Download,
  Trash2
} from 'lucide-react'

interface FileUploadSupabaseProps {
  onFileUploaded?: (url: string, fileName: string) => void
  onFileDeleted?: () => void
  maxFiles?: number
  path?: string
  className?: string
  accept?: string
  disabled?: boolean
}

export function FileUploadSupabase({
  onFileUploaded,
  onFileDeleted,
  maxFiles = 1,
  path,
  className = '',
  accept,
  disabled = false
}: FileUploadSupabaseProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadedFiles, setUploadedFiles] = useState<Array<{
    name: string
    url: string
    size: number
    type: string
  }>>([])

  const { 
    uploadState, 
    uploadFileToSupabase, 
    deleteFileFromSupabase, 
    resetUploadState, 
    validateFile 
  } = useFileUpload()

  const { getFileSize, getFileType } = useFileInfo()

  const handleFileSelect = () => {
    if (disabled) return
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    const file = files[0] // Solo tomamos el primer archivo por ahora

    // Validar archivo
    const validation = validateFile(file)
    if (!validation.isValid) {
      return
    }

    // Verificar límite de archivos
    if (uploadedFiles.length >= maxFiles) {
      return
    }

    // Subir archivo
    const uploadedUrl = await uploadFileToSupabase(file, path)
    
    if (uploadedUrl) {
      const newFile = {
        name: file.name,
        url: uploadedUrl,
        size: file.size,
        type: file.type
      }

      setUploadedFiles(prev => [...prev, newFile])
      onFileUploaded?.(uploadedUrl, file.name)
    }

    // Limpiar input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDeleteFile = async (index: number) => {
    const file = uploadedFiles[index]
    if (!file) return

    // Extraer path del archivo de la URL
    const urlParts = file.url.split('/')
    const fileName = urlParts[urlParts.length - 1]
    const filePath = path ? `${path}/${fileName}` : `uploads/${fileName}`

    const success = await deleteFileFromSupabase(filePath)
    
    if (success) {
      setUploadedFiles(prev => prev.filter((_, i) => i !== index))
      onFileDeleted?.()
    }
  }

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) {
      return <FileText className="w-8 h-8 text-red-500" />
    } else if (type.includes('word') || type.includes('document')) {
      return <FileText className="w-8 h-8 text-blue-500" />
    } else if (type.includes('presentation') || type.includes('powerpoint')) {
      return <FileText className="w-8 h-8 text-orange-500" />
    }
    return <File className="w-8 h-8 text-gray-500" />
  }

  const acceptedTypes = accept || Object.keys(ALLOWED_FILE_TYPES).join(',')

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Área de subida */}
      <Card className={`border-2 border-dashed transition-colors ${
        disabled ? 'border-gray-200 bg-gray-50' : 'border-gray-300 hover:border-gray-400'
      }`}>
        <CardContent className="p-6">
          <div className="text-center">
            <Upload className={`mx-auto h-12 w-12 mb-4 ${
              disabled ? 'text-gray-300' : 'text-gray-400'
            }`} />
            
            <div className="space-y-2">
              <p className={`text-lg font-medium ${
                disabled ? 'text-gray-400' : 'text-gray-700'
              }`}>
                {uploadedFiles.length >= maxFiles 
                  ? `Máximo ${maxFiles} archivo${maxFiles > 1 ? 's' : ''} permitido${maxFiles > 1 ? 's' : ''}`
                  : 'Arrastra archivos aquí o haz clic para seleccionar'
                }
              </p>
              
              <p className="text-sm text-gray-500">
                Formatos permitidos: PDF, Word (.doc, .docx), PowerPoint (.ppt, .pptx)
              </p>
              
              <p className="text-xs text-gray-400">
                Tamaño máximo: 50MB por archivo
              </p>
            </div>

            <Button
              onClick={handleFileSelect}
              disabled={disabled || uploadedFiles.length >= maxFiles || uploadState.isUploading}
              className="mt-4"
              variant="outline"
            >
              <Upload className="w-4 h-4 mr-2" />
              Seleccionar Archivo
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Input oculto */}
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes}
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />

      {/* Progreso de subida */}
      {uploadState.isUploading && (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Subiendo archivo...</span>
                <span className="text-sm text-gray-500">{uploadState.progress}%</span>
              </div>
              <Progress value={uploadState.progress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error */}
      {uploadState.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{uploadState.error}</AlertDescription>
        </Alert>
      )}

      {/* Archivos subidos */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">
            Archivos subidos ({uploadedFiles.length})
          </h4>
          
          {uploadedFiles.map((file, index) => (
            <Card key={index} className="border border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getFileIcon(file.type)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {getFileType(file.name)} • {getFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(file.url, '_blank')}
                      className="h-8 w-8 p-0"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteFile(index)}
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                      disabled={disabled}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Información adicional */}
      <div className="text-xs text-gray-500 space-y-1">
        <p>• Los archivos se almacenan de forma segura en Supabase Storage</p>
        <p>• Puedes descargar o eliminar archivos en cualquier momento</p>
        <p>• Los enlaces de descarga son públicos pero únicos</p>
      </div>
    </div>
  )
}
