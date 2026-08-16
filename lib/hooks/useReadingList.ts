import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { createClient } from "@/lib/supabase/client";
import type { Book, BookStatus, BookUpdateInput, NewBookInput } from "@/lib/types";
import { useDebounce } from "@/lib/hooks/useDebounce";

export type StatusFilter = BookStatus | "all";

interface UseReadingListOptions {
  initialBooks: Book[];
  initialError?: string | null;
}

/**
 * Owns every piece of state for the reading list screen — the books
 * themselves, search/filter inputs, and the derived summary stats — so
 * `BooksClient` (and any future consumer) can stay a thin presentational
 * component instead of holding Supabase calls and business logic directly.
 */
export function useReadingList({ initialBooks, initialError }: UseReadingListOptions) {
  const supabase = createClient();

  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 350);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  useEffect(() => {
    if (initialError) {
      toast.error(`Couldn't load your books: ${initialError}`);
    }
    // Only meant to fire once, for the initial server-side fetch error.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Derived data ---------------------------------------------------

  const filteredBooks = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return books.filter((book) => {
      const matchesStatus = statusFilter === "all" || book.status === statusFilter;
      const matchesQuery =
        query === "" ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [books, statusFilter, debouncedSearch]);

  // Reading Completion Rate = Finished Books / Total Books.
  // Recomputed whenever `books` changes identity — i.e. automatically after
  // every create/update/delete below, since each one calls setBooks(...).
  const stats = useMemo(() => {
    const total = books.length;
    const finished = books.filter((b) => b.status === "finished").length;
    const inProgress = books.filter((b) => b.status === "in_progress").length;
    const completionRate = total === 0 ? 0 : Math.round((finished / total) * 100);
    return { total, finished, inProgress, completionRate };
  }, [books]);

  // --- CRUD -------------------------------------------------------------

  async function refetch() {
    setLoading(true);
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .order("created_at", { ascending: false });
    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }
    setBooks(data ?? []);
  }

  async function createBook(input: NewBookInput): Promise<boolean> {
    setSaving(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setSaving(false);
      toast.error("Your session expired. Please log in again.");
      return false;
    }

    const { data, error } = await supabase
      .from("books")
      .insert({
        user_id: user.id,
        title: input.title,
        author: input.author,
        genre: input.genre || null,
        total_pages: input.total_pages,
        target_finish_date: input.target_finish_date || null,
        status: "to_read",
        current_page: 0,
      })
      .select()
      .single();

      

    setSaving(false);

   if (error) {
  // 23505 = PostgreSQL unique constraint violation
  if (error.code === "23505") {
    toast.error("This book is already in your reading list.");
    return false;
  }

  // Handle all other Supabase/database errors
  toast.error(`Couldn't add book: ${error.message}`);
  return false;
}

    setBooks((prev) => [data as Book, ...prev]);
    toast.success("Book added to your list");
    return true;
  }

  async function updateBook(id: string, input: BookUpdateInput): Promise<boolean> {
    setSaving(true);
    const { data, error } = await supabase
      .from("books")
      .update(input)
      .eq("id", id)
      .select()
      .single();

    setSaving(false);

    if (error) {
      toast.error(`Couldn't save changes: ${error.message}`);
      return false;
    }

    setBooks((prev) => prev.map((b) => (b.id === id ? (data as Book) : b)));
    toast.success("Book updated");
    return true;
  }

  async function deleteBook(id: string): Promise<boolean> {
    const { error } = await supabase.from("books").delete().eq("id", id);

    if (error) {
      toast.error(`Couldn't remove book: ${error.message}`);
      return false;
    }

    setBooks((prev) => prev.filter((b) => b.id !== id));
    toast.success("Book removed");
    return true;
  }

  return {
    // data
    books,
    filteredBooks,
    stats,
    loading,
    saving,
    // search & filter
    searchInput,
    setSearchInput,
    statusFilter,
    setStatusFilter,
    // actions
    refetch,
    createBook,
    updateBook,
    deleteBook,
  };
}
