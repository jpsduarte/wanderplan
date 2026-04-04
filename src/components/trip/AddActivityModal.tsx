"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Loader2, X } from "lucide-react";
import { useTripsStore } from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/utils";
import type { ActivityCategory, ActivityLocation } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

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
    time: "09:00", title: "", description: "",
    category: "sightseeing" as ActivityCategory, cost: "",
  });
  const [locationQuery, setLocationQuery] = useState("");
  const [locationResults, setLocationResults] = useState<NominatimResult[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<ActivityLocation | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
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
  }, [locationQuery]);

  function selectLocation(r: NominatimResult) {
    setSelectedLocation({ address: r.display_name, lat: parseFloat(r.lat), lng: parseFloat(r.lon) });
    setLocationQuery("");
    setLocationResults([]);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.title.trim()) return;
    addActivity(tripId, dayId, {
      time: form.time, title: form.title.trim(),
      description: form.description.trim() || undefined,
      category: form.category,
      cost: form.cost ? parseFloat(form.cost) : undefined,
      location: selectedLocation ?? undefined,
    });
    onClose();
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nova atividade</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Horário</Label>
            <Input type="time" value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Título *</Label>
            <Input
              autoFocus
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Ex: Visita ao Templo Senso-ji"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Descrição</Label>
            <Input
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Detalhes, horário de funcionamento..."
            />
          </div>

          {/* Location search */}
          <div className="flex flex-col gap-1.5">
            <Label>Local (opcional)</Label>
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
                <Input
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder="Buscar endereço ou lugar..."
                  className="pl-8 pr-8"
                />
                {locationLoading && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground animate-spin" />
                )}
                {locationResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 bg-background border rounded-lg shadow-lg z-10 mt-1 overflow-hidden">
                    {locationResults.map((r) => (
                      <button
                        key={r.place_id}
                        type="button"
                        onClick={() => selectLocation(r)}
                        className="w-full text-left px-3 py-2.5 text-xs text-foreground hover:bg-muted border-b last:border-0 flex items-start gap-2"
                      >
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
            <Label>Custo (opcional)</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">R$</span>
              <Input
                type="number"
                value={form.cost}
                onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))}
                placeholder="0,00"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={!form.title.trim()}>Adicionar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
