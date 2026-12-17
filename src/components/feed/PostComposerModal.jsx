import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { postsApi } from '../../api/postsApi.js';
import { errMsg } from '../../api/axiosClient.js';
import { EDUCATION_LEVELS, POST_TYPES } from '../../config/roleConfig.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import Avatar from '../ui/Avatar.jsx';
import Modal from '../ui/Modal.jsx';
import Spinner from '../ui/Spinner.jsx';
import ToggleChips from '../ui/ToggleChips.jsx';

export default function PostComposerModal() {
  const { composer, closeComposer } = useUI();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState('update');
  const [city, setCity] = useState('');
  const [level, setLevel] = useState('');
  const [files, setFiles] = useState([]);

  useEffect(() => {
    if (composer.open) { setPostType(composer.type || 'update'); setCity(user?.city || ''); }
  }, [composer.open, composer.type, user?.city]);

  const previews = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file) })), [files]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  const reset = () => { setContent(''); setFiles([]); setLevel(''); };
  const create = useMutation({
    mutationFn: (fd) => postsApi.create(fd),
    onSuccess: () => { toast.success('Posted!'); reset(); closeComposer(); qc.invalidateQueries({ queryKey: ['feed'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });

  const submit = (e) => {
    e.preventDefault();
    if (!content.trim()) return toast.error('Write something first');
    const fd = new FormData();
    fd.append('content', content.trim());
    fd.append('postType', postType);
    if (city) fd.append('city', city);
    if (level) fd.append('educationLevelTag', level);
    files.forEach((f) => fd.append('media', f));
    return create.mutate(fd);
  };

  const pick = (e) => { setFiles((prev) => [...prev, ...e.target.files].slice(0, 4)); e.target.value = ''; };

  return (
    <Modal
      open={composer.open} onClose={closeComposer} title="Create post" size="max-w-xl"
      footer={
        <div className="flex items-center justify-between gap-3">
          <label className="btn-ghost cursor-pointer">
            <ImagePlus size={18} />Photos
            <input type="file" accept="image/*,video/mp4,video/webm" multiple className="sr-only" onChange={pick} disabled={files.length >= 4} />
          </label>
          <button type="submit" form="composer-form" className="btn-primary min-w-[96px]" disabled={create.isPending}>{create.isPending ? <Spinner size={16} /> : 'Post'}</button>
        </div>
      }
    >
      <form id="composer-form" onSubmit={submit} className="space-y-4">
        <div className="flex items-center gap-3">
          <Avatar src={user?.avatarUrl} name={user?.fullName} />
          <div><p className="font-semibold text-sm">{user?.fullName}</p><p className="text-xs text-ink-3">{user?.roleTitle}</p></div>
        </div>
        <textarea autoFocus className="input !min-h-[140px] text-[15px]" placeholder="Share an update, showcase work, or post a requirement…" value={content} onChange={(e) => setContent(e.target.value)} maxLength={5000} aria-label="Post content" />
        <div>
          <span className="label">Post type</span>
          <ToggleChips options={POST_TYPES.map((p) => ({ value: p.value, label: p.label }))} value={postType} onChange={setPostType} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Location tag</label><input className="input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" /></div>
          <div>
            <label className="label">Education level (optional)</label>
            <select className="input" value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="">Not applicable</option>
              {EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
        </div>
        {previews.length > 0 && (
          <div className="grid grid-cols-4 gap-2">
            {previews.map((p, i) => (
              <div key={p.url} className="relative aspect-square rounded-xl overflow-hidden bg-bg">
                {p.file.type.startsWith('video') ? <video src={p.url} className="w-full h-full object-cover" /> : <img src={p.url} alt="" className="w-full h-full object-cover" />}
                <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/70 flex items-center justify-center" aria-label="Remove file"><X size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </form>
    </Modal>
  );
}
