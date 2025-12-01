// src/components/forms/UpdateProfileForm.js
import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useUserUpdate } from '../../hooks/useUserUpdate'
import Button from '../ui/Button'
import { Input } from '../ui/Input'
import { User, Mail, Building, Users, Briefcase } from 'lucide-react'

const UpdateProfileForm = ({ onSuccess }) => {
  const { user, updateUser } = useAuth()
  const { updateProfile, loading, error, success, clearMessages } = useUserUpdate()
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    division: '',
    department: '',
    unit: ''
  })
  
  const [validation, setValidation] = useState({})

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || user.name || '',
        email: user.email || '',
        division: user.division || '',
        department: user.department || '',
        unit: user.unit || ''
      })
    }
  }, [user])

  useEffect(() => {
    if (success) {
      onSuccess?.('Profile updated successfully!')
      clearMessages()
    }
  }, [success, onSuccess, clearMessages])

  const validateForm = () => {
    const errors = {}
    
    if (!formData.username.trim()) {
      errors.username = 'Username is required'
    } else if (formData.username.length < 3) {
      errors.username = 'Username must be at least 3 characters'
    }
    
    if (!formData.email.trim()) {
      errors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address'
    }
    
    setValidation(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    try {
      const updatedData = await updateProfile(formData)
      // Update user context with new data
      if (updatedData && updateUser) {
        updateUser(updatedData)
      }
    } catch (err) {
      console.error('Update failed:', err)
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

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-2 mb-6">
        <User className="w-5 h-5 text-[#EE3E17]" />
        <h2 className="text-xl font-semibold text-gray-900">Update Profile</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleChange}
            error={validation.username}
            required
            placeholder="Enter your username"
            icon={User}
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            error={validation.email}
            required
            placeholder="Enter your email address"
            icon={Mail}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Division"
            name="division"
            type="text"
            value={formData.division}
            onChange={handleChange}
            placeholder="e.g., IT"
            icon={Building}
          />

          <Input
            label="Department"
            name="department"
            type="text"
            value={formData.department}
            onChange={handleChange}
            placeholder="e.g., Software"
            icon={Users}
          />

          <Input
            label="Unit"
            name="unit"
            type="text"
            value={formData.unit}
            onChange={handleChange}
            placeholder="e.g., Fullstack"
            icon={Briefcase}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex">
              <svg className="h-5 w-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-4">
          <Button
            type="submit"
            loading={loading}
            disabled={loading}
            className="min-w-[120px]"
          >
            {loading ? 'Updating...' : 'Update Profile'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default UpdateProfileForm