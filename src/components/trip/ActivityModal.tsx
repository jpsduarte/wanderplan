"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Loader2, ExternalLink, Pencil, Check, X } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { CATEGORY_CONFIG, cn } from "@/lib/utils";
import type { Activity, ActivityCategory, ActivityLocation } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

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
      setLocationResults([]); return;
    }
    debounceRef.current = setTimeout(async () => {
      setLocationLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationQuery)}&format=json&limit=5&accept-language=pt`
        );
        setLocationResults(await res.json());
      } catch { setLocationResults([]); }
      finally { setLocationLoading(false); }
    }, 400);
  }, [locationQuery, editing]);

  function selectLocation(r: NominatimResult) {
    setSelectedLocation({ address: r.display_name, lat: parseFloat(r.lat), lng: parseFloat(r.lon) });
    setLocationQuery("");
    setLocationResults([]);
  }

  function cancelEdit() {
    setEditing(false);
    setForm({ time: activity.time, title: activity.title, description: activity.description ?? "", category: activity.category, cost: activity.cost?.toString() ?? "" });
    setSelectedLocation(activity.location ?? null);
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

  const location = editing ? selectedLocation : activity.location;
  const osmEmbed = location
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${location.lng - 0.008},${location.lat - 0.008},${location.lng + 0.008},${location.lat + 0.008}&layer=mapnik&marker=${location.lat},${location.lng}`
    : null;
  const mapsUrl = location
    ? `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`
    : null;
  const cfg = CATEGORY_CONFIG[editing ? form.category : activity.category];

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 overflow-hidden max-h-[90vh] flex flex-col">
        <DialogHeader className="px-5 py-4 border-b flex-row items-center justify-between space-y-0">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className={cfg.color}>{cfg.label}</Badge>
          </div>
          <div className="flex items-center gap-2">
            {!editing ? (
              <Button variant="ghost" size="sm" onClick={() => setEditing(true)} className="gap-1.5 h-8">
                <Pencil className="w-3.5 h-3.5" /> Editar
              </Button>
            ) : (
              <Button size="sm" onClick={handleSave} disabled={saving || !form.title.trim()} className="gap-1.5 h-8">
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Salvar
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="overflow-y-auto flex-1">
          {/* Map */}
          {osmEmbed && (
            <div className="relative">
              <iframe src={osmEmbed} className="w-full h-44 border-0" loading="lazy" title="Localização" />
              <a
                href={mapsUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-1 bg-background/90 rounded-lg text-xs text-foreground hover:bg-background shadow-sm border transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                Abrir no Maps
              </a>
            </div>
          )}

          <div className="px-5 py-4 flex flex-col gap-4">
            {editing ? (
              <>
                <div className="flex gap-3">
                  <div className="w-28 flex flex-col gap-1.5">
                    <Label>Horário</Label>
                    <Input type="time" value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
                  </div>
                  <div className="flex-1 flex flex-col gap-1.5">
                    <Label>Título *</Label>
                    <Input autoFocus value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Descrição</Label>
                  <Input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Detalhes..." />
                </div>

                {/* Location edit */}
                <div className="flex flex-col gap-1.5">
                  <Label>Local</Label>
                  {selectedLocation ? (
                    <div className="flex items-start gap-2 px-3 py-2 bg-primary/5 border border-primary/20 rounded-lg">
                      <MapPin className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-primary flex-1 leading-snug">{selectedLocation.address}</p>
                      <button type="button" onClick={() => setSelectedLocation(null)} className="text-primary/50 hover:text-primary flex-shrink-0">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                      <Input value={locationQuery} onChange={(e) => setLocationQuery(e.target.value)} placeholder="Buscar endereço..." className="pl-8 pr-8" />
                      {locationLoading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground animate-spin" />}
                      {locationResults.length > 0 && (
                        <div className="absolute top-full left-0 right-0 bg-background border rounded-lg shadow-lg z-10 mt-1 overflow-hidden">
                          {locationResults.map((r) => (
                            <button key={r.place_id} type="button" onClick={() => selectLocation(r)} className="w-full text-left px-3 py-2.5 text-xs hover:bg-muted border-b last:border-0 flex items-start gap-2">
                              <MapPin className="w-3 h-3 text-muted-foreground mt-0.5 flex-shrink-0" />
                              <span className="line-clamp-2 leading-snug">{r.display_name}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Category */}
                <div className="flex flex-col gap-1.5">
                  <Label>Categoria</Label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(CATEGORY_CONFIG) as ActivityCategory[]).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, category: cat }))}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
                          form.category === cat
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-muted-foreground hover:bg-muted"
                        )}
                      >
                        {CATEGORY_CONFIG[cat].label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cost */}
                <div className="flex flex-col gap-1.5">
                  <Label>Custo</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">R$</span>
                    <Input type="number" value={form.cost} onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))} placeholder="0,00" />
                  </div>
                </div>

                <Button variant="outline" onClick={cancelEdit}>Cancelar edição</Button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-muted-foreground">{activity.time}</span>
                  <h3 className="text-base font-semibold">{activity.title}</h3>
                </div>

                {activity.description && (
                  <p className="text-sm text-muted-foreground leading-relaxed -mt-2">{activity.description}</p>
                )}

                {activity.location && !osmEmbed && (
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                    <span>{activity.location.address}</span>
                  </div>
                )}

                {activity.cost !== undefined && (
                  <>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">Custo</span>
                      <span className="text-sm font-medium">
                        R$ {activity.cost.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
