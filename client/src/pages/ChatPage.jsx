import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSocket from '../hooks/useSocket';
import Sidebar from '../components/Sidebar/Sidebar';
import ChatWindow from '../components/Chat/ChatWindow';
import { useChatStore } from '../store/chatStore';

export default function ChatPage() {
  useSocket();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const fetchConversations = useChatStore((s) => s.fetchConversations);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  return (
    <div className="h-full flex relative overflow-hidden bg-canvas">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-[480px] h-[480px] rounded-full bg-violet-500/10 blur-3xl" />
      </div>

      {/* Mobile sidebar drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              className="absolute left-0 top-0 bottom-0 w-[86%] max-w-sm bg-panel shadow-lift"
            >
              <Sidebar onNavigateMobile={() => setSidebarOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <div className="hidden md:block relative z-10">
        <Sidebar />
      </div>

      {/* Chat area */}
      <main className="flex-1 flex flex-col min-w-0 relative z-10 bg-canvas">
        <ChatWindow onOpenSidebar={() => setSidebarOpen(true)} />
      </main>
    </div>
  );
}
