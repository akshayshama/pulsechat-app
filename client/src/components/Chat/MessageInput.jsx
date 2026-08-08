import { useRef, useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { sendMessage, uploadImage, emitTyping } from '../../lib/chat';

export default function MessageInput({ conversationId }) {
  const [text, setText] = useState('');
  const [pendingImage, setPendingImage] = useState(null);
  const [sending, setSending] = useState(false);
  const [shaking, setShaking] = useState(false);
  const typingTimer = useRef(null);
  const inputRef = useRef(null);
  const fileRef = useRef(null);

  const notifyTyping = useCallback(
    (typing) => emitTyping(conversationId, typing),
    [conversationId]
  );

  const handleChange = (e) => {
    setText(e.target.value);
    if (e.target.value.trim()) {
      notifyTyping(true);
      clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => notifyTyping(false), 1500);
    }
  };

  const resetComposer = () => {
    setText('');
    setPendingImage(null);
    notifyTyping(false);
    clearTimeout(typingTimer.current);
    inputRef.current?.focus();
  };

  const handleSend = async (payload) => {
    if (!payload.content?.trim() && !payload.image) return;
    setSending(true);
    try {
      await sendMessage({ conversationId, ...payload });
      resetComposer();
    } catch (err) {
      toast.error(err.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() && !pendingImage) return;
    handleSend({ content: text.trim() });
  };

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Only image files are supported');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Image must be under 4 MB');
      return;
    }
    setPendingImage(file);
  };

  const handleSendImage = async () => {
    if (!pendingImage) return;
    setSending(true);
    try {
      const url = await uploadImage(pendingImage);
      await sendMessage({ conversationId, image: url });
      resetComposer();
    } catch (err) {
      toast.error(err.message || 'Image upload failed');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e);
    }
  };

  const previewUrl = useMemo(
    () => (pendingImage ? URL.createObjectURL(pendingImage) : null),
    [pendingImage]
  );

  return (
    <div className="px-3 py-3 border-t border-line bg-panel">
      {pendingImage && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-2 flex items-center gap-3 rounded-xl border border-line bg-panel-2 p-2"
        >
          <div className="relative">
            <img
              src={previewUrl}
              alt="Upload preview"
              className="w-14 h-14 rounded-lg object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{pendingImage.name}</p>
            <p className="text-xs text-ink-soft">
              {(pendingImage.size / 1024).toFixed(0)} KB
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSendImage}
              disabled={sending}
              className="btn-primary !px-3 !py-1.5 text-xs"
            >
              {sending ? 'Uploading…' : 'Send'}
            </button>
            <button
              onClick={() => setPendingImage(null)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-soft hover:text-red-500 hover:bg-red-500/10 transition-colors"
              title="Remove"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}

      <motion.form
        animate={shaking ? { x: [0, -6, 6, -6, 6, 0] } : {}}
        transition={{ duration: 0.35 }}
        onSubmit={onSubmit}
        className="flex items-end gap-2"
      >
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={sending}
          className="w-10 h-10 rounded-xl border border-line bg-panel text-ink-soft hover:text-ink hover:border-brand-500/40 transition-colors flex items-center justify-center flex-shrink-0 disabled:opacity-50"
          title="Send image"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleImagePick}
          className="hidden"
        />
        <textarea
          ref={inputRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message…"
          rows={1}
          className="input resize-none flex-1 py-2.5 min-h-[42px] max-h-[120px]"
          style={{ height: 'auto' }}
          onInput={(e) => {
            e.target.style.height = 'auto';
            e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
          }}
        />
        <motion.button
          type="submit"
          disabled={sending || (!text.trim() && !pendingImage)}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.9 }}
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-violet-600 text-white flex items-center justify-center flex-shrink-0 shadow-soft disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          title="Send"
        >
          {sending ? (
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          )}
        </motion.button>
      </motion.form>
    </div>
  );
}
