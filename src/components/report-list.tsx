'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { CopyButton } from './ui/shadcn-io/copy-button'
import { Skeleton } from './ui/skeleton'
import { Dialog, DialogClose, DialogContent } from './ui/dialog'
import { ArrowLeft, ArrowRight, Eye, X, CalendarClock, Paperclip, MessageSquare } from 'lucide-react'
import { apiClient } from '@/lib/api-client'

interface Progress {
    id: number;
    status: string;
    catatan?: string;
    rencanaAksi?: string;
    createdAt: string;
    progressDate?: string;
    files?: string[];
    attachments?: string[];
}

interface StatusGroup {
    status: string;
    entries: Progress[];
}

const ReportListSkeleton = () => {
    return (
        <div className="flex flex-col gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
                <div
                    key={i}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-start gap-4"
                >
                    <Skeleton className="w-16 h-16 rounded-md" />

                    <div className="flex-1 space-y-3">
                        <div className="flex justify-between items-start">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-5 w-16 rounded-full" />
                        </div>

                        <div className="flex items-center gap-2">
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-5 w-28" />
                            <Skeleton className="h-6 w-16 rounded-md" />
                        </div>

                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-[85%]" />
                    </div>
                </div>
            ))}
        </div>
    )
}

const ReportList = () => {
    const [laporanData, setLaporanData] = useState<Report[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [previewImgs, setPreviewImgs] = useState<string[]>([])
    const [currentIndex, setCurrentIndex] = useState(0)
    const [filterStatus, setFilterStatus] = useState<string>('ALL')


    useEffect(() => {
        const fetchReports = async () => {
            try {
                const data = await apiClient('/reports', {
                    cache: 'no-store',
                });

                setLaporanData(Array.isArray(data) ? data : data.data || []);
            } catch (err: any) {
                console.error(err);
                setError(err.message || 'Gagal memuat data laporan');
            } finally {
                setLoading(false);
            }
        }

        fetchReports()
    }, [])

    const getStatusColor = (status: string) => {
        switch (status.toUpperCase()) {
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-700'
            case 'VERIFIED':
                return 'bg-cyan-100 text-cyan-700'
            case 'SCHEDULED':
                return 'bg-purple-100 text-purple-700'
            case 'IN_PROGRESS':
                return 'bg-blue-100 text-blue-700'
            case 'COMPLETED':
                return 'bg-emerald-100 text-emerald-700'
            case 'DECLINED':
            case 'REJECTED':
                return 'bg-red-100 text-red-700'
            default:
                return 'bg-gray-100 text-gray-700'
        }
    }

    const getStatusLabel = (status: string) => {
        switch (status.toUpperCase()) {
            case 'PENDING':
                return 'Menunggu'
            case 'VERIFIED':
                return 'Terverifikasi'
            case 'SCHEDULED':
                return 'Dijadwalkan'
            case 'IN_PROGRESS':
                return 'Dalam Pengerjaan'
            case 'COMPLETED':
                return 'Selesai'
            case 'DECLINED':
            case 'REJECTED':
                return 'Ditolak'
            default:
                return status
        }
    }

    const getTimelineDotColor = (status: string) => {
        switch (status.toUpperCase()) {
            case 'PENDING': return 'bg-yellow-500'
            case 'VERIFIED': return 'bg-cyan-500'
            case 'SCHEDULED': return 'bg-purple-500'
            case 'IN_PROGRESS': return 'bg-blue-500'
            case 'COMPLETED': return 'bg-emerald-500'
            case 'DECLINED':
            case 'REJECTED': return 'bg-red-500'
            default: return 'bg-gray-400'
        }
    }

    const groupProgresses = (progresses: Progress[]): StatusGroup[] => {
        const sortedAsc = [...progresses].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        );
        const groups: StatusGroup[] = [];
        for (const p of sortedAsc) {
            const last = groups[groups.length - 1];
            if (last && last.status === p.status) {
                last.entries.push(p);
            } else {
                groups.push({ status: p.status, entries: [p] });
            }
        }
        return groups;
    }

    const renderEvidenceFiles = (entry: Progress) => {
        const files = entry.attachments?.length ? entry.attachments : entry.files;
        if (!files || files.length === 0) return null;
        return (
            <div className="mt-2">
                <span className="text-[10px] font-semibold text-gray-400 flex items-center gap-1 mb-1">
                    <Paperclip className="w-2.5 h-2.5" /> Lampiran:
                </span>
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {files.map((file, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => { setPreviewImgs(files); setCurrentIndex(i); }}
                            className="relative w-12 h-12 flex-shrink-0 rounded overflow-hidden border border-gray-200 hover:opacity-80 hover:ring-2 hover:ring-blue-300 transition-all cursor-pointer"
                        >
                            <Image src={file} alt={`Lampiran ${i + 1}`} fill className="object-cover" />
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    if (loading) return <ReportListSkeleton />


    if (error) {
        return <div className="text-center text-red-500 py-10">{error}</div>
    }

    if (laporanData.length === 0) {
        return <div className="text-center text-gray-500 py-10">Belum ada laporan yang dikirim.</div>
    }

    const nextImage = () => {
        setCurrentIndex((prev) =>
            prev === previewImgs.length - 1 ? 0 : prev + 1
        )
    }

    const prevImage = () => {
        setCurrentIndex((prev) =>
            prev === 0 ? previewImgs.length - 1 : prev - 1
        )
    }


    const filteredData = filterStatus === 'ALL'
        ? laporanData
        : filterStatus === 'IN_PROCESS'
            ? laporanData.filter(r => ['VERIFIED', 'SCHEDULED', 'IN_PROGRESS'].includes(r.status))
            : filterStatus === 'DITOLAK'
                ? laporanData.filter(r => r.status === 'REJECTED' || r.status === 'DECLINED')
                : laporanData.filter(r => r.status === filterStatus);

    return (
        <div className="flex flex-col gap-5">
            {/* Filter Buttons */}
            <div className="flex flex-wrap items-center gap-2">
                <button
                    onClick={() => setFilterStatus('ALL')}
                    className={cn(
                        "inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-full border shadow-sm transition-all cursor-pointer",
                        filterStatus === 'ALL'
                            ? 'bg-gray-800 text-white border-gray-800'
                            : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    )}
                >
                    Semua ({laporanData.length})
                </button>
                <button
                    onClick={() => setFilterStatus('PENDING')}
                    className={cn(
                        "inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-full border shadow-sm transition-all cursor-pointer",
                        filterStatus === 'PENDING'
                            ? 'bg-yellow-500 text-white border-yellow-500'
                            : 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100'
                    )}
                >
                    Menunggu ({laporanData.filter((r) => r.status === 'PENDING').length})
                </button>
                <button
                    onClick={() => setFilterStatus('IN_PROCESS')}
                    className={cn(
                        "inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-full border shadow-sm transition-all cursor-pointer",
                        filterStatus === 'IN_PROCESS'
                            ? 'bg-blue-500 text-white border-blue-500'
                            : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                    )}
                >
                    Dalam Pengerjaan ({laporanData.filter((r) => ['VERIFIED', 'SCHEDULED', 'IN_PROGRESS'].includes(r.status)).length})
                </button>
                <button
                    onClick={() => setFilterStatus('COMPLETED')}
                    className={cn(
                        "inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-full border shadow-sm transition-all cursor-pointer",
                        filterStatus === 'COMPLETED'
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    )}
                >
                    Selesai ({laporanData.filter((r) => r.status === 'COMPLETED').length})
                </button>
                <button
                    onClick={() => setFilterStatus('DITOLAK')}
                    className={cn(
                        "inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-full border shadow-sm transition-all cursor-pointer",
                        filterStatus === 'DITOLAK'
                            ? 'bg-red-500 text-white border-red-500'
                            : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                    )}
                >
                    Ditolak ({laporanData.filter((r) => r.status === 'REJECTED' || r.status === 'DECLINED').length})
                </button>
            </div>

            {filteredData.length === 0 && (
                <div className="text-center text-gray-400 py-10">Tidak ada laporan dengan status ini.</div>
            )}
            {filteredData.map((item, i) => {
                const groups = item.progresses ? groupProgresses(item.progresses) : [];

                return (
                    <div
                        key={i}
                        className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-start gap-4"
                    >

                        {item.files && item.files.length > 0 ? (
                            <div
                                onClick={() => {
                                    setPreviewImgs(item.files)
                                    setCurrentIndex(0)
                                }}
                                className="relative w-16 h-16 cursor-pointer group flex-shrink-0"
                            >
                                <Image
                                    src={item.files[0]}
                                    alt={item.title}
                                    width={64}
                                    height={64}
                                    className="w-full h-full object-cover rounded-md"
                                />

                                {/* Overlay blur + icon Eye */}
                                <div
                                    className="
                                    absolute inset-0 rounded-md 
                                    bg-black/40 
                                    flex items-center justify-center
                                    transition-all

                                    opacity-100        /* MOBILE: selalu terlihat */
                                    sm:opacity-0       /* DESKTOP: default hilang */
                                    sm:group-hover:opacity-100  /* DESKTOP: muncul saat hover */

                                    backdrop-blur-sm
                                "
                                >
                                    <Eye className="text-white w-6 h-6" />
                                </div>
                            </div>
                        ) : (

                            <div className="w-16 h-16 bg-gray-200 rounded-md flex-shrink-0" />
                        )}

                        {/* Info laporan */}
                        <div className="flex-1 text-sm text-gray-700 leading-relaxed min-w-0">
                            <div className="flex items-start justify-between gap-2">
                                <p className="font-semibold text-gray-900 truncate">{item.title}</p>
                                <span
                                    className={cn(
                                        "px-2 py-0.5 text-xs font-medium rounded-full whitespace-nowrap flex-shrink-0",
                                        getStatusColor(item.status)
                                    )}
                                >
                                    {getStatusLabel(item.status)}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-600 flex-shrink-0">Koordinat:</span>
                                <div className="flex items-center gap-2 flex-wrap">
                                    {/* tampilkan koordinat singkat */}
                                    <span className="font-mono bg-gray-100 px-2 py-0.5 rounded-md text-gray-700">
                                        {item.coordinates
                                            ? item.coordinates.length > 9
                                                ? item.coordinates.substring(0, 9) + "..."
                                                : item.coordinates
                                            : "-"}
                                    </span>

                                </div>
                                {item.coordinates && (
                                    <CopyButton
                                        content={`https://www.google.com/maps?q=${item.coordinates}`}
                                        onCopy={() =>
                                            toast.success("Link Google Maps berhasil disalin ke clipboard!", {
                                                style: { backgroundColor: "#22c55e", color: "white" },
                                            })
                                        }
                                        className="bg-blue-600 text-white hover:bg-blue-700 px-2 py-1 rounded-md text-xs transition-all duration-200"
                                    />
                                )}
                            </div>
                            <p className="mt-2">{item.description}</p>

                            {/* Grouped Timeline */}
                            {groups.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-gray-100">
                                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Timeline Laporan</h4>
                                    <div className="relative border-l-2 border-gray-200 ml-2 space-y-4">
                                        {groups.map((group, gIdx) => {
                                            const hasMultiple = group.entries.length > 1;
                                            const latestEntry = group.entries[group.entries.length - 1];

                                            return (
                                                <div key={`${group.status}-${gIdx}`} className="relative pl-5">
                                                    {/* Dot */}
                                                    <div className={cn(
                                                        "absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm",
                                                        getTimelineDotColor(group.status)
                                                    )} />

                                                    <div className="p-3 rounded-lg border border-gray-100 bg-gray-50/80">
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="font-bold text-gray-900 text-xs">
                                                                {getStatusLabel(group.status)}
                                                                {hasMultiple && (
                                                                    <span className="ml-1.5 font-normal text-gray-400">
                                                                        ({group.entries.length} update)
                                                                    </span>
                                                                )}
                                                            </span>
                                                            <time className="text-[10px] font-medium text-indigo-500">
                                                                {new Date(latestEntry.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                            </time>
                                                        </div>

                                                        {/* Scheduled date */}
                                                        {group.status === 'SCHEDULED' && latestEntry.progressDate && (
                                                            <div className="flex items-center gap-1 mb-1.5">
                                                                <CalendarClock className="w-3 h-3 text-purple-400" />
                                                                <span className="text-[11px] text-purple-600 font-medium">
                                                                    Jadwal: {new Date(latestEntry.progressDate).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                                                                </span>
                                                            </div>
                                                        )}

                                                        {/* Single entry content */}
                                                        {!hasMultiple && (
                                                            <>
                                                                {(latestEntry.rencanaAksi || latestEntry.catatan) && (
                                                                    <div className="text-xs text-gray-600 mt-1 space-y-1">
                                                                        {latestEntry.rencanaAksi && (
                                                                            <div>
                                                                                <span className="font-semibold text-gray-500">Rencana Aksi: </span>
                                                                                {latestEntry.rencanaAksi}
                                                                            </div>
                                                                        )}
                                                                        {latestEntry.catatan && (
                                                                            <div className="flex items-start gap-1">
                                                                                <MessageSquare className="w-3 h-3 text-gray-400 mt-0.5 flex-shrink-0" />
                                                                                <span>{latestEntry.catatan}</span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                                {!latestEntry.rencanaAksi && !latestEntry.catatan && group.status === 'PENDING' && (
                                                                    <div className="text-xs text-gray-500">Laporan dibuat</div>
                                                                )}
                                                                {renderEvidenceFiles(latestEntry)}
                                                            </>
                                                        )}

                                                        {/* Multiple entries: sub-timeline */}
                                                        {hasMultiple && (
                                                            <div className="mt-2 space-y-2">
                                                                {[...group.entries].reverse().map((entry, eIdx) => (
                                                                    <div
                                                                        key={entry.id || eIdx}
                                                                        className={cn(
                                                                            "pl-3 border-l-2 text-xs",
                                                                            eIdx === 0 ? "border-blue-300" : "border-gray-200"
                                                                        )}
                                                                    >
                                                                        <div className="flex items-center gap-2 mb-0.5">
                                                                            {eIdx === 0 && (
                                                                                <span className="text-[9px] font-bold text-blue-500 uppercase tracking-wider">Terbaru</span>
                                                                            )}
                                                                            <time className="text-[10px] text-gray-400">
                                                                                {new Date(entry.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                                                            </time>
                                                                        </div>
                                                                        {entry.status === 'SCHEDULED' && entry.progressDate && (
                                                                            <div className="flex items-center gap-1 mb-0.5">
                                                                                <CalendarClock className="w-2.5 h-2.5 text-purple-400" />
                                                                                <span className="text-[10px] text-purple-600 font-medium">
                                                                                    Jadwal: {new Date(entry.progressDate).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                                                                                </span>
                                                                            </div>
                                                                        )}
                                                                        {entry.rencanaAksi && (
                                                                            <div className="text-gray-600">
                                                                                <span className="font-semibold text-gray-500">Rencana Aksi: </span>
                                                                                {entry.rencanaAksi}
                                                                            </div>
                                                                        )}
                                                                        {entry.catatan && (
                                                                            <div className="text-gray-500 flex items-start gap-1 mt-0.5">
                                                                                <MessageSquare className="w-2.5 h-2.5 mt-0.5 flex-shrink-0" />
                                                                                <span>{entry.catatan}</span>
                                                                            </div>
                                                                        )}
                                                                        {renderEvidenceFiles(entry)}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}

            <Dialog open={previewImgs.length > 0} onOpenChange={() => setPreviewImgs([])}>
                <DialogContent className="max-w-4xl p-0 bg-white border-none shadow-none">
                    <DialogClose
                        className="absolute top-3 right-4 z-50 bg-black/50 hover:bg-black/70 text-red-500 
               rounded-full p-2  transition backdrop-blur-md"
                    >
                        <X className="h-4 w-4 sm:h-5 sm:w-5" />
                    </DialogClose>
                    {previewImgs.length > 0 && (
                        <div className="relative w-full">
                            <Image
                                src={previewImgs[currentIndex]}
                                alt="Preview"
                                width={800}
                                height={800}
                                className="w-full h-auto rounded-lg"
                            />

                            {/* Prev Button */}
                            <button
                                onClick={prevImage}
                                className="
        absolute left-3 top-1/2 -translate-y-1/2
        bg-black/40 hover:bg-black/60 
        text-white rounded-full 
        p-2 sm:p-3
        backdrop-blur-sm 
        active:scale-90 transition
    "
                            >
                                <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                            </button>
                            {/* Next Button */}
                            <button
                                onClick={nextImage}
                                className="
        absolute right-3 top-1/2 -translate-y-1/2
        bg-black/40 hover:bg-black/60 
        text-white rounded-full 
        p-2 sm:p-3
        backdrop-blur-sm 
        active:scale-90 transition
    "
                            >
                                <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6" />
                            </button>

                            {/* Counter */}
                            <div
                                className="
        absolute bottom-4 right-4
        bg-black/50 text-white text-xs sm:text-sm 
        px-3 py-1 rounded-full backdrop-blur-sm
    "
                            >
                                {currentIndex + 1} / {previewImgs.length}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

        </div>
    )
}

export default ReportList
