'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/shadcn-io/spinner';
import { toast } from 'sonner';
import { CheckCircle, CalendarClock, Hammer, CheckSquare, XCircle, RefreshCw, Paperclip } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface WorkflowActionPanelProps {
    reportId: number;
    reportStatus: string;
    onSuccess: (newStatus: string) => void;
}

type ActionType = 'VERIFY' | 'SCHEDULE' | 'RESCHEDULE' | 'PROGRESS' | 'COMPLETE' | 'DECLINE' | null;

export default function WorkflowActionPanel({
    reportId,
    reportStatus,
    onSuccess,
}: WorkflowActionPanelProps) {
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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            if (files.length > 3) {
                toast.error("Maksimal hanya boleh melampirkan 3 file");
                return;
            }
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
                setLoading(false); return;
            }
            endpoint = `/reports/${reportId}/schedule`;
            payload = { scheduledAt: new Date(scheduledAt).toISOString(), rencanaAksi, catatan };
            newStatus = 'SCHEDULED';
        } else if (action === 'RESCHEDULE') {
            if (!scheduledAt || !rencanaAksi) {
                toast.error("Tanggal dan rencana aksi wajib diisi!");
                setLoading(false); return;
            }
            endpoint = `/reports/${reportId}/reschedule`;
            payload = { scheduledAt: new Date(scheduledAt).toISOString(), rencanaAksi, ...(catatan ? { catatan } : {}) };
            newStatus = 'SCHEDULED'; // Status tetap SCHEDULED
        } else if (action === 'PROGRESS') {
            if (!rencanaAksi) {
                toast.error("Rencana aksi wajib diisi!");
                setLoading(false); return;
            }
            endpoint = `/reports/${reportId}/progress`;
            if (evidenceFiles.length > 0) {
                isFormData = true;
                payload = new FormData();
                payload.append('rencanaAksi', rencanaAksi);
                if (catatan) payload.append('catatan', catatan);
                evidenceFiles.forEach((file) => payload.append('files', file));
            } else {
                payload = { rencanaAksi, catatan };
            }
            newStatus = 'IN_PROGRESS';
        } else if (action === 'COMPLETE') {
            if (evidenceFiles.length === 0) {
                toast.error("Anda WAJIB mengunggah file bukti (evidence) sebelum menyelesaikan laporan!");
                setLoading(false); return;
            }
            endpoint = `/reports/${reportId}/complete`;
            isFormData = true;
            payload = new FormData();
            if (catatan) payload.append('catatan', catatan);
            if (responseMsg) payload.append('response', responseMsg);
            evidenceFiles.forEach((file) => payload.append('files', file));
            newStatus = 'COMPLETED';
        } else if (action === 'DECLINE') {
            if (!reason) {
                toast.error("Alasan penolakan wajib diisi!");
                setLoading(false); return;
            }
            endpoint = `/reports/${reportId}/decline`;
            payload = { reason };
            newStatus = 'DECLINED';
        }

        const method = action === 'RESCHEDULE' ? 'PATCH' : 'POST';

        try {
            await apiClient(endpoint, {
                method,
                body: isFormData ? payload : JSON.stringify(payload),
            });

            toast.success(
                action === 'RESCHEDULE'
                    ? 'Jadwal berhasil diperbarui'
                    : 'Progress laporan berhasil diperbarui'
            );
            resetForm();
            onSuccess(newStatus); 
        } catch (error: any) {
            console.error(error);
            const msg = typeof error?.message === 'string'
                ? error.message
                : Array.isArray(error?.message)
                    ? error.message.join(', ')
                    : 'Terjadi kesalahan sistem';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    if (reportStatus === 'COMPLETED' || reportStatus === 'DECLINED' || reportStatus === 'REJECTED') {
        return (
            <div className="bg-gray-50 rounded-lg p-6 text-center">
                <CheckCircle className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <h3 className="text-gray-900 font-medium">Laporan Selesai / Ditutup</h3>
                <p className="text-sm text-gray-500 mt-1">Laporan ini sudah berada di state akhir dan tidak dapat diperbarui lagi.</p>
            </div>
        );
    }

    if (!action) {
        return (
            <div className="grid grid-cols-1 gap-3">
                {reportStatus === 'PENDING' && (
                    <>
                        <Button variant="outline" className="justify-start border-blue-200 hover:bg-blue-50 text-blue-700 h-12" onClick={() => setAction('VERIFY')}>
                            <CheckCircle className="mr-3 h-5 w-5" /> Verifikasi Laporan Masuk
                        </Button>
                        <Button variant="outline" className="justify-start border-red-200 hover:bg-red-50 text-red-700 h-12" onClick={() => setAction('DECLINE')}>
                            <XCircle className="mr-3 h-5 w-5" /> Tolak Laporan Ini
                        </Button>
                    </>
                )}
                {reportStatus === 'VERIFIED' && (
                    <Button variant="outline" className="justify-start border-yellow-200 hover:bg-yellow-50 text-yellow-700 h-12" onClick={() => setAction('SCHEDULE')}>
                        <CalendarClock className="mr-3 h-5 w-5" /> Jadwalkan Pengerjaan
                    </Button>
                )}
                {reportStatus === 'SCHEDULED' && (
                    <>
                        <Button variant="outline" className="justify-start border-purple-200 hover:bg-purple-50 text-purple-700 h-12" onClick={() => setAction('PROGRESS')}>
                            <Hammer className="mr-3 h-5 w-5" /> Mulai Pengerjaan (In Progress)
                        </Button>
                        <Button variant="outline" className="justify-start border-amber-200 hover:bg-amber-50 text-amber-700 h-12" onClick={() => setAction('RESCHEDULE')}>
                            <RefreshCw className="mr-3 h-5 w-5" /> Jadwalkan Ulang (Reschedule)
                        </Button>
                    </>
                )}
                {reportStatus === 'IN_PROGRESS' && (
                    <>
                        <Button variant="outline" className="justify-start border-orange-200 hover:bg-orange-50 text-orange-700 h-12" onClick={() => setAction('PROGRESS')}>
                            <Hammer className="mr-3 h-5 w-5" /> Update Progress Pengerjaan
                        </Button>
                        <Button variant="outline" className="justify-start border-green-200 hover:bg-green-50 text-green-700 h-12" onClick={() => setAction('COMPLETE')}>
                            <CheckSquare className="mr-3 h-5 w-5" /> Selesaikan Laporan
                        </Button>
                    </>
                )}
                {/* Fallback decline */}
                {reportStatus !== 'PENDING' && (
                     <Button variant="outline" className="justify-start border-red-200 hover:bg-red-50 text-red-700 h-12 mt-4" onClick={() => setAction('DECLINE')}>
                        <XCircle className="mr-3 h-5 w-5" /> Batalkan / Tolak Laporan
                     </Button>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center mb-4 border-b pb-3">
                <Button variant="ghost" size="sm" onClick={() => setAction(null)} className="h-8 px-2 -ml-2 text-gray-500">
                    ← Batal
                </Button>
                <span className="font-semibold text-gray-700 ml-2">
                    {action === 'VERIFY' ? 'Verifikasi Laporan' : 
                     action === 'SCHEDULE' ? 'Jadwalkan Penanganan' :
                     action === 'RESCHEDULE' ? 'Jadwalkan Ulang' :
                     action === 'PROGRESS' ? 'Update Progress' :
                     action === 'COMPLETE' ? 'Selesaikan Laporan' : 'Tolak Laporan'}
                </span>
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

            {action === 'RESCHEDULE' && (
                <div className="space-y-3">
                    <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">
                        <RefreshCw className="inline-block w-4 h-4 mr-1.5 -mt-0.5" />
                        Jadwalkan ulang tanpa mengubah status laporan. Data jadwal sebelumnya akan diperbarui.
                    </div>
                    <div className="space-y-1">
                        <Label>Tanggal Penjadwalan Baru <span className="text-red-500">*</span></Label>
                        <Input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <Label>Rencana Aksi Baru <span className="text-red-500">*</span></Label>
                        <Textarea placeholder="Contoh: Reschedule survei ke minggu depan" value={rencanaAksi} onChange={e => setRencanaAksi(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <Label>Alasan Reschedule (Opsional)</Label>
                        <Textarea placeholder="Contoh: Material belum tersedia..." value={catatan} onChange={e => setCatatan(e.target.value)} />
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
                    <div className="space-y-1">
                        <Label className="flex items-center gap-1.5"><Paperclip className="w-3.5 h-3.5" /> Lampiran Dokumen (Opsional)</Label>
                        <div className="flex flex-col gap-2">
                            <Input type="file" multiple accept="image/*,.pdf" onChange={handleFileChange} className="cursor-pointer" />
                            {evidenceFiles.length > 0 && (
                                <span className="text-xs text-green-600 font-medium">{evidenceFiles.length} file dipilih</span>
                            )}
                            <span className="text-xs text-gray-500">Opsional. Lampirkan foto/dokumen pendukung (Maks. 3 file, &lt; 2MB/file).</span>
                        </div>
                    </div>
                </div>
            )}

            {action === 'COMPLETE' && (
                <div className="space-y-3">
                    <div className="space-y-1">
                        <Label>Bukti Pekerjaan (Evidence) <span className="text-red-500">*</span></Label>
                        <div className="flex flex-col gap-2">
                            <Input type="file" multiple accept="image/*,.pdf" onChange={handleFileChange} className="cursor-pointer" />
                            {evidenceFiles.length > 0 && (
                                <span className="text-xs text-green-600 font-medium">{evidenceFiles.length} file dipilih</span>
                            )}
                            <span className="text-xs text-gray-500">Wajib melampirkan foto hasil pekerjaan (Maksimal 3 file, &lt; 2MB/file).</span>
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

            <div className="mt-6 pt-4 border-t">
                <Button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white hover:bg-blue-700 h-12 text-md"
                >
                    {loading ? <Spinner variant="circle" /> : action === 'RESCHEDULE' ? 'Perbarui Jadwal' : 'Simpan Progress'}
                </Button>
            </div>
        </div>
    );
}
