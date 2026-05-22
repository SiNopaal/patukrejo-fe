'use client'

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/shadcn-io/spinner';
import { CopyButton } from '@/components/ui/shadcn-io/copy-button';
import { ArrowLeft, MapPin, X, ArrowLeft as ChevronLeft, ArrowRight as ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import WorkflowActionPanel from '@/components/admin/reports/workflow-action-panel';
import ReportTimeline from '@/components/admin/reports/report-timeline';
import { Dialog, DialogContent, DialogClose } from '@/components/ui/dialog';

export default function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const resolvedParams = use(params);
    const reportId = parseInt(resolvedParams.id, 10);

    const [report, setReport] = useState<Report | null>(null);
    const [loading, setLoading] = useState(true);
    const [previewImgs, setPreviewImgs] = useState<string[]>([]);
    const [previewIndex, setPreviewIndex] = useState(0);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const data = await apiClient(`/reports/${reportId}`);
            setReport(data.data || data);
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || 'Gagal memuat detail laporan');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (reportId) fetchReport();
    }, [reportId]);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-4 text-gray-500">
                    <Spinner variant="circle" />
                    <span>Memuat informasi laporan...</span>
                </div>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="flex h-screen flex-col items-center justify-center bg-gray-50">
                <div className="text-xl text-gray-600 mb-4">Laporan tidak ditemukan</div>
                <Button onClick={() => router.push('/admin/reports')} variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Daftar
                </Button>
            </div>
        );
    }

    return (
        <>
        <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
            {/* Header / Nav */}
            <div className="mb-6">
                <Button variant="ghost" onClick={() => router.push('/admin/reports')} className="text-gray-500 hover:text-gray-900 -ml-2 mb-2">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Antrean Laporan
                </Button>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Laporan #{report.id}: {report.title}</h1>
                        <p className="text-sm text-gray-500 mt-1">Dibuat pada {new Date(report.createdAt).toLocaleString('id-ID')}</p>
                    </div>
                    <Badge
                        className={cn(
                            'text-white px-4 py-1.5 text-sm',
                            report.status === 'PENDING' && 'bg-yellow-500',
                            report.status === 'IN_PROGRESS' && 'bg-blue-500',
                            report.status === 'COMPLETED' && 'bg-green-500',
                            report.status === 'DECLINED' && 'bg-red-500'
                        )}
                    >
                        {report.status === 'IN_PROGRESS' ? 'Dalam Proses' :
                            report.status === 'PENDING' ? 'Menunggu Verifikasi' :
                            report.status === 'COMPLETED' ? 'Selesai' :
                            report.status === 'DECLINED' ? 'Ditolak' : report.status}
                    </Badge>
                </div>
            </div>

            {/* Split Layout */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                
                {/* KOLOM KIRI (Info & Maps) - 60% */}
                <div className="xl:col-span-7 space-y-6">
                    {/* Data Pelapor */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Informasi Laporan</h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-6">
                            <div>
                                <span className="block text-gray-500 mb-1">Nama Pelapor</span>
                                <span className="font-medium text-gray-900">{report.namaLengkap}</span>
                            </div>
                            <div>
                                <span className="block text-gray-500 mb-1">NIK Pelapor</span>
                                <span className="font-medium text-gray-900">
                                    {report.NIK ? `${report.NIK.substring(0, 4)}********${report.NIK.substring(12)}` : '-'}
                                </span>
                            </div>
                        </div>

                        <div className="mb-6">
                            <span className="block text-gray-500 mb-2">Deskripsi Kerusakan</span>
                            <div className="p-4 bg-gray-50 rounded-lg text-gray-800 leading-relaxed">
                                {report.description}
                            </div>
                        </div>

                        {/* Foto Awal */}
                        <div className="mb-6">
                            <span className="block text-gray-500 mb-2">Dokumentasi Awal</span>
                            {report.files && report.files.length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {report.files.map((file, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => { setPreviewImgs(report.files); setPreviewIndex(i); }}
                                            className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 cursor-pointer hover:ring-2 hover:ring-blue-300 transition-all group"
                                        >
                                            <Image src={file} alt={`Foto Laporan ${i+1}`} fill className="object-cover" />
                                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                                <span className="text-white opacity-0 group-hover:opacity-100 text-xs font-medium transition-opacity">Lihat</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-sm text-gray-400 italic">Tidak ada foto terlampir.</div>
                            )}
                        </div>
                    </div>

                    {/* Maps */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2 border-b pb-2">
                            <MapPin className="h-5 w-5 text-blue-500" /> Lokasi Laporan
                        </h2>
                        
                        <div className="flex items-center gap-3 mb-4 text-sm">
                            <span className="font-mono bg-gray-100 px-3 py-1 rounded text-gray-700 select-all">
                                {report.coordinates || 'Koordinat tidak tersedia'}
                            </span>
                            {report.coordinates && (
                                <CopyButton
                                    content={`https://www.google.com/maps?q=${report.coordinates}`}
                                    onCopy={() => toast.success("Link Google Maps disalin!")}
                                    className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1 rounded-md text-xs font-medium transition-colors"
                                />
                            )}
                        </div>

                        {report.coordinates ? (
                            <div className="w-full h-[300px] rounded-lg overflow-hidden border border-gray-200 bg-gray-100 relative">
                                {/* Embedded map via Google Maps iframe for simplicity & lightness */}
                                <iframe 
                                    width="100%" 
                                    height="100%" 
                                    style={{ border: 0 }} 
                                    loading="lazy" 
                                    allowFullScreen 
                                    src={`https://maps.google.com/maps?q=${report.coordinates}&z=15&output=embed`}>
                                </iframe>
                                <div className="absolute inset-0 pointer-events-none" style={{boxShadow: 'inset 0 0 20px rgba(0,0,0,0.1)'}}></div>
                            </div>
                        ) : (
                            <div className="w-full h-[150px] bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-sm">
                                Tidak ada data peta
                            </div>
                        )}
                    </div>
                </div>

                {/* KOLOM KANAN (Action & Timeline) - 40% */}
                <div className="xl:col-span-5 space-y-6">
                    {/* Workflow Action Panel */}
                    <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden sticky top-6">
                        <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-4">
                            <h2 className="text-lg font-semibold text-white">Update Progress</h2>
                            <p className="text-blue-100 text-sm mt-1">Status saat ini: {report.status}</p>
                        </div>
                        <div className="p-5">
                            <WorkflowActionPanel 
                                reportId={report.id} 
                                reportStatus={report.status} 
                                onSuccess={(newStatus) => {
                                    fetchReport(); // Re-fetch to get latest timeline
                                }} 
                            />
                        </div>
                    </div>

                    {/* Timeline Log */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-6 border-b pb-2">Histori & Timeline</h2>
                        <ReportTimeline progresses={report.progresses || []} createdAt={report.createdAt} />
                    </div>
                </div>
            </div>
        </div>

        {/* Image Lightbox Popup */}
        <Dialog open={previewImgs.length > 0} onOpenChange={() => setPreviewImgs([])}>
            <DialogContent className="max-w-4xl p-0 bg-transparent border-none shadow-none [&>button]:hidden">
                <DialogClose className="absolute top-3 right-3 z-50 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition backdrop-blur-md">
                    <X className="h-4 w-4 sm:h-5 sm:w-5" />
                </DialogClose>
                {previewImgs.length > 0 && (
                    <div className="relative w-full flex items-center justify-center">
                        <Image
                            src={previewImgs[previewIndex]}
                            alt="Preview"
                            width={900}
                            height={900}
                            className="max-h-[85vh] w-auto h-auto object-contain rounded-lg"
                        />
                        {previewImgs.length > 1 && (
                            <>
                                <button
                                    onClick={() => setPreviewIndex(prev => prev === 0 ? previewImgs.length - 1 : prev - 1)}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 sm:p-3 backdrop-blur-sm active:scale-90 transition"
                                >
                                    <ChevronLeft className="h-5 w-5" />
                                </button>
                                <button
                                    onClick={() => setPreviewIndex(prev => prev === previewImgs.length - 1 ? 0 : prev + 1)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 sm:p-3 backdrop-blur-sm active:scale-90 transition"
                                >
                                    <ChevronRight className="h-5 w-5" />
                                </button>
                                <div className="absolute bottom-4 right-4 bg-black/50 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm">
                                    {previewIndex + 1} / {previewImgs.length}
                                </div>
                            </>
                        )}
                    </div>
                )}
            </DialogContent>
        </Dialog>
        </>
    );
}
