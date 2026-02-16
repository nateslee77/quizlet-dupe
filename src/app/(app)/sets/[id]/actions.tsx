'use client';

import { createClient } from '@/lib/supabase/client';
import { GlassButton } from '@/components/glass';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Copy, FolderOpen, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import type { Folder } from '@/types/database';

export function SetDetailActions({ setId }: { setId: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [moveOpen, setMoveOpen] = useState(false);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string>('none');

  useEffect(() => {
    if (moveOpen) {
      supabase
        .from('folders')
        .select('*')
        .order('name')
        .then(({ data }) => setFolders(data || []));
    }
  }, [moveOpen]);

  const handleDelete = async () => {
    if (!confirm('Delete this set and all its questions?')) return;
    const { error } = await supabase.from('sets').delete().eq('id', setId);
    if (error) toast.error(error.message);
    else {
      toast.success('Set deleted');
      router.push('/dashboard');
    }
  };

  const handleDuplicate = async () => {
    try {
      const { data: original } = await supabase
        .from('sets')
        .select('*')
        .eq('id', setId)
        .single();
      if (!original) throw new Error('Set not found');

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: newSet, error: setErr } = await supabase
        .from('sets')
        .insert({
          user_id: user.id,
          title: `${original.title} (Copy)`,
          description: original.description,
          folder_id: original.folder_id,
        })
        .select()
        .single();
      if (setErr) throw setErr;

      const { data: questions } = await supabase
        .from('questions')
        .select('*')
        .eq('set_id', setId)
        .order('position');

      if (questions && questions.length > 0) {
        const rows = questions.map((q) => ({
          set_id: newSet.id,
          type: q.type,
          prompt: q.prompt,
          answer: q.answer,
          choices: q.choices,
          correct_index: q.correct_index,
          explanation: q.explanation,
          position: q.position,
        }));
        await supabase.from('questions').insert(rows);
      }

      toast.success('Set duplicated');
      router.push(`/sets/${newSet.id}`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleMove = async () => {
    const folderId = selectedFolder === 'none' ? null : selectedFolder;
    const { error } = await supabase
      .from('sets')
      .update({ folder_id: folderId })
      .eq('id', setId);
    if (error) toast.error(error.message);
    else {
      toast.success('Set moved');
      setMoveOpen(false);
      router.refresh();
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
          <DropdownMenuItem onClick={() => router.push(`/sets/${setId}/edit`)}>
            <Pencil className="mr-2 h-4 w-4" /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDuplicate}>
            <Copy className="mr-2 h-4 w-4" /> Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setMoveOpen(true)}>
            <FolderOpen className="mr-2 h-4 w-4" /> Move to folder
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleDelete}
            className="text-red-600 focus:text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={moveOpen} onOpenChange={setMoveOpen}>
        <DialogContent className="glass-strong border-purple-200/30 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-purple-900">Move to folder</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Select value={selectedFolder} onValueChange={setSelectedFolder}>
              <SelectTrigger className="rounded-xl border-purple-200/40 bg-white/60">
                <SelectValue placeholder="Select folder" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No folder</SelectItem>
                {folders.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex justify-end gap-2">
              <GlassButton variant="ghost" onClick={() => setMoveOpen(false)}>
                Cancel
              </GlassButton>
              <GlassButton variant="primary" onClick={handleMove}>
                Move
              </GlassButton>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
