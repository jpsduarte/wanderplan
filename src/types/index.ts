export interface UserProfile {
  name: string;
  age?: number;
  photoURL?: string;
  createdAt: string;
}

export type ActivityCategory =
  | "transport"
  | "accommodation"
  | "sightseeing"
  | "food"
  | "other";

export interface ActivityLocation {
  address: string;
  lat: number;
  lng: number;
}

export interface Activity {
  id: string;
  time: string; // "HH:mm"
  title: string;
  description?: string;
  category: ActivityCategory;
  cost?: number;
  currency?: string;
  notes?: string;
  location?: ActivityLocation;
  createdAt: string;
}

export interface Day {
  id: string;
  date: string; // ISO "YYYY-MM-DD"
  label?: string; // e.g. "Chegada · Tokyo"
  activities: Activity[];
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  emoji: string;
  startDate: string;
  endDate: string;
  cities: string[];
  budget?: number;
  currency: string;
  days: Day[];
  createdAt: string;
  updatedAt: string;
}
