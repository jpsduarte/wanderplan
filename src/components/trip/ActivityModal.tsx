"use client";

import { useEffect, useRef, useState } from "react";
import { X, MapPin, Loader2, ExternalLink, Pencil, Check } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/utils";
import type { Activity, ActivityCategory, ActivityLocation } from "@/types";

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

interface Props {
  tripId: string;
  dayId: string;
  activity: Activity;
  onClose: () => void;
}

export function ActivityModal({ tripId, dayId, activity, onClose }: Props) {
  const { updateActivity } = useTripsStore();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    time: activity.time,
    title: activity.title,
    description: activity.description ?? "",
    category: activity.category,
    cost: activity.cost?.toString() ?? "",
  });
  const [selectedLocation, setSelectedLocation] = useState<ActivityLocation | null>(
    activity.location ?? null
  );
  const [locationQuery, setLocationQuery] = useState("");
  const [locationResults, setLocationResults] = useState<NominatimResult[]>([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!editing) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!locationQuery.trim() || locationQuery.trim().length < 3) {
      setLocationResults([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLocationLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationQuery)}&format=json&limit=5&accept-language=pt`
        );
        const data: NominatimResult[] = await res.json();
        setLocationResults(data);
      } catch {
        setLocationResults([]);
      } finally {
        setLocationLoading(false);
      }
    }, 400);
  }, [locationQuery, editing]);

  function selectLocation(r: NominatimResult) {
    setSelectedLocation({ address: r.display_name, lat: parseFloat(r.lat), lng: parseFloat(r.lon) });
    setLocationQuery("");
    setLocationResults([]);
  }

  async function handleSave() {
    setSaving(true);
    updateActivity(tripId, dayId, activity.id, {
      time: form.time,
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      category: form.category,
      cost: form.cost ? parseFloat(form.cost) : undefined,
      location: selectedLocation ?? undefined,
    });
    setSaving(false);
    setEditing(false);
  }

  const cfg = CATEGORY_CONFIG[editing ? form.category : activity.category];
  const location = editing ? selectedLocation : activity.location;
  const mapsUrl = location
    ? `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`
    : null;
  const osmEmbed = location
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${location.lng - 0.008},${location.lat - 0.008},${location.lng + 0.008},${location.lat + 0.008}&layer=mapnik&marker=${location.lat},${location.lng}`
    : null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${cfg.color}`}>
              {cfg.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] text-gray-500 hover:bg-gray-100 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                Editar
              </button>
            ) : (
              <button
                onClick={handleSave}
                disabled={saving || !form.title.trim()}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-50 transition-colors"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Salvar
              </button>
            )}
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1">
          {/* Map preview */}
          {osmEmbed && (
            <div className="relative">
              <iframe
                src={osmEmbed}
                className="w-full h-44 border-0"
                loading="lazy"
                title="Localização"
              />
              <a
                href={mapsUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-1 bg-white/90 rounded-lg text-[11px] text-gray-700 hover:bg-white shadow-sm border border-gray-100 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                Abrir no Maps
              </a>
            </div>
          )}

          <div className="px-5 py-4 flex flex-col gap-4">
            {/* Time + Title */}
            {editing ? (
              <>
                <div className="flex gap-3">
                  <div className="w-28">
                    <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">Horário</label>
                    <input
                      type="time"
                      value={form.time}
                      onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                      className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] outline-none focus:border-teal-500"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">Título *</label>
                    <input
                      autoFocus
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] outline-none focus:border-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">Descrição</label>
                  <input
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Detalhes..."
                    className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] outline-none focus:border-teal-500 placeholder:text-gray-300"
                  />
                </div>

                {/* Location edit */}
                <div>
                  <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">Local</label>
                  {selectedLocation ? (
                    <div className="mt-1 flex items-start gap-2 px-3 py-2 bg-teal-50 border border-teal-200 rounded-lg">
                      <MapPin className="w-3.5 h-3.5 text-teal-600 mt-0.5 flex-shrink-0" />
                      <p className="text-[12px] text-teal-800 flex-1 leading-snug">{selectedLocation.address}</p>
                      <button type="button" onClick={() => setSelectedLocation(null)} className="text-teal-400 hover:text-teal-600">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="relative mt-1">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                      <input
                        value={locationQuery}
                        onChange={(e) => setLocationQuery(e.target.value)}
                        placeholder="Buscar endereço ou lugar..."
                        className="w-full border border-gray-200 rounded-lg pl-8 pr-8 py-2 text-[13px] outline-none focus:border-teal-500 placeholder:text-gray-300"
                      />
                      {locationLoading && (
                        <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 animate-spin" />
                      )}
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
                  <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">Categoria</label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {(Object.keys(CATEGORY_CONFIG) as ActivityCategory[]).map((cat) => {
                      const c = CATEGORY_CONFIG[cat];
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, category: cat }))}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-medium border transition-all ${
                            form.category === cat
                              ? "border-teal-600 bg-teal-50 text-teal-800"
                              : "border-gray-200 text-gray-500 hover:bg-gray-50"
                          }`}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cost */}
                <div>
                  <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">Custo</label>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-[13px] text-gray-400">R$</span>
                    <input
                      type="number"
                      value={form.cost}
                      onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))}
                      placeholder="0,00"
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-[13px] outline-none focus:border-teal-500 placeholder:text-gray-300"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => { setEditing(false); setForm({ time: activity.time, title: activity.title, description: activity.description ?? "", category: activity.category, cost: activity.cost?.toString() ?? "" }); setSelectedLocation(activity.location ?? null); }}
                  className="py-2 border border-gray-200 rounded-xl text-[13px] text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  Cancelar edição
                </button>
              </>
            ) : (
              <>
                {/* View mode */}
                <div className="flex items-center gap-3">
                  <span className="text-[13px] font-medium text-gray-400">{activity.time}</span>
                  <h3 className="text-[16px] font-semibold text-gray-900">{activity.title}</h3>
                </div>

                {activity.description && (
                  <p className="text-[13px] text-gray-500 leading-relaxed -mt-2">{activity.description}</p>
                )}

                {activity.location && !osmEmbed && (
                  <div className="flex items-start gap-2 text-[12px] text-gray-500">
                    <MapPin className="w-3.5 h-3.5 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span>{activity.location.address}</span>
                  </div>
                )}

                {activity.cost !== undefined && (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Custo</span>
                    <span className="text-[13px] font-medium text-gray-700">
                      R$ {activity.cost.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
