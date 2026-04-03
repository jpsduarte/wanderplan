"use client";

import { useState } from "react";
import { Trash2, Plus, Clock } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/utils";
import type { Trip, Day, Activity } from "@/types";

interface Props {
  trip: Trip;
  day: Day;
  onAddActivity: () => void;
}

export function DayView({ trip, day, onAddActivity }: Props) {
  const { deleteActivity, updateDayLabel } = useTripsStore();
  const [editingLabel, setEditingLabel] = useState(false);
  const [labelInput, setLabelInput] = useState(day.label ?? "");

  function handleLabelBlur() {
    setEditingLabel(false);
    updateDayLabel(trip.id, day.id, labelInput);
  }

  return (
    <div>
      {/* Day label */}
      <div className="mb-4">
        {editingLabel ? (
          <input
            autoFocus
            value={labelInput}
            onChange={(e) => setLabelInput(e.target.value)}
            onBlur={handleLabelBlur}
            onKeyDown={(e) => e.key === "Enter" && handleLabelBlur()}
            placeholder="Ex: Chegada · Tokyo"
            className="text-[13px] font-medium text-gray-500 bg-transparent border-b border-teal-500 outline-none pb-0.5"
          />
        ) : (
          <button
            onClick={() => setEditingLabel(true)}
            className="text-[13px] font-medium text-gray-400 hover:text-gray-600 transition-colors"
          >
            {day.label || "Clique para nomear este dia…"}
          </button>
        )}
      </div>

      {/* Activities */}
      {day.activities.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
            <Clock className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-[13px] text-gray-400">Nenhuma atividade ainda neste dia</p>
          <button
            onClick={onAddActivity}
            className="px-4 py-2 bg-teal-700 text-white rounded-full text-[12px] hover:bg-teal-800 transition-colors"
          >
            Adicionar atividade
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {day.activities.map((act) => (
            <ActivityCard
              key={act.id}
              activity={act}
              onDelete={() => deleteActivity(trip.id, day.id, act.id)}
            />
          ))}

          <button
            onClick={onAddActivity}
            className="flex items-center gap-2 px-4 py-3 border border-dashed border-gray-200 rounded-xl text-[13px] text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-colors mt-1"
          >
            <Plus className="w-4 h-4" />
            adicionar atividade
          </button>
        </div>
      )}
    </div>
  );
}

function ActivityCard({
  activity,
  onDelete,
}: {
  activity: Activity;
  onDelete: () => void;
}) {
  const cfg = CATEGORY_CONFIG[activity.category];
  const [hover, setHover] = useState(false);

  return (
    <div
      className="flex gap-3 px-4 py-3 border border-gray-100 rounded-xl bg-white hover:border-gray-200 transition-all group"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="text-[11px] font-medium text-gray-400 min-w-[40px] pt-0.5">
        {activity.time}
      </div>
      <div
        className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
        style={{ background: cfg.dot }}
      />
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium text-gray-900 truncate">{activity.title}</p>
        {activity.description && (
          <p className="text-[12px] text-gray-400 mt-0.5 truncate">{activity.description}</p>
        )}
        <span
          className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full mt-1.5 ${cfg.color}`}
        >
          {cfg.label}
        </span>
      </div>
      {hover && (
        <button
          onClick={onDelete}
          className="text-gray-300 hover:text-red-400 transition-colors p-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
