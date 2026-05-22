'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/shadcn-io/spinner';
import { toast } from 'sonner';
import { X, CheckCircle, CalendarClock, Hammer, CheckSquare, XCircle, UploadCloud } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface UpdateReportDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    reportId: number | null;
    reportStatus?: string;
    onSuccess: (newStatus: string, response: string) => void;
}

type ActionType = 'VERIFY' | 'SCHEDULE' | 'PROGRESS' | 'COMPLETE' | 'DECLINE' | null;

export default function UpdateReportDialog({
    open,
    onOpenChange,
    reportId,
    reportStatus,
    onSuccess,
}: UpdateReportDialogProps) {
    const [action, setAction] = useState<ActionType>(null);
    const [loading, setLoading] = useState(false);

    // Form states
    const [catatan, setCatatan] = useState('');
    const [rencanaAksi, setRencanaAksi] = useState('');
    const [scheduledAt, setScheduledAt] = useState('');
    const [reason, setReason] = useState('');
    const [responseMsg, setResponseMsg] = useState('');
    const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);

    const resetForm = () => {
        setAction(null);
        setCatatan('');
        setRencanaAksi('');
        setScheduledAt('');
        setReason('');
        setResponseMsg('');
        setEvidenceFiles([]);
    };

    const handleClose = () => {
        resetForm();
        onOpenChange(false);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            if (files.length > 3) {
                toast.error("Maksimal hanya boleh melampirkan 3 file");
                return;
            }
            
            // Check file sizes
            const oversized = files.find(f => f.size > 2 * 1024 * 1024);
            if (oversized) {
                toast.error(`File ${oversized.name} terlalu besar. Maksimal 2MB per file.`);
                return;
            }

            setEvidenceFiles(files);
        }
    };

    const handleSubmit = async () => {
        if (!reportId || !action) return;

        setLoading(true);
        let endpoint = '';
        let payload: any = {};
        let isFormData = false;
        let newStatus = '';
        
        // Setup payload based on action
        if (action === 'VERIFY') {
            endpoint = `/reports/${reportId}/verify`;
            payload = { catatan };
            newStatus = 'VERIFIED';
        } else if (action === 'SCHEDULE') {
            if (!scheduledAt || !rencanaAksi) {
                toast.error("Tanggal dan rencana aksi wajib diisi!");
                setLoading(false);
                return;
            }
            endpoint = `/reports/${reportId}/schedule`;
            payload = { 
                scheduledAt: new Date(scheduledAt).toISOString(), 
                rencanaAksi, 
                catatan 
            };
            newStatus = 'SCHEDULED';
        } else if (action === 'PROGRESS') {
            if (!rencanaAksi) {
                toast.error("Rencana aksi wajib diisi!");
                setLoading(false);
                return;
            }
            endpoint = `/reports/${reportId}/progress`;
            payload = { rencanaAksi, catatan };
            newStatus = 'IN_PROGRESS';
        } else if (action === 'COMPLETE') {
            if (evidenceFiles.length === 0) {
                toast.error("Anda WAJIB mengunggah file bukti (evidence) sebelum menyelesaikan laporan!");
                setLoading(false);
                return;
            }

            endpoint = `/reports/${reportId}/complete`;
            isFormData = true;
            payload = new FormData();
            if (catatan) payload.append('catatan', catatan);
            if (responseMsg) payload.append('response', responseMsg);
            evidenceFiles.forEach((file) => {
                payload.append('files', file); // API expects 'files' array
            });
            newStatus = 'COMPLETED';
        } else if (action === 'DECLINE') {
            if (!reason) {
                toast.error("Alasan penolakan wajib diisi!");
                setLoading(false);
                return;
            }
            endpoint = `/reports/${reportId}/decline`;
            payload = { reason };
            newStatus = 'DECLINED';
        }

        try {
            await apiClient(endpoint, {
                method: 'POST',
                body: isFormData ? payload : JSON.stringify(payload),
            });

            toast.success(`Laporan berhasil diperbarui`, {
                style: { backgroundColor: "#22c55e", color: "white" },
            });

            handleClose();
            // Trigger optimistic update on parent
            onSuccess(newStatus, action === 'COMPLETE' ? responseMsg : reason); 
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || 'Terjadi kesalahan sistem');
        } finally {
            setLoading(false);
        }
    };

    // Render action selection if no action is chosen yet
    const renderActionSelection = () => {
        return (
            <div className="grid grid-cols-1 gap-3 mt-4">
                {reportStatus === 'PENDING' && (
                    <>
                        <Button variant="outline" className="justify-start border-blue-200 hover:bg-blue-50 text-blue-700" onClick={() => setAction('VERIFY')}>
                            <CheckCircle className="mr-2 h-5 w-5" /> Verifikasi Laporan
                        </Button>
                        <Button variant="outline" className="justify-start border-red-200 hover:bg-red-50 text-red-700" onClick={() => setAction('DECLINE')}>
                            <XCircle className="mr-2 h-5 w-5" /> Tolak Laporan
                        </Button>
                    </>
                )}
                {reportStatus === 'VERIFIED' && (
                    <Button variant="outline" className="justify-start border-yellow-200 hover:bg-yellow-50 text-yellow-700" onClick={() => setAction('SCHEDULE')}>
                        <CalendarClock className="mr-2 h-5 w-5" /> Jadwalkan Pengerjaan
                    </Button>
                )}
                {reportStatus === 'SCHEDULED' && (
                    <Button variant="outline" className="justify-start border-purple-200 hover:bg-purple-50 text-purple-700" onClick={() => setAction('PROGRESS')}>
                        <Hammer className="mr-2 h-5 w-5" /> Mulai Pengerjaan (In Progress)
                    </Button>
                )}
                {reportStatus === 'IN_PROGRESS' && (
                    <Button variant="outline" className="justify-start border-green-200 hover:bg-green-50 text-green-700" onClick={() => setAction('COMPLETE')}>
                        <CheckSquare className="mr-2 h-5 w-5" /> Selesaikan Laporan
                    </Button>
                )}
                {/* Fallback decline available from most states except terminal */}
                {reportStatus !== 'PENDING' && reportStatus !== 'COMPLETED' && reportStatus !== 'DECLINED' && reportStatus !== 'REJECTED' && (
                     <Button variant="outline" className="justify-start border-red-200 hover:bg-red-50 text-red-700 mt-4" onClick={() => setAction('DECLINE')}>
                        <XCircle className="mr-2 h-5 w-5" /> Batalkan / Tolak Laporan
                     </Button>
                )}
                
                {(reportStatus === 'COMPLETED' || reportStatus === 'DECLINED' || reportStatus === 'REJECTED') && (
                    <div className="p-4 bg-gray-100 rounded-md text-center text-gray-500 text-sm">
                        Laporan ini sudah selesai atau ditolak dan tidak dapat diubah lagi.
                    </div>
                )}
            </div>
        );
    };

    const renderActionForm = () => {
        return (
            <div className="space-y-4 mt-4 animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-center mb-4">
                    <Button variant="ghost" size="sm" onClick={() => setAction(null)} className="h-8 px-2 -ml-2 text-gray-500">
                        ← Kembali
                    </Button>
                </div>
                
                {action === 'VERIFY' && (
                    <div className="space-y-3">
                        <Label>Catatan Verifikasi (Opsional)</Label>
                        <Textarea placeholder="Contoh: Laporan valid, butuh penanganan segera" value={catatan} onChange={e => setCatatan(e.target.value)} />
                    </div>
                )}
                
                {action === 'SCHEDULE' && (
                    <div className="space-y-3">
                        <div className="space-y-1">
                            <Label>Tanggal Penjadwalan <span className="text-red-500">*</span></Label>
                            <Input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <Label>Rencana Aksi <span className="text-red-500">*</span></Label>
                            <Textarea placeholder="Contoh: Tim teknis akan survei ke lokasi" value={rencanaAksi} onChange={e => setRencanaAksi(e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <Label>Catatan Tambahan (Opsional)</Label>
                            <Textarea placeholder="Catatan internal..." value={catatan} onChange={e => setCatatan(e.target.value)} />
                        </div>
                    </div>
                )}

                {action === 'PROGRESS' && (
                    <div className="space-y-3">
                        <div className="space-y-1">
                            <Label>Rencana Aksi / Progress Saat Ini <span className="text-red-500">*</span></Label>
                            <Textarea placeholder="Contoh: Pengerjaan aspal jalan sedang dilakukan" value={rencanaAksi} onChange={e => setRencanaAksi(e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <Label>Catatan (Opsional)</Label>
                            <Textarea placeholder="..." value={catatan} onChange={e => setCatatan(e.target.value)} />
                        </div>
                    </div>
                )}

                {action === 'COMPLETE' && (
                    <div className="space-y-3">
                        <div className="space-y-1">
                            <Label>Bukti Pekerjaan (Evidence) <span className="text-red-500">*</span></Label>
                            <div className="flex flex-col gap-2">
                                <Input 
                                    type="file" 
                                    multiple 
                                    accept="image/*,.pdf" 
                                    onChange={handleFileChange}
                                    className="cursor-pointer"
                                />
                                {evidenceFiles.length > 0 && (
                                    <span className="text-xs text-green-600 font-medium">
                                        {evidenceFiles.length} file dipilih
                                    </span>
                                )}
                                <span className="text-xs text-gray-500">
                                    Wajib melampirkan foto hasil pekerjaan (Maksimal 3 file, &lt; 2MB/file).
                                </span>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label>Respon Publik (Dilihat oleh pelapor)</Label>
                            <Textarea placeholder="Pekerjaan selesai, terima kasih atas laporannya." value={responseMsg} onChange={e => setResponseMsg(e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <Label>Catatan Internal (Opsional)</Label>
                            <Textarea placeholder="Penyelesaian memakan biaya xyz..." value={catatan} onChange={e => setCatatan(e.target.value)} />
                        </div>
                    </div>
                )}

                {action === 'DECLINE' && (
                    <div className="space-y-3">
                        <div className="space-y-1">
                            <Label>Alasan Penolakan <span className="text-red-500">*</span></Label>
                            <Textarea placeholder="Contoh: Bukan wewenang desa, duplikat laporan, dll." value={reason} onChange={e => setReason(e.target.value)} />
                        </div>
                    </div>
                )}

                <DialogFooter className="mt-6 pt-4 border-t">
                    <Button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-800 text-white hover:scale-[1.02] transition-transform"
                    >
                        {loading ? <Spinner variant="circle" /> : 'Konfirmasi Tindakan'}
                    </Button>
                </DialogFooter>
            </div>
        );
    };

    return (
        <Dialog open={open} onOpenChange={(val) => {
            if (!val) handleClose();
        }}>
            <DialogContent className="max-w-md">
                <DialogHeader className='flex flex-row justify-between items-center'>
                    <DialogTitle>Update Status Laporan</DialogTitle>
                    <DialogClose onClick={handleClose} className="hover:text-red-500 transition-colors">
                        <X className='h-5 w-5' />
                    </DialogClose>
                </DialogHeader>

                <div className="py-2">
                    <div className="mb-4">
                        <span className="text-sm text-gray-500">Status saat ini: </span>
                        <span className="font-semibold text-gray-900 ml-1">{reportStatus}</span>
                    </div>
                    
                    {!action ? renderActionSelection() : renderActionForm()}
                </div>
            </DialogContent>
        </Dialog>
    );
}
