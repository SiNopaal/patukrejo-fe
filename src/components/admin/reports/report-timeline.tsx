'use client';

import React, { useState } from 'react';
import { CheckCircle2, Clock, CalendarClock, Hammer, AlertCircle, PlayCircle, MessageSquare, Paperclip, X, ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogClose } from '@/components/ui/dialog';

interface Progress {
    id: number;
    status: string;
    catatan?: string;
    rencanaAksi?: string;
    createdAt: string;
    progressDate?: string;
    files?: string[];
    attachments?: string[];
    user?: {
        namaLengkap: string;
    };
}

interface ReportTimelineProps {
    progresses: Progress[];
    createdAt: string;
}

interface StatusGroup {
    status: string;
    entries: Progress[];
}

export default function ReportTimeline({ progresses, createdAt }: ReportTimelineProps) {
    const [lightboxImages, setLightboxImages] = useState<string[]>([]);
    const [lightboxIndex, setLightboxIndex] = useState(0);

    const openLightbox = (images: string[], startIndex: number) => {
        setLightboxImages(images);
        setLightboxIndex(startIndex);
    };

    const closeLightbox = () => {
        setLightboxImages([]);
        setLightboxIndex(0);
    };

    // Group consecutive same-status progresses into one timeline node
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

    // Newest group first for display
    groups.reverse();

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'PENDING': return <Clock className="w-5 h-5 text-yellow-500" />;
            case 'VERIFIED': return <CheckCircle2 className="w-5 h-5 text-blue-500" />;
            case 'SCHEDULED': return <CalendarClock className="w-5 h-5 text-purple-500" />;
            case 'IN_PROGRESS': return <Hammer className="w-5 h-5 text-orange-500" />;
            case 'COMPLETED': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
            case 'DECLINED': return <AlertCircle className="w-5 h-5 text-red-500" />;
            default: return <PlayCircle className="w-5 h-5 text-gray-500" />;
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'PENDING': return 'Laporan Dibuat';
            case 'VERIFIED': return 'Diverifikasi';
            case 'SCHEDULED': return 'Dijadwalkan';
            case 'IN_PROGRESS': return 'Dalam Pengerjaan';
            case 'COMPLETED': return 'Pekerjaan Selesai';
            case 'DECLINED': return 'Ditolak';
            default: return status;
        }
    };

    const renderEvidenceFiles = (entry: Progress) => {
        const files = entry.attachments?.length ? entry.attachments : entry.files;
        if (!files || files.length === 0) return null;
        return (
            <div className="mt-3">
                <span className="block text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1">
                    <Paperclip className="w-3 h-3" /> Lampiran Bukti:
                </span>
                <div className="flex gap-2 overflow-x-auto pb-2">
                    {files.map((file, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => openLightbox(files, i)}
                            className="relative w-20 h-20 flex-shrink-0 rounded-md overflow-hidden border border-gray-200 hover:opacity-80 hover:ring-2 hover:ring-blue-300 transition-all cursor-pointer"
                        >
                            <Image src={file} alt={`Evidence ${i + 1}`} fill className="object-cover" />
                        </button>
                    ))}
                </div>
            </div>
        );
    };

    const renderEntryContent = (entry: Progress, showDate: boolean = true) => (
        <div>
            {showDate && (
                <span className="text-xs text-gray-400">
                    {new Date(entry.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
            )}
            {/* Show scheduled date for SCHEDULED entries */}
            {entry.status === 'SCHEDULED' && entry.progressDate && (
                <div className="flex items-center gap-1 mt-0.5">
                    <CalendarClock className="w-3 h-3 text-purple-400" />
                    <span className="text-xs text-purple-600 font-medium">
                        Jadwal: {new Date(entry.progressDate).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                </div>
            )}
            {(entry.rencanaAksi || entry.catatan) && (
                <div className="mt-2 text-sm text-gray-700 bg-white p-3 rounded border border-gray-100">
                    {entry.rencanaAksi && (
                        <div className="mb-1">
                            <span className="block text-xs font-semibold text-gray-500 mb-0.5">Rencana Aksi:</span>
                            {entry.rencanaAksi}
                        </div>
                    )}
                    {entry.catatan && (
                        <div>
                            <span className="block text-xs font-semibold text-gray-500 mb-0.5 flex items-center gap-1">
                                <MessageSquare className="w-3 h-3" /> Catatan:
                            </span>
                            {entry.catatan}
                        </div>
                    )}
                </div>
            )}
            {renderEvidenceFiles(entry)}
        </div>
    );

    return (
        <>
            <div className="relative border-l-2 border-gray-100 ml-4 space-y-8 pb-4">
                {groups.map((group, gIdx) => {
                    const latestEntry = group.entries[group.entries.length - 1];
                    const hasMultiple = group.entries.length > 1;
                    // Show sub-entries newest-first within the card
                    const subEntries = hasMultiple ? [...group.entries].reverse() : [];

                    return (
                        <div key={`${group.status}-${gIdx}`} className="relative pl-6">
                            {/* Timeline Node Icon */}
                            <div className="absolute -left-3.5 top-0 bg-white p-1 rounded-full border border-gray-100 shadow-sm">
                                {getStatusIcon(group.status)}
                            </div>

                            <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 shadow-sm">
                                {/* Header */}
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <h4 className="font-semibold text-gray-900">
                                            {getStatusLabel(group.status)}
                                            {hasMultiple && (
                                                <span className="ml-2 text-xs font-normal text-gray-400">
                                                    ({group.entries.length} update)
                                                </span>
                                            )}
                                        </h4>
                                        <span className="text-xs text-gray-500">
                                            {new Date(latestEntry.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                                        </span>
                                        {/* Show scheduled date for the latest SCHEDULED entry */}
                                        {group.status === 'SCHEDULED' && latestEntry.progressDate && (
                                            <div className="flex items-center gap-1 mt-1">
                                                <CalendarClock className="w-3 h-3 text-purple-400" />
                                                <span className="text-xs text-purple-600 font-medium">
                                                    Jadwal: {new Date(latestEntry.progressDate).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    {latestEntry.user && (
                                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full font-medium">
                                            {latestEntry.user.namaLengkap}
                                        </span>
                                    )}
                                </div>

                                {/* Single entry: show content directly */}
                                {!hasMultiple && (
                                    <>
                                        {(latestEntry.rencanaAksi || latestEntry.catatan) && (
                                            <div className="mt-3 text-sm text-gray-700 bg-white p-3 rounded border border-gray-100">
                                                {latestEntry.rencanaAksi && (
                                                    <div className="mb-2">
                                                        <span className="block text-xs font-semibold text-gray-500 mb-1">Rencana Aksi:</span>
                                                        {latestEntry.rencanaAksi}
                                                    </div>
                                                )}
                                                {latestEntry.catatan && (
                                                    <div>
                                                        <span className="block text-xs font-semibold text-gray-500 mb-1 flex items-center gap-1">
                                                            <MessageSquare className="w-3 h-3" /> Catatan:
                                                        </span>
                                                        {latestEntry.catatan}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {renderEvidenceFiles(latestEntry)}
                                    </>
                                )}

                                {/* Multiple entries: show each as a sub-entry inside the card */}
                                {hasMultiple && (
                                    <div className="mt-3 space-y-3">
                                        {subEntries.map((entry, eIdx) => (
                                            <div
                                                key={entry.id || eIdx}
                                                className={`relative pl-4 border-l-2 ${
                                                    eIdx === 0
                                                        ? 'border-blue-300'
                                                        : 'border-gray-200'
                                                }`}
                                            >
                                                {/* Sub-entry dot */}
                                                <div className={`absolute -left-[5px] top-1 w-2 h-2 rounded-full ${
                                                    eIdx === 0 ? 'bg-blue-400' : 'bg-gray-300'
                                                }`} />

                                                {eIdx === 0 && (
                                                    <span className="text-[10px] font-semibold text-blue-500 uppercase tracking-wider">Terbaru</span>
                                                )}
                                                {renderEntryContent(entry, true)}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}

                {/* Base Node: Report Created */}
                {!sortedAsc.find(p => p.status === 'PENDING') && (
                    <div className="relative pl-6 opacity-70">
                        <div className="absolute -left-3.5 top-0 bg-white p-1 rounded-full border border-gray-100 shadow-sm">
                            <Clock className="w-5 h-5 text-gray-400" />
                        </div>
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 shadow-sm">
                            <h4 className="font-semibold text-gray-900">Laporan Dibuat</h4>
                            <span className="text-xs text-gray-500">
                                {new Date(createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                            </span>
                            <div className="mt-2 text-sm text-gray-600">Pelapor mengirimkan laporan ke sistem.</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Image Lightbox */}
            <Dialog open={lightboxImages.length > 0} onOpenChange={closeLightbox}>
                <DialogContent className="max-w-4xl p-0 bg-transparent border-none shadow-none [&>button]:hidden">
                    <DialogClose
                        className="absolute top-3 right-3 z-50 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition backdrop-blur-md"
                    >
                        <X className="h-4 w-4 sm:h-5 sm:w-5" />
                    </DialogClose>
                    {lightboxImages.length > 0 && (
                        <div className="relative w-full flex items-center justify-center">
                            <Image
                                src={lightboxImages[lightboxIndex]}
                                alt="Preview"
                                width={900}
                                height={900}
                                className="max-h-[85vh] w-auto h-auto object-contain rounded-lg"
                            />

                            {lightboxImages.length > 1 && (
                                <>
                                    <button
                                        onClick={() => setLightboxIndex(prev => prev === 0 ? lightboxImages.length - 1 : prev - 1)}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 sm:p-3 backdrop-blur-sm active:scale-90 transition"
                                    >
                                        <ArrowLeft className="h-5 w-5" />
                                    </button>
                                    <button
                                        onClick={() => setLightboxIndex(prev => prev === lightboxImages.length - 1 ? 0 : prev + 1)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 sm:p-3 backdrop-blur-sm active:scale-90 transition"
                                    >
                                        <ArrowRight className="h-5 w-5" />
                                    </button>
                                    <div className="absolute bottom-4 right-4 bg-black/50 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm">
                                        {lightboxIndex + 1} / {lightboxImages.length}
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
