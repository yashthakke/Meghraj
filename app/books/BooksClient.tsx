"use client";
//component must run on the client/browser
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Book } from "@/lib/types";
import { useReadingList } from "@/lib/hooks/useReadingList";

import ThemeToggle from "@/components/ThemeToggle";
import SummaryBanner from "@/components/SummaryBanner";
import SearchAndFilterBar from "@/components/SearchAndFilterBar";
import BookCard from "@/components/BookCard";
import BookGridSkeleton from "@/components/BookGridSkeleton";
import EmptyState from "@/components/EmptyState";
import BookFormModal from "@/components/BookFormModal";
import ConfirmModal from "@/components/ConfirmModal";

interface BooksClientProps {
  initialBooks: Book[];
  initialError: string | null;
  userEmail: string;
}

export default function BooksClient({
  initialBooks,
  initialError,
  userEmail,
}: BooksClientProps) {
  const router = useRouter();

  // All state + CRUD logic lives in this hook — this component just wires
  // it to the UI. See lib/hooks/useReadingList.ts.
  const {
    filteredBooks,
    books,
    stats,
    loading,
    saving,
    searchInput,
    setSearchInput,
    statusFilter,
    setStatusFilter,
    createBook,
    updateBook,
    deleteBook,
  } = useReadingList({ initialBooks, initialError });

  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [bookPendingDelete, setBookPendingDelete] = useState<Book | null>(null);
  const [deleting, setDeleting] = useState(false);

  function openCreateForm() {
    setEditingBook(null);
    setFormOpen(true);
  }

  function openEditForm(book: Book) {
    setEditingBook(book);
    setFormOpen(true);
  }

  async function handleCreate(input: Parameters<typeof createBook>[0]) {
    const ok = await createBook(input);
    if (ok) setFormOpen(false);
  }

  async function handleUpdate(id: string, input: Parameters<typeof updateBook>[1]) {
    const ok = await updateBook(id, input);
    if (ok) {
      setFormOpen(false);
      setEditingBook(null);
    }
  }

  async function handleDelete() {
    if (!bookPendingDelete) return;
    setDeleting(true);
    const ok = await deleteBook(bookPendingDelete.id);
    setDeleting(false);
    if (ok) setBookPendingDelete(null);
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-border">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-serif font-semibold tracking-tight">Reading List</h1>
            <p className="text-caption">{userEmail}</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button onClick={handleLogout} className="btn btn-ghost">
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <SummaryBanner
          total={stats.total}
          finished={stats.finished}
          inProgress={stats.inProgress}
          completionRate={stats.completionRate}
        />

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <SearchAndFilterBar
            searchInput={searchInput}
            onSearchChange={setSearchInput}
            filter={statusFilter}
            onFilterChange={setStatusFilter}
          />
          <button onClick={openCreateForm} className="btn btn-primary shrink-0">
            + Add book
          </button>
        </div>

        {loading ? (
          <BookGridSkeleton />
        ) : filteredBooks.length === 0 ? (
          <EmptyState hasAnyBooks={books.length > 0} onAddBook={openCreateForm} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBooks.map((book) => (
              <BookCard.Root
                key={book.id}
                book={book}
                onEdit={openEditForm}
                onDelete={(b) => setBookPendingDelete(b)}
              >
                <BookCard.Header />
                <BookCard.Progress />
                <BookCard.Actions />
              </BookCard.Root>
            ))}
          </div>
        )}
      </div>

      <BookFormModal
        open={formOpen}
        book={editingBook}
        loading={saving}
        onClose={() => {
          setFormOpen(false);
          setEditingBook(null);
        }}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />

      <ConfirmModal
        open={Boolean(bookPendingDelete)}
        title="Remove this book?"
        description={
          bookPendingDelete
            ? `"${bookPendingDelete.title}" will be removed from your reading list. This can't be undone.`
            : ""
        }
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setBookPendingDelete(null)}
      />
    </main>
  );
}
