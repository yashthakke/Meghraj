"use client";

import type { Book, BookUpdateInput, NewBookInput } from "@/lib/types";
import CreateBookForm from "./CreateBookForm";
import EditBookForm from "./EditBookForm";

interface BookFormModalProps {
  open: boolean;
  /** When editing, the existing book. Null means "creating a new book". */
  book: Book | null;
  loading: boolean;
  onClose: () => void;
  onCreate: (input: NewBookInput) => void;
  onUpdate: (id: string, input: BookUpdateInput) => void;
}

export default function BookFormModal({
  open,
  book,
  loading,
  onClose,
  onCreate,
  onUpdate,
}: BookFormModalProps) {
  if (!open) return null;

  const isEditing = Boolean(book);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4 py-8 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md surface-modal p-6 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-heading">{isEditing ? "Edit book" : "Add a book"}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="text-ink-muted hover:text-ink transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Keyed by book id (or "new") so switching between books — or from
            edit back to create — fully remounts the form and resets its
            react-hook-form state instead of carrying over stale values. */}
        {book ? (
          <EditBookForm key={book.id} book={book} loading={loading} onSubmit={onUpdate} onCancel={onClose} />
        ) : (
          <CreateBookForm key="new" loading={loading} onSubmit={onCreate} onCancel={onClose} />
        )}
      </div>
    </div>
  );
}
