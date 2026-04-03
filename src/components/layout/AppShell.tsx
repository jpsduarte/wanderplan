"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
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
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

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
        <Sidebar
          isOpen={mobileSidebarOpen}
          onClose={() => setMobileSidebarOpen(false)}
        />
        <main className="flex-1 overflow-hidden min-w-0">
          {activeTripId ? (
            <TripMain onMenuClick={() => setMobileSidebarOpen(true)} />
          ) : (
            <EmptyState onMenuClick={() => setMobileSidebarOpen(true)} />
          )}
        </main>
      </div>

      {!profile?.name && <CompleteProfileModal />}
    </>
  );
}

function EmptyState({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100 md:hidden">
        <HamburgerButton onClick={onMenuClick} />
      </div>
      <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
        Selecione ou crie um roteiro para começar
      </div>
    </div>
  );
}

export function HamburgerButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
      aria-label="Abrir menu"
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M3 5h14M3 10h14M3 15h14" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </button>
  );
}
