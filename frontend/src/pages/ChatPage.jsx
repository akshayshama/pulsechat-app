import { useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar/Sidebar';
import ChatWindow from '../components/Chat/ChatWindow';
import ToastContainer from '../components/Notifications/Toast';
import useSocket from '../hooks/useSocket';

export default function ChatPage() {
  const socket = useSocket();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="h-full flex relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #0f0c29 0%, #1a1a3e 30%, #302b63 60%, #1a1a2e 100%)',
      }}
    >
      {/* Floating glass blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-20 animate-blob"
          style={{
            background: 'radial-gradient(circle, rgba(99,102,241,0.4) 0%, rgba(99,102,241,0) 70%)',
          }}
        />
        <div
          className="absolute top-1/3 -right-32 w-[400px] h-[400px] rounded-full opacity-25 animate-blob-reverse"
          style={{
            background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, rgba(139,92,246,0) 70%)',
          }}
        />
        <div
          className="absolute -bottom-40 left-1/4 w-[600px] h-[600px] rounded-full opacity-15 animate-blob"
          style={{
            background: 'radial-gradient(circle, rgba(6,182,212,0.25) 0%, rgba(6,182,212,0) 70%)',
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="h-full flex relative z-10 w-full"
      >
        <div className={`${sidebarOpen ? 'block' : 'hidden'} md:block h-full`}>
          <Sidebar />
        </div>
        <div className="flex-1 flex flex-col min-w-0 h-full">
          <div className="md:hidden p-2 border-b border-white/[0.06] bg-white/[0.04] backdrop-blur-md">
            <button
              onClick={() => setSidebarOpen((s) => !s)}
              className="glass-button p-2 rounded-lg text-white/60 hover:text-white/90"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
          <ChatWindow />
        </div>
      </motion.div>

      <ToastContainer />
    </div>
  );
}
