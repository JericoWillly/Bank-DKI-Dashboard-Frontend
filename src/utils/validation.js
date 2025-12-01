// src/utils/validation.js
export const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }
  
  export const validatePassword = (password) => {
    return {
      isValid: password.length >= 6,
      errors: password.length < 6 ? ['Password must be at least 6 characters long'] : []
    }
  }
  
  export const validateUsername = (username) => {
    return {
      isValid: username.length >= 3 && username.length <= 20,
      errors: username.length < 3 
        ? ['Username must be at least 3 characters long'] 
        : username.length > 20 
          ? ['Username must be less than 20 characters long'] 
          : []
    }
  }
  
  export const validateProfileForm = (formData) => {
    const errors = {}
    
    // Username validation
    if (!formData.username?.trim()) {
      errors.username = 'Username is required'
    } else {
      const usernameValidation = validateUsername(formData.username.trim())
      if (!usernameValidation.isValid) {
        errors.username = usernameValidation.errors[0]
      }
    }
    
    // Email validation
    if (!formData.email?.trim()) {
      errors.email = 'Email is required'
    } else if (!validateEmail(formData.email.trim())) {
      errors.email = 'Please enter a valid email address'
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  }
  
  export const validatePasswordForm = (formData) => {
    const errors = {}
    
    // Old password validation
    if (!formData.oldPassword) {
      errors.oldPassword = 'Current password is required'
    }
    
    // New password validation
    if (!formData.newPassword) {
      errors.newPassword = 'New password is required'
    } else {
      const passwordValidation = validatePassword(formData.newPassword)
      if (!passwordValidation.isValid) {
        errors.newPassword = passwordValidation.errors[0]
      }
    }
    
    // Confirm password validation
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password'
    } else if (formData.newPassword !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }
    
    // Check if new password is different from old password
    if (formData.oldPassword && formData.newPassword && formData.oldPassword === formData.newPassword) {
      errors.newPassword = 'New password must be different from current password'
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  }