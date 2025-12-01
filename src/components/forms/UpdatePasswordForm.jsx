// src/components/forms/UpdatePasswordForm.js
import React, { useState, useEffect } from 'react'
import { useUserUpdate } from '../../hooks/useUserUpdate'
import Button from '/src/components/ui/Button.jsx'
import { Input } from '../ui/Input'
import { Lock, Eye, EyeOff } from 'lucide-react'

const UpdatePasswordForm = ({ onSuccess }) => {
  const { updatePassword, loading, error, success, clearMessages } = useUserUpdate()
  
  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  
  const [validation, setValidation] = useState({})
  const [showPasswords, setShowPasswords] = useState({
    old: false,
    new: false,
    confirm: false
  })

  useEffect(() => {
    if (success) {
      onSuccess?.('Password updated successfully!')
      setFormData({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
      clearMessages()
    }
  }, [success, onSuccess, clearMessages])

  const validateForm = () => {
    const errors = {}
    
    if (!formData.oldPassword) {
      errors.oldPassword = 'Current password is required'
    }
    
    if (!formData.newPassword) {
      errors.newPassword = 'New password is required'
    } else if (formData.newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters'
    }
    
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password'
    } else if (formData.newPassword !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }
    
    if (formData.oldPassword && formData.newPassword && formData.oldPassword === formData.newPassword) {
      errors.newPassword = 'New password must be different from current password'
    }
    
    setValidation(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    try {
      await updatePassword({
        oldPassword: formData.oldPassword,
        newPassword: formData.newPassword
      })
    } catch (err) {
      console.error('Password update failed:', err)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear validation error when user starts typing
    if (validation[name]) {
      setValidation(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }))
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-2 mb-6">
        <Lock className="w-5 h-5 text-[#EE3E17]" />
        <h2 className="text-xl font-semibold text-gray-900">Update Password</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Input
            label="Current Password"
            name="oldPassword"
            type={showPasswords.old ? 'text' : 'password'}
            value={formData.oldPassword}
            onChange={handleChange}
            error={validation.oldPassword}
            required
            placeholder="Enter your current password"
          />
          <button
            type="button"
            onClick={() => togglePasswordVisibility('old')}
            className="absolute right-3 top-8 text-gray-400 hover:text-gray-600"
          >
            {showPasswords.old ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <div className="relative">
          <Input
            label="New Password"
            name="newPassword"
            type={showPasswords.new ? 'text' : 'password'}
            value={formData.newPassword}
            onChange={handleChange}
            error={validation.newPassword}
            required
            placeholder="Enter your new password"
          />
          <button
            type="button"
            onClick={() => togglePasswordVisibility('new')}
            className="absolute right-3 top-8 text-gray-400 hover:text-gray-600"
          >
            {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <div className="relative">
          <Input
            label="Confirm New Password"
            name="confirmPassword"
            type={showPasswords.confirm ? 'text' : 'password'}
            value={formData.confirmPassword}
            onChange={handleChange}
            error={validation.confirmPassword}
            required
            placeholder="Confirm your new password"
          />
          <button
            type="button"
            onClick={() => togglePasswordVisibility('confirm')}
            className="absolute right-3 top-8 text-gray-400 hover:text-gray-600"
          >
            {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-sm text-yellow-800">
            <strong>Password Requirements:</strong>
            <br />
            • At least 6 characters long
            <br />
            • Different from your current password
          </p>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            loading={loading}
            disabled={loading}
            className="min-w-[120px]"
          >
            {loading ? 'Updating...' : 'Update Password'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default UpdatePasswordForm