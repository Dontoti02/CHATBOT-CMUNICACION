// Tipos para el sistema de calificaciones por unidad

export interface Unit {
  id: string
  name: string
  description?: string
  weight: number // Peso de la unidad para el promedio final (ej: 0.25 para 25%)
  order: number // Orden de la unidad
  sectionId: string
  createdAt: Date
  updatedAt: Date
}

export interface Grade {
  id: string
  studentId: string
  unitId: string
  sectionId: string
  teacherId: string
  score: number // Nota del 0 al 20
  maxScore: number // Puntaje máximo (por defecto 20)
  comments?: string
  gradeType: 'unit' | 'activity' | 'exam' | 'participation'
  activityId?: string // Si la nota es de una actividad específica
  createdAt: Date
  updatedAt: Date
}

export interface StudentGradeSummary {
  studentId: string
  studentName: string
  studentEmail: string
  unitGrades: {
    unitId: string
    unitName: string
    unitWeight: number
    grades: Grade[]
    unitAverage: number
    maxPossibleScore: number
  }[]
  finalAverage: number
  totalWeightedScore: number
  status: 'excellent' | 'good' | 'regular' | 'deficient' | 'failing'
}

export interface GradeInput {
  studentId: string
  unitId: string
  score: number
  maxScore?: number
  comments?: string
  gradeType: 'unit' | 'activity' | 'exam' | 'participation'
  activityId?: string
}

export interface UnitInput {
  name: string
  description?: string
  weight: number
  order: number
}

// Configuración del sistema de calificaciones
export const GRADE_CONFIG = {
  MIN_SCORE: 0,
  MAX_SCORE: 20,
  PASSING_SCORE: 11,
  GRADE_SCALE: {
    excellent: { min: 18, max: 20, label: 'Excelente', color: 'green' },
    good: { min: 15, max: 17, label: 'Bueno', color: 'blue' },
    regular: { min: 11, max: 14, label: 'Regular', color: 'yellow' },
    deficient: { min: 6, max: 10, label: 'Deficiente', color: 'orange' },
    failing: { min: 0, max: 5, label: 'Desaprobado', color: 'red' }
  }
} as const

export type GradeStatus = keyof typeof GRADE_CONFIG.GRADE_SCALE

// Utilidades para calificaciones
export const getGradeStatus = (score: number): GradeStatus => {
  if (score >= GRADE_CONFIG.GRADE_SCALE.excellent.min) return 'excellent'
  if (score >= GRADE_CONFIG.GRADE_SCALE.good.min) return 'good'
  if (score >= GRADE_CONFIG.GRADE_SCALE.regular.min) return 'regular'
  if (score >= GRADE_CONFIG.GRADE_SCALE.deficient.min) return 'deficient'
  return 'failing'
}

export const getGradeColor = (score: number): string => {
  const status = getGradeStatus(score)
  return GRADE_CONFIG.GRADE_SCALE[status].color
}

export const getGradeLabel = (score: number): string => {
  const status = getGradeStatus(score)
  return GRADE_CONFIG.GRADE_SCALE[status].label
}

export const calculateUnitAverage = (grades: Grade[]): number => {
  if (grades.length === 0) return 0
  const total = grades.reduce((sum, grade) => sum + grade.score, 0)
  return Math.round((total / grades.length) * 100) / 100
}

export const calculateWeightedAverage = (unitGrades: StudentGradeSummary['unitGrades']): number => {
  let totalWeightedScore = 0
  let totalWeight = 0

  unitGrades.forEach(unit => {
    if (unit.unitAverage > 0) {
      totalWeightedScore += unit.unitAverage * unit.unitWeight
      totalWeight += unit.unitWeight
    }
  })

  if (totalWeight === 0) return 0
  return Math.round((totalWeightedScore / totalWeight) * 100) / 100
}
