"use client";

import { useState } from "react";
import { useTripsStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface Props {
  onClose: () => void;
}

const EMOJIS = ["🌍", "🇯🇵", "🇵🇹", "🇦🇷", "🇫🇷", "🇮🇹", "🇪🇸", "🇺🇸", "🇬🇧", "🇹🇭", "🇲🇽", "🇦🇺"];

export function NewTripModal({ onClose }: Props) {
  const { createTrip } = useTripsStore();
  const [form, setForm] = useState({
    name: "", destination: "", emoji: "🌍",
    startDate: "", endDate: "", cities: "", budget: "",
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.startDate || !form.endDate) return;
    createTrip({
      name: form.name.trim(),
      destination: form.destination.trim() || form.name.trim(),
      emoji: form.emoji,
      startDate: form.startDate,
      endDate: form.endDate,
      cities: form.cities.split(",").map((c) => c.trim()).filter(Boolean),
      budget: form.budget ? parseFloat(form.budget) : undefined,
      currency: "BRL",
    });
    onClose();
  }

  const valid = !!form.name.trim() && !!form.startDate && !!form.endDate;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Novo roteiro</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Emoji picker */}
          <div className="flex flex-col gap-1.5">
            <Label>Ícone</Label>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, emoji: e }))}
                  className={cn(
                    "w-9 h-9 rounded-lg text-lg flex items-center justify-center border transition-all",
                    form.emoji === e
                      ? "border-primary bg-primary/10"
                      : "border-border hover:bg-muted"
                  )}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Nome do roteiro *</Label>
            <Input
              autoFocus
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Ex: Europa 2025"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Cidades (separadas por vírgula)</Label>
            <Input
              value={form.cities}
              onChange={(e) => setForm((f) => ({ ...f, cities: e.target.value }))}
              placeholder="Ex: Paris, Amsterdam, Berlim"
            />
          </div>

          <div className="flex gap-3">
            <div className="flex-1 flex flex-col gap-1.5">
              <Label>Início *</Label>
              <Input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              />
            </div>
            <div className="flex-1 flex flex-col gap-1.5">
              <Label>Fim *</Label>
              <Input
                type="date"
                value={form.endDate}
                min={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Orçamento total (opcional)</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">R$</span>
              <Input
                type="number"
                value={form.budget}
                onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
                placeholder="0,00"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={!valid}>Criar roteiro</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
