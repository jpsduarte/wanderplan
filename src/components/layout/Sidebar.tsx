"use client";

import { useState } from "react";
import { MapPin, Plus, LogOut, Settings } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { cn, totalActivities } from "@/lib/utils";
import { NewTripModal } from "../trip/NewTripModal";
import { ProfileModal } from "../profile/ProfileModal";

export function Sidebar() {
  const { trips, activeTripId, setActiveTrip } = useTripsStore();
  const { profile, logout } = useAuth();
  const [showNew, setShowNew] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  return (
    <>
      <aside className="hidden md:flex w-60 min-w-[240px] border-r border-gray-100 bg-gray-50 flex-col h-full">
        {/* Logo */}
        <div className="px-4 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-teal-700 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-white" />
            </div>
            <span className="font-medium text-[15px] text-gray-900">Wanderplan</span>
          </div>
        </div>

        {/* Trip list */}
        <div className="flex-1 overflow-y-auto px-3 py-3">
          <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2 px-1">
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
                      ? "bg-white border-teal-700/30 shadow-sm"
                      : "border-transparent hover:bg-white hover:border-gray-200"
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-base leading-none">{trip.emoji}</span>
                    <span className="text-[13px] font-medium text-gray-900 truncate">
                      {trip.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 ml-[22px]">
                    {trip.days.length} dias · {count} atividades
                  </p>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setShowNew(true)}
            className="w-full mt-3 py-2 border border-dashed border-gray-300 rounded-lg text-[12px] text-gray-400 hover:text-gray-600 hover:border-gray-400 transition-colors flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            novo destino
          </button>
        </div>

        {/* User footer */}
        <div className="px-3 py-3 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProfile(true)}
              className="flex items-center gap-2 flex-1 min-w-0 rounded-lg hover:bg-gray-100 px-1 py-1 transition-colors text-left"
              title="Editar perfil"
            >
              {profile?.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.photoURL}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-xs font-semibold flex-shrink-0">
                  {profile?.name?.[0]?.toUpperCase() ?? "?"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-medium text-gray-700 truncate leading-tight">
                  {profile?.name ?? "—"}
                </p>
                {profile?.age && (
                  <p className="text-[11px] text-gray-400 leading-tight">{profile.age} anos</p>
                )}
              </div>
              <Settings className="w-3.5 h-3.5 text-gray-300 flex-shrink-0" />
            </button>

            <button
              onClick={() => setConfirmLogout(true)}
              title="Sair"
              className="p-1.5 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Logout confirmation */}
      {confirmLogout && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-lg px-6 py-6 w-full max-w-xs flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-[15px] font-semibold text-gray-900">Sair da conta?</p>
              <p className="text-sm text-gray-400">
                Seus roteiros ficam salvos na nuvem. Você pode entrar novamente a qualquer hora.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmLogout(false)}
                className="flex-1 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={logout}
                className="flex-1 py-2 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}

      {showNew && <NewTripModal onClose={() => setShowNew(false)} />}
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </>
  );
}
