"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { newBookSchema, type NewBookFormValues } from "@/lib/validation/book-schema";
import type { NewBookInput } from "@/lib/types";
import { Field, inputClass } from "./FormField";

interface CreateBookFormProps {
  loading: boolean;
  onSubmit: (input: NewBookInput) => void;
  onCancel: () => void;
}

export default function CreateBookForm({ loading, onSubmit, onCancel }: CreateBookFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<NewBookFormValues>({
    resolver: zodResolver(newBookSchema),
    defaultValues: { title: "", author: "", genre: "", target_finish_date: "" },
  });

  function submit(values: NewBookFormValues) {
    onSubmit({
      title: values.title,
      author: values.author,
      genre: values.genre ?? "",
      total_pages: values.total_pages,
      target_finish_date: values.target_finish_date ?? "",
    });
    
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <Field label="Title" required error={errors.title?.message}>
        <input {...register("title")} className={inputClass} placeholder="The Midnight Library" />
      </Field>

      <Field label="Author" required error={errors.author?.message}>
        <input {...register("author")} className={inputClass} placeholder="Matt Haig" />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Genre" error={errors.genre?.message}>
          <input {...register("genre")} className={inputClass} placeholder="Fiction" />
        </Field>
        <Field label="Total pages" required error={errors.total_pages?.message}>
          <input
            type="number"
            min={1}
            {...register("total_pages")}
            className={inputClass}
            placeholder="288"
          />
        </Field>
      </div>

      <Field label="Target finish date" error={errors.target_finish_date?.message}>
        <input type="date" {...register("target_finish_date")} className={inputClass} />
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-ghost">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? "Saving…" : "Add book"}
        </button>
      </div>
    </form>
  );
}
