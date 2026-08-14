import { supabase } from "../lib/supabase";

export async function createFlipbook({
  title,
  description = "",
  originalFilePath,
}) {
  const { data, error } = await supabase
    .from("flipbooks")
    .insert({
      title,
      description,
      original_file_path: originalFilePath,
      status: "draft",
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}