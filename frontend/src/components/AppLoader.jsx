export default function AppLoader() {
  return (
    <div className="app-loader" role="status" aria-live="polite">
      <div className="app-loader__mark" aria-hidden="true">
        V<span>.</span>
      </div>
      <div className="app-loader__lines" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p>Loading portfolio</p>
    </div>
  );
}
