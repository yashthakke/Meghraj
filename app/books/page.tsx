import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BooksClient from "./BooksClient";

export default async function BooksPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: books, error } = await supabase
    .from("books")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <BooksClient
      initialBooks={books ?? []}
      initialError={error?.message ?? null}
      userEmail={user.email ?? ""}
    />
  );
}
