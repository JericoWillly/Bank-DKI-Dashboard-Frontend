// src/pages/Profile.js
import React from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Settings, Building, Users, Briefcase } from 'lucide-react'
import Button from '../components/ui/Button'

const Profile = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  console.log('user data:', user)

  const profileData = [
    {
      icon: User,
      label: 'Username',
      value: user?.username || user?.name || 'Not set',
      category: 'personal'
    },
    {
      icon: Mail,
      label: 'Email',
      value: user?.email || 'Not set',
      category: 'personal'
    },
    {
      icon: Building,
      label: 'Division',
      value: user?.division || 'Not set',
      category: 'work'
    },
    {
      icon: Users,
      label: 'Department',
      value: user?.department || 'Not set',
      category: 'work'
    },
    {
      icon: Briefcase,
      label: 'Unit',
      value: user?.unit || 'Not set',
      category: 'work'
    }
  ]

  const personalInfo = profileData.filter(item => item.category === 'personal')
  const workInfo = profileData.filter(item => item.category === 'work')

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate(-1)}
                className="text-[#EE3E17] font-medium hover:underline"
              >
                ← Back
              </button>
            </div>
            <Button
              onClick={() => navigate('/settings')}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <Settings className="w-4 h-4" />
              <span>Edit Profile</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-[#EE3E17] to-[#CC2F0F] px-6 py-8">
            <div className="flex items-center space-x-4">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-[#EE3E17]" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {user?.username || user?.name || 'User'}
                </h2>
                <p className="text-orange-100">
                  {user?.email || 'No email provided'}
                </p>
                {(user?.division || user?.department) && (
                  <p className="text-orange-200 text-sm mt-1">
                    {[user?.division, user?.department, user?.unit].filter(Boolean).join(' • ')}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Profile Details */}
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
                <div className="space-y-4">
                  {personalInfo.map((item, index) => {
                    const Icon = item.icon
                    return (
                      <div key={index} className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                        <div className="w-10 h-10 bg-[#FFF5F3] rounded-full flex items-center justify-center">
                          <Icon className="w-5 h-5 text-[#EE3E17]" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">{item.label}</p>
                          <p className="text-base font-semibold text-gray-900">{item.value}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Work Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Work Information</h3>
                <div className="space-y-4">
                  {workInfo.map((item, index) => {
                    const Icon = item.icon
                    return (
                      <div key={index} className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                        <div className="w-10 h-10 bg-[#FFF5F3] rounded-full flex items-center justify-center">
                          <Icon className="w-5 h-5 text-[#EE3E17]" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">{item.label}</p>
                          <p className="text-base font-semibold text-gray-900">{item.value}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Quick Actions</h4>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/settings')}
              >
                Update Profile
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/settings/password')}
              >
                Change Password
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/dashboard')}
              >
                Go to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile