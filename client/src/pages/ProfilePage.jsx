import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { uploadImage } from '../lib/chat';
import { errorMessage } from '../lib/utils';
import Avatar from '../components/UI/Avatar';

export default function ProfilePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      setBio(user.bio || '');
    }
  }, [user]);

  if (!user) return null;

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Please choose an image file');
    if (file.size > 4 * 1024 * 1024) return toast.error('Image must be under 4 MB');

    setUploadingAvatar(true);
    try {
      const url = await uploadImage(file);
      await updateProfile({ avatar: url });
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(errorMessage(err, 'Avatar upload failed'));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!displayName.trim()) return toast.error('Display name cannot be empty');
    setSaving(true);
    try {
      await updateProfile({ displayName: displayName.trim(), bio: bio.trim() });
      toast.success('Profile saved');
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas relative overflow-hidden">
      <div className="absolute -top-32 -right-32 w-[420px] h-[420px] rounded-full bg-brand-500/10 blur-3xl pointer-events-none" />

      <div className="relative max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate('/chat')}
            className="w-9 h-9 rounded-xl border border-line bg-panel text-ink-soft hover:text-ink flex items-center justify-center transition-colors"
            title="Back to chat"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Profile</h1>
            <p className="text-xs text-ink-soft">How others see you on PulseChat</p>
          </div>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSave}
          className="rounded-2xl border border-line bg-panel shadow-soft p-6 sm:p-8 space-y-6"
        >
          {/* Avatar */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative group">
              <Avatar user={{ ...user, online: false }} size="xl" />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium"
              >
                {uploadingAvatar ? 'Uploading…' : 'Change photo'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploadingAvatar}
              className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline disabled:opacity-50"
            >
              {uploadingAvatar ? 'Uploading…' : 'Upload new avatar'}
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Display name</label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={50}
                className="input"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Username</label>
              <input
                value={`@${user.username}`}
                disabled
                className="input opacity-60 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input
                value={user.email || ''}
                disabled
                className="input opacity-60 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Phone number</label>
              <input
                value={user.phoneNumber || ''}
                disabled
                className="input opacity-60 cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={160}
              rows={3}
              placeholder="Tell people a little about yourself…"
              className="input resize-none"
            />
            <p className="text-xs text-ink-soft mt-1 text-right">{bio.length}/160</p>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-ink-soft">Member since {new Date(user.createdAt).toLocaleDateString([], { month: 'short', year: 'numeric' })}</span>
            <motion.button
              type="submit"
              disabled={saving}
              whileTap={{ scale: 0.98 }}
              className="btn-primary disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </motion.button>
          </div>
        </motion.form>
      </div>
    </div>
  );
}
