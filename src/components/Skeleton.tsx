export function Skeleton({className = ''}: {className?: string}) {
  return <div className={`tdd-shimmer rounded-[12px] ${className}`} aria-hidden="true" />;
}
