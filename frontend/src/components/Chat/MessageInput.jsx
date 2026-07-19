import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';

export default function MessageInput({ socket, roomId, userId }) {
  const [text, setText] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const typingTimeout = useRef(null);
  const inputRef = useRef(null);

  const emitTyping = useCallback((isTyping) => {
    if (socket && roomId) {
      socket.emit('chat:typing', { roomId, isTyping });
    }
  }, [socket, roomId]);

  const handleChange = (e) => {
    setText(e.target.value);
    emitTyping(true);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      emitTyping(false);
    }, 1500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    if (!socket || !roomId) {
      setShakeKey((k) => k + 1);
      return;
    }

    socket.emit('chat:send-message', { roomId, content: text.trim() }, (res) => {
      if (res.success) {
        setText('');
        emitTyping(false);
        if (typingTimeout.current) clearTimeout(typingTimeout.current);
        inputRef.current?.focus();
      } else {
        setShakeKey((k) => k + 1);
      }
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-white/[0.06] p-4">
      <motion.div
        key={shakeKey}
        animate={shakeKey ? { x: [0, -4, 4, -4, 4, 0] } : {}}
        transition={{ duration: 0.3 }}
        className="flex items-end gap-2"
      >
        <div className="flex-1 relative">
          <motion.textarea
            ref={inputRef}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={1}
            layout
            className="w-full px-5 py-2.5 rounded-full glass-input resize-none transition-colors"
            style={{ minHeight: 42, maxHeight: 120 }}
            onInput={(e) => {
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
            }}
          />
        </div>
        <motion.button
          type="submit"
          disabled={!text.trim()}
          whileTap={{ scale: 0.85 }}
          whileHover={{ scale: 1.05 }}
          className="p-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all flex-shrink-0 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </motion.button>
      </motion.div>
    </form>
  );
}
