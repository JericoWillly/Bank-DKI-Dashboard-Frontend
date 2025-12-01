// src/pages/Settings.js
import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import UpdateProfileForm from '../components/forms/UpdateProfileForm'
import UpdatePasswordForm from '../components/forms/UpdatePasswordForm'
import { Settings as SettingsIcon, CheckCircle, User, Lock, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const Settings = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [notification, setNotification] = useState({ show: false, message: '', type: '' })
  const navigate = useNavigate()

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type })
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' })
    }, 5000)
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'password', label: 'Password', icon: Lock }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <SettingsIcon className="w-6 h-6 text-[#EE3E17]" />
              <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gray-600" />
              </div>
              <span className="text-sm font-medium text-gray-700">
                {user?.username || user?.name || 'User'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Notification */}
      {notification.show && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in-from-right">
          <div className={`
            flex items-center space-x-2 px-4 py-3 rounded-lg shadow-lg
            ${notification.type === 'success' 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
            }
          `}>
            {notification.type === 'success' && (
              <CheckCircle className="w-5 h-5 text-green-600" />
            )}
            <p className="text-sm font-medium">{notification.message}</p>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-4 flex items-center text-sm text-gray-600 hover:text-gray-800 transition"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Settings</h2>
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`
                        w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-left transition-colors
                        ${activeTab === tab.id
                          ? 'bg-[#FFF5F3] text-[#EE3E17] border border-[#EE3E17]'
                          : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                        }
                      `}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{tab.label}</span>
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'profile' && (
              <UpdateProfileForm onSuccess={showNotification} />
            )}
            
            {activeTab === 'password' && (
              <UpdatePasswordForm onSuccess={showNotification} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
