"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";
import { TripMain } from "../trip/TripMain";
import { LoginPage } from "../auth/LoginPage";
import { CompleteProfileModal } from "../auth/CompleteProfileModal";
import { useTripsStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { loadTrips } from "@/lib/firestore";

export function AppShell() {
  const { user, profile, loading: authLoading } = useAuth();
  const { activeTripId, setUid, setTrips, clearTrips } = useTripsStore();
  const [tripsLoading, setTripsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setUid(user.uid);
      setTripsLoading(true);
      loadTrips(user.uid)
        .then((trips) => setTrips(trips))
        .catch(console.error)
        .finally(() => setTripsLoading(false));
    } else {
      clearTrips();
    }
  }, [user]);

  if (authLoading || tripsLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3 text-gray-400">
          <div className="w-6 h-6 border-2 border-teal-700 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Carregando...</span>
        </div>
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return (
    <>
      <div className="flex h-screen overflow-hidden bg-white">
        {/* Desktop sidebar */}
        <Sidebar />

        <main className="flex-1 overflow-hidden min-w-0">
          {activeTripId ? (
            <TripMain />
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400 text-sm pb-16 md:pb-0">
              Selecione ou crie um roteiro para começar
            </div>
          )}
        </main>
      </div>

      {/* Mobile bottom nav + FAB */}
      <MobileNav />

      {!profile?.name && <CompleteProfileModal />}
    </>
  );
}
