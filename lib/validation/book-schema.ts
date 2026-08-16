import { z } from "zod";

/**
 * Schema for the "Add a book" form. Kept separate from the edit schema
 * because creation only collects the book's static details — status,
 * progress, and rating are set later via the edit form.
 */
export const newBookSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(300, "Title is too long"),
  author: z.string().trim().min(1, "Author is required").max(200, "Author name is too long"),
  genre: z.string().trim().max(80, "Genre is too long").optional().or(z.literal("")),
  total_pages: z.coerce
    .number({ invalid_type_error: "Total pages must be a number" })
    .int("Total pages must be a whole number")
    .positive("Total pages must be greater than 0"),
  target_finish_date: z.string().optional().or(z.literal("")),
});

export type NewBookFormValues = z.infer<typeof newBookSchema>;

/**
 
 */
export const editBookSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(300, "Title is too long"),
    author: z.string().trim().min(1, "Author is required").max(200, "Author name is too long"),
    genre: z.string().trim().max(80, "Genre is too long").optional().or(z.literal("")),
    total_pages: z.coerce
      .number({ invalid_type_error: "Total pages must be a number" })
      .int("Total pages must be a whole number")
      .positive("Total pages must be greater than 0"),
    current_page: z.coerce
      .number({ invalid_type_error: "Current page must be a number" })
      .int("Current page must be a whole number")
      .min(0, "Current page can't be negative"),
    target_finish_date: z.string().optional().or(z.literal("")),
    status: z.enum(["to_read", "in_progress", "finished"]),
    rating: z.coerce.number().int().min(0).max(5).optional(),
  })
  .refine((data) => data.current_page <= data.total_pages, {
    message: "Current page can't be greater than total pages",
    path: ["current_page"],
  })
  .refine((data) => data.status !== "finished" || (data.rating ?? 0) >= 1, {
    message: "Please rate the book before marking it Finished",
    path: ["rating"],
  });

export type EditBookFormValues = z.infer<typeof editBookSchema>;
