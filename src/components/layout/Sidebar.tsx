"use client";

import { useState } from "react";
import { MapPin, Plus, LogOut, Settings } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { cn, totalActivities } from "@/lib/utils";
import { NewTripModal } from "../trip/NewTripModal";
import { ProfileModal } from "../profile/ProfileModal";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

export function Sidebar() {
  const { trips, activeTripId, setActiveTrip } = useTripsStore();
  const { profile, logout } = useAuth();
  const [showNew, setShowNew] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  return (
    <>
      <aside className="hidden md:flex w-60 min-w-[240px] border-r bg-muted/30 flex-col h-full">
        {/* Logo */}
        <div className="px-4 py-4 border-b">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <MapPin className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-[15px]">Wanderplan</span>
          </div>
        </div>

        {/* Trip list */}
        <div className="flex-1 overflow-y-auto px-3 py-3">
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest mb-2 px-1">
            Meus roteiros
          </p>
          <div className="flex flex-col gap-1">
            {trips.map((trip) => {
              const count = totalActivities(trip.days);
              const isActive = trip.id === activeTripId;
              return (
                <button
                  key={trip.id}
                  onClick={() => setActiveTrip(trip.id)}
                  className={cn(
                    "w-full text-left px-3 py-2.5 rounded-lg border transition-all",
                    isActive
                      ? "bg-background border-primary/30 shadow-sm"
                      : "border-transparent hover:bg-background hover:border-border"
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-base leading-none">{trip.emoji}</span>
                    <span className="text-[13px] font-medium truncate">{trip.name}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5 ml-[22px]">
                    {trip.days.length} dias · {count} atividades
                  </p>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setShowNew(true)}
            className="w-full mt-3 py-2 border border-dashed rounded-lg text-xs text-muted-foreground hover:text-foreground hover:border-border transition-colors flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            novo destino
          </button>
        </div>

        <Separator />

        {/* User footer */}
        <div className="px-3 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProfile(true)}
              className="flex items-center gap-2 flex-1 min-w-0 rounded-lg hover:bg-muted px-1 py-1 transition-colors text-left"
            >
              <Avatar className="w-7 h-7 flex-shrink-0">
                <AvatarImage src={profile?.photoURL} referrerPolicy="no-referrer" />
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                  {profile?.name?.[0]?.toUpperCase() ?? "?"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate leading-tight">{profile?.name ?? "—"}</p>
                {profile?.age && <p className="text-[11px] text-muted-foreground leading-tight">{profile.age} anos</p>}
              </div>
              <Settings className="w-3.5 h-3.5 text-muted-foreground/50 flex-shrink-0" />
            </button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setConfirmLogout(true)}
              className="w-7 h-7 flex-shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Logout confirmation */}
      {confirmLogout && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60] p-4">
          <div className="bg-background rounded-2xl shadow-lg px-6 py-6 w-full max-w-xs flex flex-col gap-4">
            <div>
              <p className="text-[15px] font-semibold">Sair da conta?</p>
              <p className="text-sm text-muted-foreground mt-1">
                Seus roteiros ficam salvos na nuvem. Você pode entrar novamente a qualquer hora.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setConfirmLogout(false)}>Cancelar</Button>
              <Button variant="destructive" className="flex-1" onClick={logout}>Sair</Button>
            </div>
          </div>
        </div>
      )}

      {showNew && <NewTripModal onClose={() => setShowNew(false)} />}
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </>
  );
}
