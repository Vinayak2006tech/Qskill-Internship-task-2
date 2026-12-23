export function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="glass-card rounded-xl border border-outline-variant/50 p-space-xl text-center flex flex-col items-center justify-center gap-space-sm">
      <div className="w-10 h-10 rounded-full border-2 border-primary-container/30 border-t-primary-container animate-spin" />
      <p className="font-body-md text-body-md text-on-surface-variant">{message}</p>
    </div>
  );
}

export function EmptyState({ icon = 'event_busy', title, description, action }) {
  return (
    <div className="glass-card rounded-xl border border-outline-variant/50 p-space-xl text-center flex flex-col items-center">
      <span className="material-symbols-outlined text-[48px] text-on-surface-variant mb-space-sm">
        {icon}
      </span>
      <h3 className="font-headline-md text-headline-md text-on-surface mb-space-xs">{title}</h3>
      {description && (
        <p className="font-body-md text-body-md text-on-surface-variant mb-space-md max-w-md">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="glass-card rounded-xl border border-error/30 bg-error-container/30 p-space-xl text-center flex flex-col items-center">
      <span className="material-symbols-outlined text-[44px] text-error mb-space-sm">error</span>
      <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">
        Something went wrong
      </h3>
      <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md max-w-md">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export function StatusBadge({ status }) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-secondary-fixed/60 text-secondary border border-secondary/30 font-label-md text-label-md">
        <span className="w-2 h-2 rounded-full bg-secondary" />
        Approved
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-error-container/70 text-error border border-error/30 font-label-md text-label-md">
        <span className="w-2 h-2 rounded-full bg-error" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-tertiary-fixed/70 text-tertiary border border-tertiary/30 font-label-md text-label-md">
      <span className="w-2 h-2 rounded-full bg-tertiary" />
      Pending
    </span>
  );
}
