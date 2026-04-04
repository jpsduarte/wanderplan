"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { cn, totalActivities } from "@/lib/utils";
import { NewTripModal } from "../trip/NewTripModal";
import { ProfileModal } from "../profile/ProfileModal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function MobileNav() {
  const { trips, activeTripId, setActiveTrip } = useTripsStore();
  const { profile } = useAuth();
  const [showNew, setShowNew] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <>
      {/* Bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-background border-t flex items-center md:hidden">
        <div className="flex-1 flex items-center gap-2 overflow-x-auto px-3 py-2 no-scrollbar">
          {trips.length === 0 && (
            <span className="text-xs text-muted-foreground whitespace-nowrap px-1">Nenhum roteiro ainda</span>
          )}
          {trips.map((trip) => {
            const isActive = trip.id === activeTripId;
            const count = totalActivities(trip.days);
            return (
              <button
                key={trip.id}
                onClick={() => setActiveTrip(trip.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs whitespace-nowrap flex-shrink-0 transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-foreground bg-background"
                )}
              >
                <span className="text-sm leading-none">{trip.emoji}</span>
                <span className="font-medium">{trip.name}</span>
                <span className={cn("text-[10px]", isActive ? "text-primary-foreground/70" : "text-muted-foreground")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button onClick={() => setShowProfile(true)} className="flex-shrink-0 px-3 py-2">
          <Avatar className="w-7 h-7">
            <AvatarImage src={profile?.photoURL} referrerPolicy="no-referrer" />
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
              {profile?.name?.[0]?.toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>
        </button>
      </div>

      {/* FAB */}
      <button
        onClick={() => setShowNew(true)}
        className="fixed bottom-16 right-4 z-30 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all md:hidden"
        aria-label="Novo roteiro"
      >
        <Plus className="w-5 h-5" />
      </button>

      {showNew && <NewTripModal onClose={() => setShowNew(false)} />}
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </>
  );
}
