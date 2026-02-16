'use client';

import { createClient } from '@/lib/supabase/client';
import { GlassButton, GlassInput } from '@/components/glass';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

export function FolderDetailActions({
  folderId,
  folderName,
}: {
  folderId: string;
  folderName: string;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(folderName);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    const { error } = await supabase
      .from('folders')
      .update({ name: name.trim() })
      .eq('id', folderId);
    if (error) toast.error(error.message);
    else {
      toast.success('Folder renamed');
      setEditOpen(false);
      router.refresh();
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this folder? Sets inside will be unlinked, not deleted.'))
      return;
    // Unlink sets first
    await supabase
      .from('sets')
      .update({ folder_id: null })
      .eq('folder_id', folderId);

    const { error } = await supabase
      .from('folders')
      .delete()
      .eq('id', folderId);
    if (error) toast.error(error.message);
    else {
      toast.success('Folder deleted');
      router.push('/folders');
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="rounded-lg p-2 text-purple-400 hover:bg-purple-100">
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="glass-strong border-purple-200/30">
          <DropdownMenuItem onClick={() => setEditOpen(true)}>
            <Pencil className="mr-2 h-4 w-4" /> Rename
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={handleDelete}
            className="text-red-600 focus:text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="glass-strong border-purple-200/30 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-purple-900">Rename folder</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRename} className="space-y-4">
            <GlassInput
              id="rename"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <GlassButton variant="ghost" type="button" onClick={() => setEditOpen(false)}>
                Cancel
              </GlassButton>
              <GlassButton variant="primary" type="submit" disabled={loading}>
                Save
              </GlassButton>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
