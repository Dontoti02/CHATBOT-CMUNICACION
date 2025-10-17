import { NextRequest, NextResponse } from 'next/server'

const N8N_WEBHOOK_URL = 'https://loopz02.app.n8n.cloud/webhook/c15f2155-ee4c-454e-b111-812d9222803e/chat'

export async function GET() {
  try {
    console.log('🧪 Probando webhook n8n...')
    
    const testPayload = {
      message: "Hola, esta es una prueba",
      studentName: "TestUser",
      context: "Profesor de comunicación para primaria",
      timestamp: new Date().toISOString()
    }
    
    console.log('📤 Enviando payload de prueba:', testPayload)
    
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testPayload)
    })
    
    console.log('📥 Status de respuesta:', response.status)
    console.log('📥 Headers:', Object.fromEntries(response.headers.entries()))
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ Error:', errorText)
      return NextResponse.json({
        success: false,
        error: `HTTP ${response.status}: ${errorText}`,
        webhook_url: N8N_WEBHOOK_URL
      })
    }
    
    const data = await response.json()
    console.log('✅ Respuesta de n8n:', data)
    
    return NextResponse.json({
      success: true,
      webhook_url: N8N_WEBHOOK_URL,
      response_data: data,
      test_payload: testPayload
    })
    
  } catch (error) {
    console.error('❌ Error en prueba:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido',
      webhook_url: N8N_WEBHOOK_URL
    })
  }
}
