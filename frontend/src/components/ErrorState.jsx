export default function ErrorState({ message, onRetry }) {
  return (
    <div className="app-error" role="alert">
      <div className="app-error__mark" aria-hidden="true">
        V<span>.</span>
      </div>
      <h1>Something went quiet.</h1>
      <p>{message || "The portfolio could not be loaded right now."}</p>
      <button type="button" className="btn btn--primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
