import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Event = {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  created_at: string;
};

export type Rsvp = {
  id: string;
  event_id: string;
  name: string;
  response: "yes" | "no" | "maybe";
  created_at: string;
};
