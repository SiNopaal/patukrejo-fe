'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Trash } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import DeleteReportDialog from './report-delete';

interface ReportProps {
    reports: Report[];
    loading: boolean;
    fetchReports: () => void;
    onOptimisticUpdate?: (id: number, status: string, response: string) => void;
    onOptimisticDelete?: (id: number) => void;
}

export default function Report({ reports, loading, fetchReports, onOptimisticDelete }: ReportProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const currentFilter = searchParams.get('status') || 'ALL';

    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedReportId, setSelectedReportId] = useState<number | null>(null);

    const handleFilterChange = (status: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (status === 'ALL') {
            params.delete('status');
        } else {
            params.set('status', status);
        }
        router.push(`?${params.toString()}`);
    };

    const filteredReports = currentFilter === 'ALL'
        ? reports
        : reports.filter((report) => report.status === currentFilter);

    if (loading) {
        return (
            <div className="space-y-4 p-4">
                <div className="flex gap-2 mb-4">
                    {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-9 w-[120px] rounded-lg" />
                    ))}
                </div>
                <div className="border rounded-lg p-4">
                    <Skeleton className="h-10 w-full mb-4" />
                    {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} className="h-14 w-full mb-2" />
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full relative">
            {/* Filter Tabs */}
            <div className="p-4 border-b border-gray-200 bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm">
                <div className="flex flex-wrap gap-2">
                    {['ALL', 'PENDING', 'VERIFIED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'DECLINED'].map((status) => (
                        <button
                            key={status}
                            onClick={() => handleFilterChange(status)}
                            className={cn(
                                "px-4 py-2 rounded-lg text-sm font-medium transition-colors border",
                                currentFilter === status
                                    ? status === 'ALL' ? 'bg-blue-600 text-white border-blue-600'
                                    : status === 'PENDING' ? 'bg-yellow-600 text-white border-yellow-600'
                                    : status === 'VERIFIED' ? 'bg-cyan-600 text-white border-cyan-600'
                                    : status === 'SCHEDULED' ? 'bg-indigo-600 text-white border-indigo-600'
                                    : status === 'IN_PROGRESS' ? 'bg-purple-600 text-white border-purple-600'
                                    : status === 'DECLINED' ? 'bg-red-600 text-white border-red-600'
                                    : 'bg-green-600 text-white border-green-600'
                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                            )}
                        >
                            {status === 'ALL' ? `Semua (${reports.length})` :
                             status === 'PENDING' ? `Pending (${reports.filter((r) => r.status === 'PENDING').length})` :
                             status === 'VERIFIED' ? `Diverifikasi (${reports.filter((r) => r.status === 'VERIFIED').length})` :
                             status === 'SCHEDULED' ? `Dijadwalkan (${reports.filter((r) => r.status === 'SCHEDULED').length})` :
                             status === 'IN_PROGRESS' ? `Dalam Proses (${reports.filter((r) => r.status === 'IN_PROGRESS').length})` :
                             status === 'DECLINED' ? `Ditolak (${reports.filter((r) => r.status === 'DECLINED' || r.status === 'REJECTED').length})` :
                             `Selesai (${reports.filter((r) => r.status === 'COMPLETED' || r.status === 'RESOLVED').length})`}
                        </button>
                    ))}
                </div>
            </div>

            {/* Data Table */}
            <div className="flex-1 p-4">
                {filteredReports.length === 0 ? (
                    <div className="text-center py-10 bg-white rounded-xl border border-gray-100 border-dashed">
                        <p className="text-gray-500">Tidak ada laporan yang tersedia untuk status ini.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">ID</th>
                                        <th className="px-6 py-4 font-semibold">Judul Laporan</th>
                                        <th className="px-6 py-4 font-semibold">Pelapor</th>
                                        <th className="px-6 py-4 font-semibold">Tanggal Masuk</th>
                                        <th className="px-6 py-4 font-semibold">Status</th>
                                        <th className="px-6 py-4 text-right font-semibold">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredReports.map((report) => (
                                        <tr key={report.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 font-mono text-gray-500">#{report.id}</td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-900 max-w-[300px] truncate" title={report.title}>
                                                    {report.title}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-gray-900">{report.namaLengkap}</div>
                                                <div className="text-xs text-gray-500 font-mono">{report.NIK ? `${report.NIK.substring(0,6)}...` : '-'}</div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {new Date(report.createdAt).toLocaleDateString('id-ID')}
                                                <div className="text-xs text-gray-400">{new Date(report.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge
                                                    className={cn(
                                                        'text-white whitespace-nowrap',
                                                        report.status === 'PENDING' && 'bg-yellow-500',
                                                        report.status === 'IN_PROGRESS' && 'bg-blue-500',
                                                        report.status === 'COMPLETED' && 'bg-green-500',
                                                        report.status === 'DECLINED' && 'bg-red-500'
                                                    )}
                                                >
                                                    {report.status === 'IN_PROGRESS' ? 'Dalam Proses' :
                                                     report.status === 'PENDING' ? 'Pending' :
                                                     report.status === 'COMPLETED' ? 'Selesai' :
                                                     report.status === 'DECLINED' ? 'Ditolak' : report.status}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        onClick={() => router.push(`/admin/reports/${report.id}`)}
                                                        className="bg-blue-600 hover:bg-blue-700 text-white"
                                                    >
                                                        <Eye className="w-4 h-4 mr-1" /> Detail
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => {
                                                            setSelectedReportId(report.id);
                                                            setOpenDeleteDialog(true);
                                                        }}
                                                        className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200"
                                                    >
                                                        <Trash className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            <DeleteReportDialog
                open={openDeleteDialog}
                onOpenChange={setOpenDeleteDialog}
                reportId={selectedReportId}
                onSuccess={() => {
                    if (onOptimisticDelete && selectedReportId) {
                        onOptimisticDelete(selectedReportId);
                    } else {
                        fetchReports();
                    }
                }}
            />
        </div>
    );
}
