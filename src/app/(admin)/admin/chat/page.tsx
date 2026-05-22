// 'use client'

// import AdminChat from '@/components/admin/chat/chat-list'
// import React from 'react'

// const ChatAdmin = () => {
//   return (
//     <div className='min-h-[calc(100vh-100px)]'>
//       <div className='w-full h-screen'>
//         <div className='p-4 border-b'>
//           <h2 className='text-lg font-semibold'>Pesan Masuk</h2>
//           <p className='text-gray-400 text-sm'></p>
//         </div>
//         <div className='flex-1 overflow-y-auto p-4'>
//           <AdminChat />
//         </div>
//       </div>
//     </div>
//   )
// }

// export default ChatAdmin

// Dummy component agar proses build Next.js tidak error
export default function ChatAdminPlaceholder() {
  return <div>Halaman chat sedang dinonaktifkan (dikomentari)</div>;
}