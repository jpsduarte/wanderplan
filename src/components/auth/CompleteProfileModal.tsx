"use client";

import { useState } from "react";
import { Loader2, User } from "lucide-react";
import { useAuth } from "@/lib/auth";

export function CompleteProfileModal() {
  const { updateProfile } = useAuth();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Digite o seu nome para continuar.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await updateProfile({ name: trimmed, createdAt: new Date().toISOString() });
    } catch {
      setError("Erro ao salvar. Tente novamente.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-sm px-8 py-10 flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center">
            <User className="w-6 h-6 text-teal-700" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Bem-vindo ao Wanderplan!</h2>
          <p className="text-sm text-gray-400">
            Como você quer ser chamado?
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="Seu nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
            autoFocus
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
          <button
            onClick={handleSubmit}
            disabled={loading || !name.trim()}
            className="w-full py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Começar
          </button>
        </div>
      </div>
    </div>
  );
}
