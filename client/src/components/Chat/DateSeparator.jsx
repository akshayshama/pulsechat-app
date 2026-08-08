import { motion } from 'framer-motion';
import { dayLabel } from '../../lib/utils';

export default function DateSeparator({ date }) {
  return (
    <div className="flex justify-center my-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="px-3 py-1 rounded-full bg-panel-2 text-[11px] font-medium text-ink-soft border border-line"
      >
        {dayLabel(date)}
      </motion.div>
    </div>
  );
}
