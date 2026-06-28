interface EmptyStateProps {
  title: string;
  message: string;
}

// Used for "no data" and for error states. An empty screen invites action.
export default function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <div className="empty">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M3 9h18M9 21V9" />
      </svg>
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}
