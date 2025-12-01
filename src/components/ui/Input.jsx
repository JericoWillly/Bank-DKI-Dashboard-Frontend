import React from 'react'


export const Input = ({
 label,
 error,
 className = '',
 type = 'text',
 required = false,
 ...props
}) => {
 return (
   <div className="space-y-1">
     {label && (
       <label className="block text-sm font-medium text-gray-700">
         {label}
         {required && <span className="text-[#EE3E17] ml-1">*</span>}
       </label>
     )}


     <input
       type={type}
       className={`
         w-full px-3 py-2 border rounded-lg shadow-sm
         focus:outline-none focus:ring-2 focus:ring-[#EE3E17] focus:border-[#EE3E17]
         ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}
         ${className}
       `}
       {...props}
     />


     {error && (
       <p className="text-sm text-red-600">{error}</p>
     )}
   </div>
 )
}
