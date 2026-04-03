"use client";

import { create } from "zustand";
import { v4 as uuid } from "uuid";
import { addDays, format, differenceInDays } from "date-fns";
import type { Trip, Day, Activity, ActivityCategory, ActivityLocation } from "@/types";
import { saveTrip, removeTrip } from "./firestore";

interface TripsStore {
  uid: string | null;
  trips: Trip[];
  activeTripId: string | null;
  activeDayId: string | null;

  // Trip actions
  createTrip: (data: {
    name: string;
    destination: string;
    emoji: string;
    startDate: string;
    endDate: string;
    cities: string[];
    budget?: number;
    currency?: string;
  }) => string;
  deleteTrip: (id: string) => void;
  setActiveTrip: (id: string) => void;
  setActiveDay: (id: string) => void;

  // Activity actions
  addActivity: (
    tripId: string,
    dayId: string,
    data: {
      time: string;
      title: string;
      description?: string;
      category: ActivityCategory;
      cost?: number;
      currency?: string;
      notes?: string;
      location?: ActivityLocation;
    }
  ) => void;
  updateActivity: (
    tripId: string,
    dayId: string,
    activityId: string,
    data: Partial<Omit<Activity, "id" | "createdAt">>
  ) => void;
  deleteActivity: (tripId: string, dayId: string, activityId: string) => void;
  reorderActivities: (tripId: string, dayId: string, activities: Activity[]) => void;

  // Day label
  updateDayLabel: (tripId: string, dayId: string, label: string) => void;

  // Auth/sync helpers
  setUid: (uid: string | null) => void;
  setTrips: (trips: Trip[]) => void;
  clearTrips: () => void;

  // Selectors
  getActiveTrip: () => Trip | undefined;
  getActiveDay: () => Day | undefined;
}

function buildDays(startDate: string, endDate: string): Day[] {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const count = differenceInDays(end, start) + 1;
  return Array.from({ length: count }, (_, i) => ({
    id: uuid(),
    date: format(addDays(start, i), "yyyy-MM-dd"),
    activities: [],
  }));
}

// Reads uid from the store state to avoid relying on auth.currentUser timing
function syncTrip(trip: Trip) {
  const uid = useTripsStore.getState().uid;
  if (uid) saveTrip(uid, trip).catch(console.error);
}

function syncDeleteTrip(tripId: string) {
  const uid = useTripsStore.getState().uid;
  if (uid) removeTrip(uid, tripId).catch(console.error);
}

export const useTripsStore = create<TripsStore>()((set, get) => ({
  uid: null,
  trips: [],
  activeTripId: null,
  activeDayId: null,

  setUid: (uid) => set({ uid }),

  setTrips: (trips) => set({ trips }),

  clearTrips: () => set({ uid: null, trips: [], activeTripId: null, activeDayId: null }),

  createTrip: (data) => {
    const id = uuid();
    const days = buildDays(data.startDate, data.endDate);
    const trip: Trip = {
      id,
      name: data.name,
      destination: data.destination,
      emoji: data.emoji || "🌍",
      startDate: data.startDate,
      endDate: data.endDate,
      cities: data.cities,
      budget: data.budget,
      currency: data.currency || "BRL",
      days,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((s) => ({
      trips: [...s.trips, trip],
      activeTripId: id,
      activeDayId: days[0]?.id ?? null,
    }));
    syncTrip(trip);
    return id;
  },

  deleteTrip: (id) => {
    set((s) => ({
      trips: s.trips.filter((t) => t.id !== id),
      activeTripId: s.activeTripId === id ? null : s.activeTripId,
    }));
    syncDeleteTrip(id);
  },

  setActiveTrip: (id) =>
    set((s) => {
      const trip = s.trips.find((t) => t.id === id);
      return { activeTripId: id, activeDayId: trip?.days[0]?.id ?? null };
    }),

  setActiveDay: (id) => set({ activeDayId: id }),

  addActivity: (tripId, dayId, data) => {
    const activity: Activity = {
      id: uuid(),
      ...data,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({
      trips: s.trips.map((trip) =>
        trip.id !== tripId
          ? trip
          : {
              ...trip,
              updatedAt: new Date().toISOString(),
              days: trip.days.map((day) =>
                day.id !== dayId
                  ? day
                  : {
                      ...day,
                      activities: [...day.activities, activity].sort(
                        (a, b) => a.time.localeCompare(b.time)
                      ),
                    }
              ),
            }
      ),
    }));
    const updated = get().trips.find((t) => t.id === tripId);
    if (updated) syncTrip(updated);
  },

  updateActivity: (tripId, dayId, activityId, data) => {
    set((s) => ({
      trips: s.trips.map((trip) =>
        trip.id !== tripId
          ? trip
          : {
              ...trip,
              updatedAt: new Date().toISOString(),
              days: trip.days.map((day) =>
                day.id !== dayId
                  ? day
                  : {
                      ...day,
                      activities: day.activities
                        .map((act) =>
                          act.id !== activityId ? act : { ...act, ...data }
                        )
                        .sort((a, b) => a.time.localeCompare(b.time)),
                    }
              ),
            }
      ),
    }));
    const updated = get().trips.find((t) => t.id === tripId);
    if (updated) syncTrip(updated);
  },

  deleteActivity: (tripId, dayId, activityId) => {
    set((s) => ({
      trips: s.trips.map((trip) =>
        trip.id !== tripId
          ? trip
          : {
              ...trip,
              days: trip.days.map((day) =>
                day.id !== dayId
                  ? day
                  : {
                      ...day,
                      activities: day.activities.filter(
                        (a) => a.id !== activityId
                      ),
                    }
              ),
            }
      ),
    }));
    const updated = get().trips.find((t) => t.id === tripId);
    if (updated) syncTrip(updated);
  },

  reorderActivities: (tripId, dayId, activities) => {
    set((s) => ({
      trips: s.trips.map((trip) =>
        trip.id !== tripId
          ? trip
          : {
              ...trip,
              days: trip.days.map((day) =>
                day.id !== dayId ? day : { ...day, activities }
              ),
            }
      ),
    }));
    const updated = get().trips.find((t) => t.id === tripId);
    if (updated) syncTrip(updated);
  },

  updateDayLabel: (tripId, dayId, label) => {
    set((s) => ({
      trips: s.trips.map((trip) =>
        trip.id !== tripId
          ? trip
          : {
              ...trip,
              days: trip.days.map((day) =>
                day.id !== dayId ? day : { ...day, label }
              ),
            }
      ),
    }));
    const updated = get().trips.find((t) => t.id === tripId);
    if (updated) syncTrip(updated);
  },

  getActiveTrip: () => {
    const { trips, activeTripId } = get();
    return trips.find((t) => t.id === activeTripId);
  },

  getActiveDay: () => {
    const { activeDayId } = get();
    const trip = get().getActiveTrip();
    return trip?.days.find((d) => d.id === activeDayId);
  },
}));
