"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useTripsStore } from "@/lib/store";

interface Props {
  onClose: () => void;
}

const EMOJIS = ["🌍", "🇯🇵", "🇵🇹", "🇦🇷", "🇫🇷", "🇮🇹", "🇪🇸", "🇺🇸", "🇬🇧", "🇹🇭", "🇲🇽", "🇦🇺"];

export function NewTripModal({ onClose }: Props) {
  const { createTrip } = useTripsStore();

  const [form, setForm] = useState({
    name: "",
    destination: "",
    emoji: "🌍",
    startDate: "",
    endDate: "",
    cities: "",
    budget: "",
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
      cities: form.cities
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      budget: form.budget ? parseFloat(form.budget) : undefined,
      currency: "BRL",
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-medium text-[15px] text-gray-900">Novo roteiro</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-4 flex flex-col gap-4">
          {/* Emoji picker */}
          <div>
            <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
              Ícone
            </label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, emoji: e }))}
                  className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center border transition-all ${
                    form.emoji === e
                      ? "border-teal-600 bg-teal-50"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
              Nome do roteiro *
            </label>
            <input
              autoFocus
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Ex: Europa 2025"
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] text-gray-900 outline-none focus:border-teal-500 placeholder:text-gray-300"
            />
          </div>

          {/* Cities */}
          <div>
            <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
              Cidades (separadas por vírgula)
            </label>
            <input
              value={form.cities}
              onChange={(e) => setForm((f) => ({ ...f, cities: e.target.value }))}
              placeholder="Ex: Paris, Amsterdam, Berlim"
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] text-gray-900 outline-none focus:border-teal-500 placeholder:text-gray-300"
            />
          </div>

          {/* Dates */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
                Início *
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] text-gray-900 outline-none focus:border-teal-500"
              />
            </div>
            <div className="flex-1">
              <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
                Fim *
              </label>
              <input
                type="date"
                value={form.endDate}
                min={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] text-gray-900 outline-none focus:border-teal-500"
              />
            </div>
          </div>

          {/* Budget */}
          <div>
            <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
              Orçamento total (opcional)
            </label>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-[13px] text-gray-400">R$</span>
              <input
                type="number"
                value={form.budget}
                onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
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
              disabled={!form.name.trim() || !form.startDate || !form.endDate}
              className="flex-1 py-2.5 bg-teal-700 text-white rounded-xl text-[13px] font-medium hover:bg-teal-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Criar roteiro
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
