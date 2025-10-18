'use client'

import { useEffect } from 'react'
import { UserProfile } from '@/types/user-profile'

interface SimpleChatbotProps {
  userProfile?: UserProfile
  className?: string
}

export function SimpleChatbot({ userProfile, className }: SimpleChatbotProps) {

  // Crear botón simple del chatbot
  const createSimpleButton = () => {
    // Verificar si ya existe
    if (document.querySelector('#simple-chat-button')) return

    const button = document.createElement('button')
    button.id = 'simple-chat-button'
    button.innerHTML = '💬'
    button.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: #ef4444;
      color: white;
      border: none;
      cursor: pointer;
      font-size: 24px;
      z-index: 9999;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      transition: transform 0.2s;
    `
    
    button.addEventListener('click', () => {
      alert('¡Hola! El chatbot estará disponible pronto.')
    })
    
    button.addEventListener('mouseenter', () => {
      button.style.transform = 'scale(1.1)'
    })
    
    button.addEventListener('mouseleave', () => {
      button.style.transform = 'scale(1)'
    })
    
    document.body.appendChild(button)
  }

  useEffect(() => {
    createSimpleButton()

    // Cleanup function
    return () => {
      const existingButton = document.querySelector('#simple-chat-button')
      if (existingButton) {
        existingButton.remove()
      }
    }
  }, [])

  // No renderizar nada - solo el botón se maneja en useEffect
  return null
}
