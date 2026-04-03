"use client";

import { useEffect, useRef, useState } from "react";
import { X, MapPin, Loader2 } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/utils";
import type { ActivityCategory, ActivityLocation } from "@/types";

interface Props {
  tripId: string;
  dayId: string;
  onClose: () => void;
}

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

export function AddActivityModal({ tripId, dayId, onClose }: Props) {
  const { addActivity } = useTripsStore();

  const [form, setForm] = useState({
    time: "09:00",
    title: "",
    description: "",
    category: "sightseeing" as ActivityCategory,
    cost: "",
  });

  // Location search state
  const [locationQuery, setLocationQuery] = useState("");
  const [locationResults, setLocationResults] = useState<NominatimResult[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<ActivityLocation | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!locationQuery.trim() || locationQuery.trim().length < 3) {
      setLocationResults([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLocationLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationQuery)}&format=json&limit=5&accept-language=pt`,
          { headers: { "Accept-Language": "pt" } }
        );
        const data: NominatimResult[] = await res.json();
        setLocationResults(data);
      } catch {
        setLocationResults([]);
      } finally {
        setLocationLoading(false);
      }
    }, 400);
  }, [locationQuery]);

  function selectLocation(result: NominatimResult) {
    const loc: ActivityLocation = {
      address: result.display_name,
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
    };
    setSelectedLocation(loc);
    setLocationQuery("");
    setLocationResults([]);
  }

  function clearLocation() {
    setSelectedLocation(null);
    setLocationQuery("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    addActivity(tripId, dayId, {
      time: form.time,
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      category: form.category,
      cost: form.cost ? parseFloat(form.cost) : undefined,
      location: selectedLocation ?? undefined,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-medium text-[15px] text-gray-900">Nova atividade</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-4 flex flex-col gap-4 overflow-y-auto">
          {/* Time */}
          <div>
            <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
              Horário
            </label>
            <input
              type="time"
              value={form.time}
              onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] text-gray-900 outline-none focus:border-teal-500"
            />
          </div>

          {/* Title */}
          <div>
            <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
              Título *
            </label>
            <input
              autoFocus
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Ex: Visita ao Templo Senso-ji"
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] text-gray-900 outline-none focus:border-teal-500 placeholder:text-gray-300"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
              Descrição
            </label>
            <input
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Detalhes, horário de funcionamento..."
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] text-gray-900 outline-none focus:border-teal-500 placeholder:text-gray-300"
            />
          </div>

          {/* Location search */}
          <div>
            <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
              Local (opcional)
            </label>

            {selectedLocation ? (
              <div className="mt-1 flex items-start gap-2 px-3 py-2 bg-teal-50 border border-teal-200 rounded-lg">
                <MapPin className="w-3.5 h-3.5 text-teal-600 mt-0.5 flex-shrink-0" />
                <p className="text-[12px] text-teal-800 flex-1 leading-snug">{selectedLocation.address}</p>
                <button type="button" onClick={clearLocation} className="text-teal-400 hover:text-teal-600 flex-shrink-0">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="relative mt-1">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="Buscar endereço ou lugar..."
                    className="w-full border border-gray-200 rounded-lg pl-8 pr-3 py-2 text-[13px] text-gray-900 outline-none focus:border-teal-500 placeholder:text-gray-300"
                  />
                  {locationLoading && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 animate-spin" />
                  )}
                </div>

                {locationResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 mt-1 overflow-hidden">
                    {locationResults.map((r) => (
                      <button
                        key={r.place_id}
                        type="button"
                        onClick={() => selectLocation(r)}
                        className="w-full text-left px-3 py-2.5 text-[12px] text-gray-700 hover:bg-gray-50 border-b border-gray-100 last:border-0 flex items-start gap-2"
                      >
                        <MapPin className="w-3 h-3 text-gray-400 mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-2 leading-snug">{r.display_name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
              Categoria
            </label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {(Object.keys(CATEGORY_CONFIG) as ActivityCategory[]).map((cat) => {
                const cfg = CATEGORY_CONFIG[cat];
                const active = form.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, category: cat }))}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-medium border transition-all ${
                      active
                        ? "border-teal-600 bg-teal-50 text-teal-800"
                        : "border-gray-200 text-gray-500 hover:bg-gray-50"
                    }`}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cost */}
          <div>
            <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
              Custo (opcional)
            </label>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-[13px] text-gray-400">R$</span>
              <input
                type="number"
                value={form.cost}
                onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))}
                placeholder="0,00"
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-[13px] text-gray-900 outline-none focus:border-teal-500 placeholder:text-gray-300"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 rounded-xl text-[13px] text-gray-500 hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!form.title.trim()}
              className="flex-1 py-2.5 bg-teal-700 text-white rounded-xl text-[13px] font-medium hover:bg-teal-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Adicionar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
