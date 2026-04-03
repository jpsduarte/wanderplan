"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { cn, totalActivities } from "@/lib/utils";
import { NewTripModal } from "../trip/NewTripModal";
import { ProfileModal } from "../profile/ProfileModal";

export function MobileNav() {
  const { trips, activeTripId, setActiveTrip } = useTripsStore();
  const { profile } = useAuth();
  const [showNew, setShowNew] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <>
      {/* Bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100 flex items-center md:hidden">
        {/* Scrollable trip tabs */}
        <div className="flex-1 flex items-center gap-2 overflow-x-auto px-3 py-2 no-scrollbar">
          {trips.length === 0 && (
            <span className="text-[12px] text-gray-400 whitespace-nowrap px-1">
              Nenhum roteiro ainda
            </span>
          )}
          {trips.map((trip) => {
            const isActive = trip.id === activeTripId;
            const count = totalActivities(trip.days);
            return (
              <button
                key={trip.id}
                onClick={() => setActiveTrip(trip.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] whitespace-nowrap flex-shrink-0 transition-all",
                  isActive
                    ? "bg-teal-700 text-white border-teal-700"
                    : "border-gray-200 text-gray-600 bg-white"
                )}
              >
                <span className="text-sm leading-none">{trip.emoji}</span>
                <span className="font-medium">{trip.name}</span>
                <span className={cn("text-[10px]", isActive ? "text-teal-200" : "text-gray-400")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Profile avatar */}
        <button
          onClick={() => setShowProfile(true)}
          className="flex-shrink-0 px-3 py-2"
        >
          {profile?.photoURL ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.photoURL}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-xs font-semibold">
              {profile?.name?.[0]?.toUpperCase() ?? "?"}
            </div>
          )}
        </button>
      </div>

      {/* FAB — new trip */}
      <button
        onClick={() => setShowNew(true)}
        className="fixed bottom-16 right-4 z-30 w-12 h-12 rounded-full bg-teal-700 text-white shadow-lg flex items-center justify-center hover:bg-teal-800 active:scale-95 transition-all md:hidden"
        aria-label="Novo roteiro"
      >
        <Plus className="w-5 h-5" />
      </button>

      {showNew && <NewTripModal onClose={() => setShowNew(false)} />}
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </>
  );
}
