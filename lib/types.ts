import type { Category } from "@/lib/i18n";

export type QueueDua = {
  id: string;
  display_name: string | null;
  category: Category;
  body: string;
  body_alt: string | null;
  lang: "ar" | "en";
  city_id: string | null;
  country: string | null;
  prayer_count: number;
  country_count: number;
  is_general: boolean;
  created_at: string;
};

export type Lantern = { lat: number; lng: number; at_maghrib?: boolean; country?: string | null; city_id?: string | null; created_at?: string };

export type FullDua = QueueDua & {
  lat: number | null;
  lng: number | null;
  status: "open" | "answered" | "hidden";
  answered_at: string | null;
  is_owner: boolean;
  prayed: boolean;
  maghrib_count: number;
  lanterns: Lantern[];
};

export type Pulse = {
  prayers_today: number;
  countries_today: number;
  waiting: number;
  answered: number;
  lanterns: Lantern[];
};

export type Geo = { lat: number | null; lng: number | null; country: string | null; cityId: string | null };
