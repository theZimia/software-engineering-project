// components/StatusMessage.jsx
// The three "state" screens used by almost every page:
//   <Loading />      while data is being fetched
//   <ErrorMessage /> when a request failed (with an optional Try again button)
//   <EmptyState />   when there is simply nothing to show yet

export function Loading({ text = 'Loading...' }) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <div className="spinner" />
      <p>{text}</p>
    </div>
  );
}

export function ErrorMessage({ message, onRetry }) {
  return (
    <div className="alert alert-error" role="alert">
      <strong>Oops! </strong>
      {message}
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" style={{ marginLeft: '0.75rem' }} onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = '🍽️', title, children }) {
  return (
    <div className="state-box">
      <span className="state-icon" aria-hidden="true">
        {icon}
      </span>
      <h2>{title}</h2>
      {children}
    </div>
  );
}
