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
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

export function FolderActions() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Folder name is required');
      return;
    }
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error('Not authenticated');
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from('folders')
      .insert({ user_id: user.id, name: name.trim() });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Folder created');
      setName('');
      setOpen(false);
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <GlassButton variant="primary">
          <Plus className="h-4 w-4" /> New Folder
        </GlassButton>
      </DialogTrigger>
      <DialogContent className="glass-strong border-purple-200/30 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-purple-900">Create folder</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleCreate} className="space-y-4">
          <GlassInput
            id="folder-name"
            label="Name"
            placeholder="My folder"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <GlassButton
              variant="ghost"
              type="button"
              onClick={() => setOpen(false)}
            >
              Cancel
            </GlassButton>
            <GlassButton variant="primary" type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create'}
            </GlassButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
