// src/hooks/useUserUpdate.js
import { useState } from 'react'
import { userService } from '../services/userService'

export const useUserUpdate = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const updateProfile = async (userData) => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const response = await userService.updateProfile(userData)
      setSuccess(true)
      
      // Update local storage with new user data
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
      const updatedUser = { ...currentUser, ...userData }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      
      return response
    } catch (err) {
      setError(err.message || 'Failed to update profile')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const updatePassword = async (passwordData) => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const response = await userService.updatePassword(passwordData)
      setSuccess(true)
      return response
    } catch (err) {
      setError(err.message || 'Failed to update password')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const getCurrentUser = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await userService.getCurrentUser()
      
      // Update local storage with fresh user data
      localStorage.setItem('user', JSON.stringify(response))
      
      return response
    } catch (err) {
      setError(err.message || 'Failed to fetch user data')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const clearMessages = () => {
    setError(null)
    setSuccess(false)
  }

  return {
    loading,
    error,
    success,
    updateProfile,
    updatePassword,
    getCurrentUser,
    clearMessages
  }
}