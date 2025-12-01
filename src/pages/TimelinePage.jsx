import React from 'react'
import Layout from '../components/Layout'

export default function TimelinePage() {
  return (
    <Layout>
      <div className="container mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Timeline</h1>
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <p className="text-gray-600">Timeline content goes here...</p>
        </div>
      </div>
    </Layout>
  )
}