import type { ReactNode } from 'react';

export default function AssistantMobileDrawer({
  open,
  children,
}: {
  open: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`assistant-mobile-drawer ${open ? 'assistant-mobile-drawer--open' : ''}`}>
      <div className="assistant-mobile-drawer__handle" aria-hidden="true" />
      {children}
    </div>
  );
}
