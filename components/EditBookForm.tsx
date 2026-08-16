"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  editBookSchema,
  type EditBookFormValues,
} from "@/lib/validation/book-schema";
import type {
  Book,
  BookStatus,
  BookUpdateInput,
} from "@/lib/types";
import { Field, inputClass } from "./FormField";
import StarRating from "./StarRating";
import { useEffect } from "react";

interface EditBookFormProps {
  book: Book;
  loading: boolean;
  onSubmit: (id: string, input: BookUpdateInput) => void;
  onCancel: () => void;
}

export default function EditBookForm({
  book,
  loading,
  onSubmit,
  onCancel,
}: EditBookFormProps) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EditBookFormValues>({
    resolver: zodResolver(editBookSchema),

    defaultValues: {
      title: book.title,
      author: book.author,
      genre: book.genre ?? "",
      total_pages: book.total_pages,
      current_page: book.current_page,
      target_finish_date: book.target_finish_date ?? "",
      status: book.status,
      rating: book.rating ?? 0,
    },
  });

  const status = watch("status");
  const totalPages = watch("total_pages");
  const currentPage = watch("current_page");

  /*
   * Automatically mark the book as finished
   * when current page reaches total pages.
   */
  useEffect(() => {
    if (
      typeof totalPages === "number" &&
      typeof currentPage === "number" &&
      totalPages > 0 &&
      currentPage >= totalPages
    ) {
      setValue("current_page", totalPages, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("status", "finished", {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [currentPage, totalPages, setValue]);

  /*
   * If user manually selects "Finished",
   * automatically move current page to the last page.
   */
  useEffect(() => {
    if (
      status === "finished" &&
      typeof totalPages === "number" &&
      totalPages > 0
    ) {
      if (currentPage !== totalPages) {
        setValue("current_page", totalPages, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
    }
  }, [status, totalPages, currentPage, setValue]);

  function submit(values: EditBookFormValues) {
    const safeCurrentPage = Math.min(
      values.current_page,
      values.total_pages
    );

    const finalStatus =
      safeCurrentPage >= values.total_pages
        ? "finished"
        : values.status;

    onSubmit(book.id, {
      title: values.title,
      author: values.author,
      genre: values.genre || null,

      total_pages: values.total_pages,

      current_page: safeCurrentPage,

      target_finish_date:
        values.target_finish_date || null,

      status: finalStatus,

      rating:
        finalStatus === "finished"
          ? values.rating || null
          : null,
    });
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="space-y-4"
    >
      {/* Title */}
      <Field
        label="Title"
        required
        error={errors.title?.message}
      >
        <input
          {...register("title")}
          className={inputClass}
          placeholder="The Midnight Library"
        />
      </Field>

      {/* Author */}
      <Field
        label="Author"
        required
        error={errors.author?.message}
      >
        <input
          {...register("author")}
          className={inputClass}
          placeholder="Matt Haig"
        />
      </Field>

      {/* Genre + Total Pages */}
      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Genre"
          error={errors.genre?.message}
        >
          <input
            {...register("genre")}
            className={inputClass}
            placeholder="Fiction"
          />
        </Field>

        <Field
          label="Total pages"
          required
          error={errors.total_pages?.message}
        >
          <input
            type="number"
            min={1}
            {...register("total_pages", {
              valueAsNumber: true,
            })}
            className={inputClass}
            placeholder="288"
          />
        </Field>
      </div>

      {/* Target Finish Date */}
      <Field
        label="Target finish date"
        error={errors.target_finish_date?.message}
      >
        <input
          type="date"
          {...register("target_finish_date")}
          className={inputClass}
        />
      </Field>

      <div className="h-px bg-border my-1" />

      {/* Reading Status */}
      <Field label="Reading status">
        <select
          {...register("status")}
          className={inputClass}
        >
          <option value="to_read">
            To Read
          </option>

          <option value="in_progress">
            In Progress
          </option>

          <option value="finished">
            Finished
          </option>
        </select>
      </Field>

      {/* Current Page */}
      {status !== "to_read" && (
        <Field
          label={`Current page (of ${
            totalPages || "?"
          })`}
          error={errors.current_page?.message}
        >
          <input
            type="number"
            min={0}
            max={totalPages || undefined}
            {...register("current_page", {
              valueAsNumber: true,
            })}
            className={inputClass}
            placeholder="0"
          />
        </Field>
      )}

      {/* Rating */}
      {status === "finished" && (
        <Field
          label="Your rating"
          required
          error={errors.rating?.message}
        >
          <Controller
            name="rating"
            control={control}
            render={({ field }) => (
              <StarRating
                value={field.value ?? 0}
                onChange={field.onChange}
              />
            )}
          />
        </Field>
      )}

      {/* Buttons */}
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-ghost"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
        >
          {loading
            ? "Saving…"
            : "Save changes"}
        </button>
      </div>
    </form>
  );
} 