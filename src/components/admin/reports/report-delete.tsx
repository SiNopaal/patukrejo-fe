'use client'

import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/shadcn-io/spinner';
import React from 'react'
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';


interface UpdateReportDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    reportId: number | null;
    onSuccess: () => void;
}

export default function DeleteReportDialog({
    open,
    onOpenChange,
    reportId,
    onSuccess,
}: UpdateReportDialogProps) {

    const [loading, setLoading] = React.useState(false);

    const handleDelete = async () => {
        if (!reportId) return;

        setLoading(true);

        try {
            await apiClient(`/reports/${reportId}`, {
                method: 'DELETE',
            });

            // Tutup dialog lebih dulu biar tidak bentrok dengan re-render
            onOpenChange(false);

            toast.success("Laporan berhasil dihapus", {
                style: { backgroundColor: '#22c55e', color: 'white' },
            });

            // Baru refetch data / trigger optimistic update
            onSuccess();
        } catch (error: any) {
            console.error('Delete failed:', error);
            toast.error(error.message || 'Gagal menghapus laporan');
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className='max-w-md'>
                <DialogHeader>
                    <DialogTitle className='text-center'>Yakin ingin menghapus laporan ini?</DialogTitle>

                </DialogHeader>
                <div className="mb-4 text-center">
                    Laporan yang dihapus tidak dapat dikembalikan lagi.
                </div>
                <DialogFooter className="flex justify-center gap-2">
                    <DialogClose asChild>
                        <Button variant='outline' className=" hover:scale-105" >
                            Batal
                        </Button>
                    </DialogClose>

                    <Button
                        onClick={handleDelete}
                        disabled={loading}
                        className="bg-red-500 text-white hover:bg-red-600 hover:text-white hover:scale-105 transition-all duration-200"
                    >
                        {loading ? <Spinner variant="circle" /> : 'Hapus'}
                    </Button>

                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
