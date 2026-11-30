import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Drawer({ open, onClose, title, children, footer, side = 'right' }: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  side?: 'right' | 'left';
}) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-[2px] animate-fade-up" onClick={onClose} />
      <aside
        className={`absolute top-0 ${side === 'right' ? 'right-0' : 'left-0'} h-full w-full sm:w-[480px] flex flex-col panel border-y-0 ${side === 'right' ? 'border-r-0' : 'border-l-0'} animate-slide-in shadow-2xl`}
      >
        <header className="flex items-center justify-between px-5 h-16 border-b hairline shrink-0">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <button className="btn-ghost h-9 w-9 px-0" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-5">{children}</div>
        {footer && <footer className="px-5 py-4 border-t hairline shrink-0">{footer}</footer>}
      </aside>
    </div>
  );
}
