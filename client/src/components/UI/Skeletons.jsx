const skeletonClass = 'animate-pulse rounded-lg bg-panel-2';

export function ConversationListSkeleton() {
  return (
    <div className="space-y-2 p-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3">
          <div className={`${skeletonClass} w-10 h-10 rounded-full`} />
          <div className="flex-1 space-y-2">
            <div className={`${skeletonClass} h-3 w-2/5`} />
            <div className={`${skeletonClass} h-2.5 w-4/5`} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MessageSkeleton({ align = 'left' }) {
  const isLeft = align === 'left';
  return (
    <div className={`flex ${isLeft ? 'justify-start' : 'justify-end'} mb-2`}>
      <div className={`space-y-2 ${isLeft ? '' : 'items-end flex flex-col'}`}>
        <div className={`${skeletonClass} h-9 ${isLeft ? 'w-64' : 'w-52'} rounded-2xl ${isLeft ? 'rounded-bl-sm' : 'rounded-br-sm'}`} />
        <div className={`${skeletonClass} h-2.5 w-16`} />
      </div>
    </div>
  );
}

export function ChatMessagesSkeleton() {
  return (
    <div className="p-6 space-y-3">
      <div className="flex justify-center">
        <div className={`${skeletonClass} h-6 w-24 rounded-full`} />
      </div>
      <MessageSkeleton align="right" />
      <MessageSkeleton align="right" />
      <MessageSkeleton align="left" />
      <MessageSkeleton align="right" />
      <MessageSkeleton align="left" />
      <MessageSkeleton align="left" />
    </div>
  );
}
