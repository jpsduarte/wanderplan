"use client";

import { useState } from "react";
import { Share2, Plus } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { cn, formatDate, totalActivities } from "@/lib/utils";
import { DayView } from "./DayView";
import { AddActivityModal } from "./AddActivityModal";
import { HamburgerButton } from "../layout/AppShell";

interface Props {
  onMenuClick: () => void;
}

export function TripMain({ onMenuClick }: Props) {
  const { getActiveTrip, getActiveDay, activeDayId, setActiveDay } = useTripsStore();
  const trip = getActiveTrip();
  const activeDay = getActiveDay();
  const [showAdd, setShowAdd] = useState(false);

  if (!trip) return null;

  const count = totalActivities(trip.days);

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100">
        <div className="md:hidden">
          <HamburgerButton onClick={onMenuClick} />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="font-medium text-[17px] text-gray-900 truncate">
            {trip.emoji} {trip.name}
          </h1>
          <p className="text-[12px] text-gray-400 mt-0.5 truncate">
            {formatDate(trip.startDate)} – {formatDate(trip.endDate)} ·{" "}
            {trip.cities.join(", ")}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-full text-[12px] text-gray-500 hover:bg-gray-50 transition-colors">
            <Share2 className="w-3.5 h-3.5" />
            compartilhar
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-700 text-white rounded-full text-[12px] hover:bg-teal-800 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">atividade</span>
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex gap-2 px-4 py-3 border-b border-gray-100 overflow-x-auto">
        {[
          { value: trip.days.length, label: "dias" },
          { value: count, label: "atividades" },
          { value: trip.cities.length, label: "cidades" },
          ...(trip.budget
            ? [{ value: `R$ ${trip.budget.toLocaleString("pt-BR")}`, label: "orçamento" }]
            : []),
        ].map((s) => (
          <div key={s.label} className="bg-gray-50 rounded-lg px-3 py-2 text-center min-w-[60px] flex-shrink-0">
            <p className="font-medium text-[14px] text-gray-900">{s.value}</p>
            <p className="text-[10px] text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Day tabs */}
      <div className="flex gap-1.5 px-4 py-3 border-b border-gray-100 overflow-x-auto">
        {trip.days.map((day, i) => (
          <button
            key={day.id}
            onClick={() => setActiveDay(day.id)}
            className={cn(
              "px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap border transition-all flex-shrink-0",
              day.id === activeDayId
                ? "bg-teal-700 text-white border-teal-700"
                : "border-gray-200 text-gray-500 hover:bg-gray-50"
            )}
          >
            Dia {i + 1} · {formatDate(day.date)}
          </button>
        ))}
      </div>

      {/* Day content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {activeDay ? (
          <DayView
            trip={trip}
            day={activeDay}
            onAddActivity={() => setShowAdd(true)}
          />
        ) : (
          <p className="text-sm text-gray-400">Selecione um dia</p>
        )}
      </div>

      {showAdd && trip && activeDay && (
        <AddActivityModal
          tripId={trip.id}
          dayId={activeDay.id}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}
