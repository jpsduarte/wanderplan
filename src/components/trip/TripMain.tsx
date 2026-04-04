"use client";

import { useState } from "react";
import { Share2, Plus } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { cn, formatDate, totalActivities } from "@/lib/utils";
import { DayView } from "./DayView";
import { AddActivityModal } from "./AddActivityModal";
import { Button } from "@/components/ui/button";

export function TripMain() {
  const { getActiveTrip, getActiveDay, activeDayId, setActiveDay } = useTripsStore();
  const trip = getActiveTrip();
  const activeDay = getActiveDay();
  const [showAdd, setShowAdd] = useState(false);

  if (!trip) return null;

  const count = totalActivities(trip.days);

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-4 border-b">
        <div className="flex-1 min-w-0">
          <h1 className="font-semibold text-[17px] truncate">
            {trip.emoji} {trip.name}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 truncate">
            {formatDate(trip.startDate)} – {formatDate(trip.endDate)} · {trip.cities.join(", ")}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Button variant="outline" size="sm" className="hidden sm:flex gap-1.5">
            <Share2 className="w-3.5 h-3.5" />
            Compartilhar
          </Button>
          <Button size="sm" onClick={() => setShowAdd(true)} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Atividade</span>
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex gap-2 px-4 py-3 border-b overflow-x-auto">
        {[
          { value: trip.days.length, label: "dias" },
          { value: count, label: "atividades" },
          { value: trip.cities.length, label: "cidades" },
          ...(trip.budget ? [{ value: `R$ ${trip.budget.toLocaleString("pt-BR")}`, label: "orçamento" }] : []),
        ].map((s) => (
          <div key={s.label} className="bg-muted rounded-lg px-3 py-2 text-center min-w-[60px] flex-shrink-0">
            <p className="font-semibold text-sm">{s.value}</p>
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Day tabs */}
      <div className="flex gap-1.5 px-4 py-3 border-b overflow-x-auto">
        {trip.days.map((day, i) => (
          <button
            key={day.id}
            onClick={() => setActiveDay(day.id)}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all flex-shrink-0",
              day.id === activeDayId
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:bg-muted"
            )}
          >
            Dia {i + 1} · {formatDate(day.date)}
          </button>
        ))}
      </div>

      {/* Day content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {activeDay ? (
          <DayView trip={trip} day={activeDay} onAddActivity={() => setShowAdd(true)} />
        ) : (
          <p className="text-sm text-muted-foreground">Selecione um dia</p>
        )}
      </div>

      {showAdd && trip && activeDay && (
        <AddActivityModal tripId={trip.id} dayId={activeDay.id} onClose={() => setShowAdd(false)} />
      )}
    </div>
  );
}
