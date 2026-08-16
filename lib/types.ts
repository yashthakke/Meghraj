export type BookStatus = "to_read" | "in_progress" | "finished";

export interface Book {
  id: string;
  user_id: string;
  title: string;
  author: string;
  genre: string | null;
  total_pages: number;
  current_page: number;
  target_finish_date: string | null; // ISO date string
  status: BookStatus;
  rating: number | null; // 1-5, only set once finished
  created_at: string;
  updated_at: string;
}

// Fields the user provides when creating a book. Server fills in the rest.
export type NewBookInput = {
  title: string;
  author: string;
  genre: string;
  total_pages: number;
  target_finish_date: string;
};

// Fields that can change on an edit / progress update.
export type BookUpdateInput = Partial<
  Pick<
    Book,
    | "title"
    | "author"
    | "genre"
    | "total_pages"
    | "current_page"
    | "target_finish_date"
    | "status"
    | "rating"
  >
>;

export const STATUS_LABEL: Record<BookStatus, string> = {
  to_read: "To Read",
  in_progress: "In Progress",
  finished: "Finished",
};
