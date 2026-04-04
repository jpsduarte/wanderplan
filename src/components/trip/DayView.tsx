"use client";

import { useEffect, useState } from "react";
import { Trash2, Plus, Clock, MapPin } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/utils";
import type { Trip, Day, Activity } from "@/types";
import { fetchWeatherForDates, geocodeCity, weatherIcon, weatherLabel, type DayWeather } from "@/lib/weather";
import { ActivityModal } from "./ActivityModal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Props {
  trip: Trip;
  day: Day;
  onAddActivity: () => void;
}

export function DayView({ trip, day, onAddActivity }: Props) {
  const { deleteActivity, updateDayLabel } = useTripsStore();
  const [editingLabel, setEditingLabel] = useState(false);
  const [labelInput, setLabelInput] = useState(day.label ?? "");
  const [weather, setWeather] = useState<DayWeather | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  useEffect(() => { setLabelInput(day.label ?? ""); }, [day.label]);

  useEffect(() => {
    const city = trip.cities[0] ?? trip.destination;
    if (!city) return;
    let cancelled = false;
    geocodeCity(city).then((coords) => {
      if (!coords || cancelled) return;
      fetchWeatherForDates(coords.lat, coords.lng, [day.date]).then((forecast) => {
        if (cancelled) return;
        setWeather(forecast.find((f) => f.date === day.date) ?? null);
      });
    });
    return () => { cancelled = true; };
  }, [day.date, trip.cities, trip.destination]);

  function handleLabelBlur() {
    setEditingLabel(false);
    updateDayLabel(trip.id, day.id, labelInput);
  }

  return (
    <div>
      {/* Day label + weather */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          {editingLabel ? (
            <input
              autoFocus
              value={labelInput}
              onChange={(e) => setLabelInput(e.target.value)}
              onBlur={handleLabelBlur}
              onKeyDown={(e) => e.key === "Enter" && handleLabelBlur()}
              placeholder="Ex: Chegada · Tokyo"
              className="text-sm font-medium text-muted-foreground bg-transparent border-b border-primary outline-none pb-0.5"
            />
          ) : (
            <button
              onClick={() => setEditingLabel(true)}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors text-left"
            >
              {day.label || "Clique para nomear este dia…"}
            </button>
          )}
        </div>

        {weather && (
          <div
            title={weatherLabel(weather.code)}
            className="flex items-center gap-1.5 bg-muted border rounded-full px-2.5 py-1 flex-shrink-0"
          >
            <span className="text-base leading-none">{weatherIcon(weather.code)}</span>
            <span className="text-xs text-foreground font-medium">{weather.tempMax}°</span>
            <span className="text-xs text-muted-foreground">/ {weather.tempMin}°</span>
          </div>
        )}
      </div>

      {day.activities.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
            <Clock className="w-5 h-5 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">Nenhuma atividade ainda neste dia</p>
          <Button size="sm" onClick={onAddActivity}>Adicionar atividade</Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {day.activities.map((act) => (
            <ActivityCard
              key={act.id}
              activity={act}
              onClick={() => setSelectedActivity(act)}
              onDelete={() => deleteActivity(trip.id, day.id, act.id)}
            />
          ))}
          <button
            onClick={onAddActivity}
            className="flex items-center gap-2 px-4 py-3 border border-dashed rounded-xl text-sm text-muted-foreground hover:text-foreground hover:border-border transition-colors mt-1"
          >
            <Plus className="w-4 h-4" />
            adicionar atividade
          </button>
        </div>
      )}

      {selectedActivity && (
        <ActivityModal
          tripId={trip.id}
          dayId={day.id}
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
        />
      )}
    </div>
  );
}

function ActivityCard({ activity, onClick, onDelete }: { activity: Activity; onClick: () => void; onDelete: () => void }) {
  const cfg = CATEGORY_CONFIG[activity.category];
  return (
    <div
      className="flex gap-3 px-4 py-3 border rounded-xl bg-background hover:border-border/80 transition-all cursor-pointer group"
      onClick={onClick}
    >
      <div className="text-xs font-medium text-muted-foreground min-w-[40px] pt-0.5">{activity.time}</div>
      <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: cfg.dot }} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{activity.title}</p>
        {activity.description && (
          <p className="text-xs text-muted-foreground mt-0.5 truncate">{activity.description}</p>
        )}
        {activity.location && (
          <span className="inline-flex items-center gap-1 text-xs text-primary mt-1">
            <MapPin className="w-3 h-3" />
            <span className="truncate max-w-[180px]">
              {activity.location.address.split(",").slice(0, 2).join(",")}
            </span>
          </span>
        )}
        <Badge variant="secondary" className={`mt-1.5 text-[10px] ${cfg.color}`}>{cfg.label}</Badge>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        className="text-muted-foreground/30 hover:text-destructive transition-colors p-1 opacity-0 group-hover:opacity-100"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
