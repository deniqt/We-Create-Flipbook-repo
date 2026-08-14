function FlipbookControls({
  currentPage,
  totalPages,
  onPrevious,
  onNext,
  onZoomIn,
  onZoomOut,
  onFullscreen,
}) {
  return (
    <div className="flipbook-controls">
      <button onClick={onPrevious} disabled={currentPage <= 1}>
        ←
      </button>

      <span>
        {currentPage} / {totalPages}
      </span>

      <button onClick={onNext} disabled={currentPage >= totalPages}>
        →
      </button>

      <div className="control-divider" />

      <button onClick={onZoomOut}>
        −
      </button>

      <button onClick={onZoomIn}>
        +
      </button>

      <button onClick={onFullscreen}>
        ⛶
      </button>
    </div>
  );
}

export default FlipbookControls;