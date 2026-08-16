interface EmptyStateProps {
  hasAnyBooks: boolean;
  onAddBook: () => void;
}

export default function EmptyState({ hasAnyBooks, onAddBook }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 border border-dashed border-border rounded-card">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-ink-muted mb-3">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
      {hasAnyBooks ? (
        <>
          <p className="text-subheading">No books match your search</p>
          <p className="text-caption mt-1">
            Try a different keyword or filter.
          </p>
        </>
      ) : (
        <>
          <p className="text-subheading">Your reading list is empty</p>
          <p className="text-caption mt-1">
            Add the first book you&apos;re planning to read.
          </p>
          <button onClick={onAddBook} className="btn btn-primary mt-4">
            Add a book
          </button>
        </>
      )}
    </div>
  );
}
