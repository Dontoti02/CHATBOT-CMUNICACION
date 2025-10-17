'use client'

import { useState, useEffect } from 'react'
import { useFirebase } from '@/firebase'
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore'
import { 
  Unit, 
  Grade, 
  StudentGradeSummary, 
  GradeInput, 
  UnitInput,
  calculateUnitAverage,
  calculateWeightedAverage,
  getGradeStatus
} from '@/types/grades'

export function useGrades(sectionId: string) {
  const [units, setUnits] = useState<Unit[]>([])
  const [grades, setGrades] = useState<Grade[]>([])
  const [studentGrades, setStudentGrades] = useState<StudentGradeSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const { app } = useFirebase()

  // Cargar unidades
  useEffect(() => {
    if (!app || !sectionId) return

    const db = getFirestore(app)
    const unitsRef = collection(db, 'sections', sectionId, 'units')
    const unitsQuery = query(unitsRef, orderBy('order', 'asc'))

    const unsubscribe = onSnapshot(unitsQuery, (snapshot) => {
      const unitsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date()
      })) as Unit[]
      
      setUnits(unitsData)
    }, (error) => {
      console.error('Error loading units:', error)
      setError('Error al cargar las unidades')
    })

    return () => unsubscribe()
  }, [app, sectionId])

  // Cargar calificaciones
  useEffect(() => {
    if (!app || !sectionId) return

    const db = getFirestore(app)
    const gradesRef = collection(db, 'sections', sectionId, 'grades')
    const gradesQuery = query(gradesRef, orderBy('createdAt', 'desc'))

    const unsubscribe = onSnapshot(gradesQuery, (snapshot) => {
      const gradesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date()
      })) as Grade[]
      
      setGrades(gradesData)
      setLoading(false)
    }, (error) => {
      console.error('Error loading grades:', error)
      setError('Error al cargar las calificaciones')
      setLoading(false)
    })

    return () => unsubscribe()
  }, [app, sectionId])

  // Calcular resumen de calificaciones por estudiante
  useEffect(() => {
    if (!app || !sectionId || units.length === 0) return

    const calculateStudentGrades = async () => {
      try {
        const db = getFirestore(app)
        
        // Obtener estudiantes de la sección
        const usersRef = collection(db, 'users')
        const studentsQuery = query(
          usersRef, 
          where('role', '==', 'student'),
          where('sectionId', '==', sectionId)
        )
        const studentsSnapshot = await getDocs(studentsQuery)
        
        const studentSummaries: StudentGradeSummary[] = []

        studentsSnapshot.docs.forEach(studentDoc => {
          const student = studentDoc.data()
          const studentId = studentDoc.id

          // Calcular calificaciones por unidad
          const unitGrades = units.map(unit => {
            const unitGradesForStudent = grades.filter(
              grade => grade.studentId === studentId && grade.unitId === unit.id
            )
            
            const unitAverage = calculateUnitAverage(unitGradesForStudent)
            
            return {
              unitId: unit.id,
              unitName: unit.name,
              unitWeight: unit.weight,
              grades: unitGradesForStudent,
              unitAverage,
              maxPossibleScore: 20
            }
          })

          // Calcular promedio final ponderado
          const finalAverage = calculateWeightedAverage(unitGrades)
          const totalWeightedScore = unitGrades.reduce(
            (sum, unit) => sum + (unit.unitAverage * unit.unitWeight), 0
          )

          studentSummaries.push({
            studentId,
            studentName: `${student.firstName} ${student.lastName}`,
            studentEmail: student.email,
            unitGrades,
            finalAverage,
            totalWeightedScore,
            status: getGradeStatus(finalAverage)
          })
        })

        setStudentGrades(studentSummaries)
      } catch (error) {
        console.error('Error calculating student grades:', error)
        setError('Error al calcular las calificaciones')
      }
    }

    calculateStudentGrades()
  }, [app, sectionId, units, grades])

  // Crear unidad
  const createUnit = async (unitData: UnitInput): Promise<string | null> => {
    if (!app) return null

    try {
      const db = getFirestore(app)
      const unitsRef = collection(db, 'sections', sectionId, 'units')
      
      const docRef = await addDoc(unitsRef, {
        ...unitData,
        sectionId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })

      return docRef.id
    } catch (error) {
      console.error('Error creating unit:', error)
      setError('Error al crear la unidad')
      return null
    }
  }

  // Actualizar unidad
  const updateUnit = async (unitId: string, unitData: Partial<UnitInput>): Promise<boolean> => {
    if (!app) return false

    try {
      const db = getFirestore(app)
      const unitRef = doc(db, 'sections', sectionId, 'units', unitId)
      
      await updateDoc(unitRef, {
        ...unitData,
        updatedAt: serverTimestamp()
      })

      return true
    } catch (error) {
      console.error('Error updating unit:', error)
      setError('Error al actualizar la unidad')
      return false
    }
  }

  // Eliminar unidad
  const deleteUnit = async (unitId: string): Promise<boolean> => {
    if (!app) return false

    try {
      const db = getFirestore(app)
      
      // Eliminar todas las calificaciones de la unidad
      const gradesRef = collection(db, 'sections', sectionId, 'grades')
      const unitGradesQuery = query(gradesRef, where('unitId', '==', unitId))
      const unitGradesSnapshot = await getDocs(unitGradesQuery)
      
      const deletePromises = unitGradesSnapshot.docs.map(doc => deleteDoc(doc.ref))
      await Promise.all(deletePromises)

      // Eliminar la unidad
      const unitRef = doc(db, 'sections', sectionId, 'units', unitId)
      await deleteDoc(unitRef)

      return true
    } catch (error) {
      console.error('Error deleting unit:', error)
      setError('Error al eliminar la unidad')
      return false
    }
  }

  // Crear/actualizar calificación
  const saveGrade = async (gradeData: GradeInput, teacherId: string): Promise<string | null> => {
    if (!app) return null

    try {
      const db = getFirestore(app)
      const gradesRef = collection(db, 'sections', sectionId, 'grades')
      
      // Verificar si ya existe una calificación para este estudiante y unidad
      const existingGradeQuery = query(
        gradesRef,
        where('studentId', '==', gradeData.studentId),
        where('unitId', '==', gradeData.unitId),
        where('gradeType', '==', gradeData.gradeType),
        ...(gradeData.activityId ? [where('activityId', '==', gradeData.activityId)] : [])
      )
      
      const existingGradeSnapshot = await getDocs(existingGradeQuery)
      
      if (existingGradeSnapshot.docs.length > 0) {
        // Actualizar calificación existente
        const existingGradeRef = existingGradeSnapshot.docs[0].ref
        await updateDoc(existingGradeRef, {
          score: gradeData.score,
          maxScore: gradeData.maxScore || 20,
          comments: gradeData.comments || '',
          updatedAt: serverTimestamp()
        })
        return existingGradeSnapshot.docs[0].id
      } else {
        // Crear nueva calificación
        const docRef = await addDoc(gradesRef, {
          ...gradeData,
          sectionId,
          teacherId,
          maxScore: gradeData.maxScore || 20,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        })
        return docRef.id
      }
    } catch (error) {
      console.error('Error saving grade:', error)
      setError('Error al guardar la calificación')
      return null
    }
  }

  // Eliminar calificación
  const deleteGrade = async (gradeId: string): Promise<boolean> => {
    if (!app) return false

    try {
      const db = getFirestore(app)
      const gradeRef = doc(db, 'sections', sectionId, 'grades', gradeId)
      await deleteDoc(gradeRef)
      return true
    } catch (error) {
      console.error('Error deleting grade:', error)
      setError('Error al eliminar la calificación')
      return false
    }
  }

  return {
    units,
    grades,
    studentGrades,
    loading,
    error,
    createUnit,
    updateUnit,
    deleteUnit,
    saveGrade,
    deleteGrade,
    clearError: () => setError(null)
  }
}
