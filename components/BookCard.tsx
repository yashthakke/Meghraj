"use client";

import { createContext, useContext } from "react";
import type { Book } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/types";
import StarRating from "./StarRating";

/* ==========================================================================
   Context
   Holds the current book plus its callbacks so each compound sub-component
   (Header, Progress, Actions...) can read what it needs without the parent
   having to thread props through every child by hand.
   ========================================================================== */

interface BookCardContextValue {
  book: Book;
  onEdit: (book: Book) => void;
  onDelete: (book: Book) => void;
}

const BookCardContext = createContext<BookCardContextValue | null>(null);

function useBookCardContext(componentName: string): BookCardContextValue {
  const ctx = useContext(BookCardContext);
  if (!ctx) {
    throw new Error(`<BookCard.${componentName} /> must be rendered inside <BookCard.Root>`);
  }
  return ctx;
}

/* ==========================================================================
   Root
   Provides context and renders the card shell. Compose it with whichever
   sub-components you want, in any order:

     <BookCard.Root book={book} onEdit={...} onDelete={...}>
       <BookCard.Header />
       <BookCard.Progress />
       <BookCard.Actions />
     </BookCard.Root>
   ========================================================================== */

interface RootProps extends BookCardContextValue {
  children: React.ReactNode;
}

function Root({ book, onEdit, onDelete, children }: RootProps) {
  return (
    <BookCardContext.Provider value={{ book, onEdit, onDelete }}>
      <div className="group surface-card p-5 flex flex-col gap-3 hover:shadow-modal transition-shadow">
        {children}
      </div>
    </BookCardContext.Provider>
  );
}

/* ==========================================================================
   Header — title, author, status badge, genre chip
   ========================================================================== */

const STATUS_STYLES: Record<Book["status"], string> = {
  to_read: "bg-ink/6 text-ink-muted",
  in_progress: "bg-accent/15 text-accent-700 dark:text-accent-300",
  finished: "bg-brand-600/12 text-brand-700 dark:text-brand-400",
};

function Header() {
  const { book } = useBookCardContext("Header");

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-subheading font-serif text-base leading-snug truncate" title={book.title}>
            {book.title}
          </h3>
          <p className="text-caption truncate">{book.author}</p>
        </div>
        <span className={`badge shrink-0 ${STATUS_STYLES[book.status]}`}>
          {STATUS_LABEL[book.status]}
        </span>
      </div>

      {book.genre && (
        <span className="w-fit rounded-full border border-border px-2 py-0.5 text-xs text-ink-muted">
          {book.genre}
        </span>
      )}
    </>
  );
}

/* ==========================================================================
   Progress — page progress bar (unfinished) or star rating (finished),
   plus the target finish date when relevant.
   ========================================================================== */

function Progress() {
  const { book } = useBookCardContext("Progress");
  const progress =
    book.total_pages > 0 ? Math.round((book.current_page / book.total_pages) * 100) : 0;

  return (
    <>
      {book.status !== "finished" ? (
        <div>
          <div className="flex justify-between text-xs text-ink-muted mb-1">
            <span>
              Page {book.current_page} of {book.total_pages}
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-ink/8 overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-600 dark:bg-brand-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <StarRating value={book.rating ?? 0} readOnly size={16} />
        </div>
      )}

      {book.target_finish_date && book.status !== "finished" && (
        <p className="text-xs text-ink-muted/80">
          Target: {new Date(book.target_finish_date).toLocaleDateString()}
        </p>
      )}
    </>
  );
}

/* ==========================================================================
   Actions — Edit / Remove buttons
   ========================================================================== */

function Actions() {
  const { book, onEdit, onDelete } = useBookCardContext("Actions");

  return (
    <div className="mt-auto pt-2 flex gap-2 border-t border-border">
      <button onClick={() => onEdit(book)} className="btn btn-ghost flex-1 py-1.5">
        Edit
      </button>
      <button
        onClick={() => onDelete(book)}
        className="flex-1 rounded-lg py-1.5 text-sm font-medium text-danger hover:bg-danger/10 transition-colors"
      >
        Remove
      </button>
    </div>
  );
}

/* ==========================================================================
   Export as a compound component: BookCard.Root / .Header / .Progress / .Actions
   ========================================================================== */

const BookCard = {
  Root,
  Header,
  Progress,
  Actions,
};

export default BookCard;
