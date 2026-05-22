'use client'

import React, { useCallback, useState, useEffect, Suspense } from 'react'
import Report from '@/components/admin/reports/report-list'
import { apiClient } from '@/lib/api-client'


const AdminReports = () => {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  const fetchReports = useCallback(async () => {
    try {
      const data = await apiClient('/reports')
      setReports(Array.isArray(data) ? data : data.data || [])
    } catch (error) {
      console.error('Error fetching reports:', error)
      setReports([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchReports()
  }, [fetchReports])

  const handleOptimisticUpdate = (id: number, newStatus: string, responseMsg: string) => {
    setReports(prev => 
      prev.map(report => 
        report.id === id 
          ? { ...report, status: newStatus, response: responseMsg } 
          : report
      )
    );
  };

  const handleOptimisticDelete = (id: number) => {
    setReports(prev => prev.filter(report => report.id !== id));
  };

  return (
    <div className='min-h-[calc(100vh-100px)] p-4 md:p-6'>
      <div className='bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[calc(100vh-140px)]'>
        <div className='p-5 border-b flex justify-between items-center'>
          <div>
            <h2 className='text-xl font-bold text-gray-900'>Antrean Laporan Warga</h2>
            <p className='text-sm text-gray-500 mt-1'>Kelola dan pantau progres penanganan kerusakan fasilitas desa.</p>
          </div>
          {/* We can add a Map Modal toggle here later if needed */}
        </div>
        
        <div className='flex-1 overflow-y-auto bg-gray-50/50'>
          <Suspense fallback={<div className="p-4 text-gray-500">Memuat data...</div>}>
            <Report 
                reports={reports} 
                loading={loading} 
                fetchReports={fetchReports} 
                onOptimisticUpdate={handleOptimisticUpdate}
                onOptimisticDelete={handleOptimisticDelete}
            />
          </Suspense>
        </div>
      </div>
    </div>
  )
}

export default AdminReports
