import { initials } from '../../lib/utils';

const sizes = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
};

export default function Avatar({ user, size = 'md', showOnline = false, className = '' }) {
  const online = user?.online;
  return (
    <div className={`relative flex-shrink-0 ${className}`}>
      {user?.avatar ? (
        <img
          src={user.avatar}
          alt={initials(user.displayName || user.username)}
          className={`${sizes[size]} rounded-full object-cover ring-1 ring-line`}
        />
      ) : (
        <div
          className={`${sizes[size]} rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-white font-semibold flex items-center justify-center select-none ring-1 ring-white/20`}
        >
          {initials(user?.displayName || user?.username)}
        </div>
      )}
      {showOnline && (
        <span
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-canvas ${
            online ? 'bg-emerald-500' : 'bg-ink-soft/50'
          }`}
        />
      )}
    </div>
  );
}
