import React from 'react'
import Layout from '../components/Layout'

export default function ProductPage() {
  return (
    <Layout>
      <div className="container mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">All Product</h1>
        
        {/* Grid untuk product cards seperti di Figma */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
            <div key={item} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="h-32 bg-gray-100 rounded-lg mb-4"></div>
              <h3 className="font-medium text-gray-800">Product {item}</h3>
              <p className="text-sm text-gray-600 mt-2">Product description</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}