'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { useGrades } from '@/hooks/use-grades'
import { UserProfile } from '@/types/user-profile'
import { 
  Plus, 
  Edit, 
  Trash2, 
  GraduationCap, 
  Award, 
  TrendingUp,
  BookOpen,
  Users,
  Calculator
} from 'lucide-react'
import { 
  getGradeColor, 
  getGradeLabel, 
  GRADE_CONFIG,
  UnitInput,
  GradeInput
} from '@/types/grades'

interface GradesManagerProps {
  sectionId: string
  userProfile: UserProfile
}

export function GradesManager({ sectionId, userProfile }: GradesManagerProps) {
  const { 
    units, 
    studentGrades, 
    loading, 
    error, 
    createUnit, 
    updateUnit, 
    deleteUnit, 
    saveGrade,
    clearError 
  } = useGrades(sectionId)

  const { toast } = useToast()
  
  const [isUnitDialogOpen, setIsUnitDialogOpen] = useState(false)
  const [isGradeDialogOpen, setIsGradeDialogOpen] = useState(false)
  const [editingUnit, setEditingUnit] = useState<any>(null)
  const [selectedStudent, setSelectedStudent] = useState<any>(null)
  const [selectedUnit, setSelectedUnit] = useState<any>(null)

  // Estados para formularios
  const [unitForm, setUnitForm] = useState<UnitInput>({
    name: '',
    description: '',
    weight: 0.25,
    order: 1
  })

  const [gradeForm, setGradeForm] = useState<GradeInput>({
    studentId: '',
    unitId: '',
    score: 0,
    maxScore: 20,
    comments: '',
    gradeType: 'unit'
  })

  // Manejar creación/edición de unidades
  const handleUnitSubmit = async () => {
    try {
      if (editingUnit) {
        const success = await updateUnit(editingUnit.id, unitForm)
        if (success) {
          toast({ title: 'Unidad actualizada correctamente' })
          setIsUnitDialogOpen(false)
          setEditingUnit(null)
        }
      } else {
        const unitId = await createUnit(unitForm)
        if (unitId) {
          toast({ title: 'Unidad creada correctamente' })
          setIsUnitDialogOpen(false)
        }
      }
      
      // Resetear formulario
      setUnitForm({
        name: '',
        description: '',
        weight: 0.25,
        order: units.length + 1
      })
    } catch (error) {
      toast({ 
        variant: 'destructive', 
        title: 'Error', 
        description: 'No se pudo guardar la unidad' 
      })
    }
  }

  // Manejar asignación de calificaciones
  const handleGradeSubmit = async () => {
    try {
      const gradeId = await saveGrade(gradeForm, userProfile.uid)
      if (gradeId) {
        toast({ title: 'Calificación guardada correctamente' })
        setIsGradeDialogOpen(false)
        setSelectedStudent(null)
        setSelectedUnit(null)
      }
      
      // Resetear formulario
      setGradeForm({
        studentId: '',
        unitId: '',
        score: 0,
        maxScore: 20,
        comments: '',
        gradeType: 'unit'
      })
    } catch (error) {
      toast({ 
        variant: 'destructive', 
        title: 'Error', 
        description: 'No se pudo guardar la calificación' 
      })
    }
  }

  // Abrir diálogo para editar unidad
  const openEditUnit = (unit: any) => {
    setEditingUnit(unit)
    setUnitForm({
      name: unit.name,
      description: unit.description || '',
      weight: unit.weight,
      order: unit.order
    })
    setIsUnitDialogOpen(true)
  }

  // Abrir diálogo para calificar estudiante
  const openGradeDialog = (student: any, unit: any) => {
    setSelectedStudent(student)
    setSelectedUnit(unit)
    
    // Buscar calificación existente
    const existingGrade = student.unitGrades
      .find((ug: any) => ug.unitId === unit.id)?.grades
      .find((g: any) => g.gradeType === 'unit')

    setGradeForm({
      studentId: student.studentId,
      unitId: unit.id,
      score: existingGrade?.score || 0,
      maxScore: existingGrade?.maxScore || 20,
      comments: existingGrade?.comments || '',
      gradeType: 'unit'
    })
    
    setIsGradeDialogOpen(true)
  }

  // Eliminar unidad
  const handleDeleteUnit = async (unitId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta unidad? Se eliminarán todas las calificaciones asociadas.')) {
      const success = await deleteUnit(unitId)
      if (success) {
        toast({ title: 'Unidad eliminada correctamente' })
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-amber-700">Cargando calificaciones...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-amber-900">Gestión de Calificaciones</h2>
          <p className="text-amber-700">Administra las unidades y calificaciones de tus estudiantes</p>
        </div>
        
        <Button 
          onClick={() => setIsUnitDialogOpen(true)}
          className="bg-amber-600 hover:bg-amber-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Unidad
        </Button>
      </div>

      {/* Error */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-red-700">{error}</p>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={clearError}
              className="mt-2"
            >
              Cerrar
            </Button>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="grades" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="grades" className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4" />
            Calificaciones
          </TabsTrigger>
          <TabsTrigger value="units" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Unidades
          </TabsTrigger>
          <TabsTrigger value="summary" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Resumen
          </TabsTrigger>
        </TabsList>

        {/* Pestaña de Calificaciones */}
        <TabsContent value="grades" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Calificaciones por Estudiante
              </CardTitle>
              <CardDescription>
                Asigna y edita las calificaciones de cada estudiante por unidad
              </CardDescription>
            </CardHeader>
            <CardContent>
              {studentGrades.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No hay estudiantes registrados en esta sección</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Estudiante</TableHead>
                        {units.map(unit => (
                          <TableHead key={unit.id} className="text-center">
                            {unit.name}
                            <br />
                            <span className="text-xs text-gray-500">
                              ({Math.round(unit.weight * 100)}%)
                            </span>
                          </TableHead>
                        ))}
                        <TableHead className="text-center">Promedio Final</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {studentGrades.map(student => (
                        <TableRow key={student.studentId}>
                          <TableCell className="font-medium">
                            <div>
                              <p>{student.studentName}</p>
                              <p className="text-xs text-gray-500">{student.studentEmail}</p>
                            </div>
                          </TableCell>
                          
                          {units.map(unit => {
                            const unitGrade = student.unitGrades.find(ug => ug.unitId === unit.id)
                            const hasGrade = unitGrade && unitGrade.unitAverage > 0
                            
                            return (
                              <TableCell key={unit.id} className="text-center">
                                <div className="space-y-2">
                                  {hasGrade ? (
                                    <Badge 
                                      variant="outline"
                                      className={`bg-${getGradeColor(unitGrade.unitAverage)}-100 text-${getGradeColor(unitGrade.unitAverage)}-800 border-${getGradeColor(unitGrade.unitAverage)}-300`}
                                    >
                                      {unitGrade.unitAverage.toFixed(1)}
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="bg-gray-100 text-gray-500">
                                      Sin nota
                                    </Badge>
                                  )}
                                  
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => openGradeDialog(student, unit)}
                                    className="w-full"
                                  >
                                    {hasGrade ? 'Editar' : 'Calificar'}
                                  </Button>
                                </div>
                              </TableCell>
                            )
                          })}
                          
                          <TableCell className="text-center">
                            <div className="space-y-1">
                              <Badge 
                                variant="outline"
                                className={`bg-${getGradeColor(student.finalAverage)}-100 text-${getGradeColor(student.finalAverage)}-800 border-${getGradeColor(student.finalAverage)}-300`}
                              >
                                {student.finalAverage.toFixed(1)}
                              </Badge>
                              <p className="text-xs text-gray-500">
                                {getGradeLabel(student.finalAverage)}
                              </p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pestaña de Unidades */}
        <TabsContent value="units" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Unidades de Aprendizaje
              </CardTitle>
              <CardDescription>
                Configura las unidades y sus pesos para el cálculo del promedio final
              </CardDescription>
            </CardHeader>
            <CardContent>
              {units.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No hay unidades creadas</p>
                  <Button 
                    onClick={() => setIsUnitDialogOpen(true)}
                    className="mt-4 bg-amber-600 hover:bg-amber-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Crear Primera Unidad
                  </Button>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {units.map(unit => (
                    <Card key={unit.id} className="border-amber-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg text-amber-900">
                              {unit.name}
                            </CardTitle>
                            <CardDescription>
                              Peso: {Math.round(unit.weight * 100)}%
                            </CardDescription>
                          </div>
                          <Badge variant="outline" className="bg-amber-50">
                            Unidad {unit.order}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        {unit.description && (
                          <p className="text-sm text-gray-600 mb-4">
                            {unit.description}
                          </p>
                        )}
                        
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditUnit(unit)}
                            className="flex-1"
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Editar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteUnit(unit.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pestaña de Resumen */}
        <TabsContent value="summary" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Estudiantes</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{studentGrades.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Unidades Creadas</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{units.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Promedio General</CardTitle>
                <Calculator className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {studentGrades.length > 0 
                    ? (studentGrades.reduce((sum, s) => sum + s.finalAverage, 0) / studentGrades.length).toFixed(1)
                    : '0.0'
                  }
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Aprobados</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {studentGrades.filter(s => s.finalAverage >= GRADE_CONFIG.PASSING_SCORE).length}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Diálogo para crear/editar unidad */}
      <Dialog open={isUnitDialogOpen} onOpenChange={setIsUnitDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingUnit ? 'Editar Unidad' : 'Nueva Unidad'}
            </DialogTitle>
            <DialogDescription>
              {editingUnit 
                ? 'Modifica los datos de la unidad' 
                : 'Crea una nueva unidad de aprendizaje'
              }
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="unit-name">Nombre de la Unidad</Label>
              <Input
                id="unit-name"
                value={unitForm.name}
                onChange={(e) => setUnitForm({...unitForm, name: e.target.value})}
                placeholder="Ej: Unidad 1 - Comunicación Oral"
              />
            </div>
            
            <div>
              <Label htmlFor="unit-description">Descripción (Opcional)</Label>
              <Textarea
                id="unit-description"
                value={unitForm.description}
                onChange={(e) => setUnitForm({...unitForm, description: e.target.value})}
                placeholder="Describe los temas y objetivos de esta unidad"
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="unit-weight">Peso (%)</Label>
                <Input
                  id="unit-weight"
                  type="number"
                  min="0"
                  max="100"
                  value={Math.round(unitForm.weight * 100)}
                  onChange={(e) => setUnitForm({...unitForm, weight: parseInt(e.target.value) / 100})}
                />
              </div>
              
              <div>
                <Label htmlFor="unit-order">Orden</Label>
                <Input
                  id="unit-order"
                  type="number"
                  min="1"
                  value={unitForm.order}
                  onChange={(e) => setUnitForm({...unitForm, order: parseInt(e.target.value)})}
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => setIsUnitDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleUnitSubmit}
                className="bg-amber-600 hover:bg-amber-700"
              >
                {editingUnit ? 'Actualizar' : 'Crear'} Unidad
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Diálogo para calificar estudiante */}
      <Dialog open={isGradeDialogOpen} onOpenChange={setIsGradeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Calificar Estudiante</DialogTitle>
            <DialogDescription>
              {selectedStudent && selectedUnit && 
                `Asignar calificación a ${selectedStudent.studentName} en ${selectedUnit.name}`
              }
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="grade-score">Calificación</Label>
                <Input
                  id="grade-score"
                  type="number"
                  min="0"
                  max="20"
                  step="0.1"
                  value={gradeForm.score}
                  onChange={(e) => setGradeForm({...gradeForm, score: parseFloat(e.target.value)})}
                />
              </div>
              
              <div>
                <Label htmlFor="grade-max">Puntaje Máximo</Label>
                <Input
                  id="grade-max"
                  type="number"
                  min="1"
                  max="20"
                  value={gradeForm.maxScore}
                  onChange={(e) => setGradeForm({...gradeForm, maxScore: parseInt(e.target.value)})}
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="grade-type">Tipo de Calificación</Label>
              <Select 
                value={gradeForm.gradeType} 
                onValueChange={(value: any) => setGradeForm({...gradeForm, gradeType: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unit">Calificación de Unidad</SelectItem>
                  <SelectItem value="exam">Examen</SelectItem>
                  <SelectItem value="activity">Actividad</SelectItem>
                  <SelectItem value="participation">Participación</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="grade-comments">Comentarios (Opcional)</Label>
              <Textarea
                id="grade-comments"
                value={gradeForm.comments}
                onChange={(e) => setGradeForm({...gradeForm, comments: e.target.value})}
                placeholder="Observaciones sobre el desempeño del estudiante"
                rows={3}
              />
            </div>
            
            {gradeForm.score > 0 && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  <strong>Calificación:</strong> {gradeForm.score.toFixed(1)} / {gradeForm.maxScore}
                </p>
                <p className="text-sm">
                  <strong>Estado:</strong>{' '}
                  <span className={`text-${getGradeColor(gradeForm.score)}-600`}>
                    {getGradeLabel(gradeForm.score)}
                  </span>
                </p>
              </div>
            )}
            
            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => setIsGradeDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleGradeSubmit}
                className="bg-amber-600 hover:bg-amber-700"
              >
                Guardar Calificación
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
