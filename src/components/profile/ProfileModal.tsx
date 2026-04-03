"use client";

import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";

interface Props {
  onClose: () => void;
}

export function ProfileModal({ onClose }: Props) {
  const { user, profile, updateProfile } = useAuth();
  const [name, setName] = useState(profile?.name ?? "");
  const [age, setAge] = useState(profile?.age?.toString() ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(profile?.name ?? "");
    setAge(profile?.age?.toString() ?? "");
  }, [profile]);

  const handleSave = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("O nome não pode ficar vazio.");
      return;
    }
    const parsedAge = age.trim() ? parseInt(age.trim(), 10) : undefined;
    if (age.trim() && (isNaN(parsedAge!) || parsedAge! < 1 || parsedAge! > 120)) {
      setError("Idade inválida.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await updateProfile({ name: trimmedName, age: parsedAge });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setError("Erro ao salvar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-sm">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-[15px] font-semibold text-gray-900">Meu perfil</h2>
          <button
            onClick={onClose}
            className="p-1 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 flex flex-col gap-4">
          {/* Avatar + email/phone */}
          <div className="flex items-center gap-3">
            {profile?.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photoURL}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-lg font-semibold">
                {profile?.name?.[0]?.toUpperCase() ?? "?"}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {profile?.name ?? "—"}
              </p>
              <p className="text-xs text-gray-400 truncate">
                {user?.email ?? user?.phoneNumber ?? ""}
              </p>
            </div>
          </div>

          {/* Name field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500">Nome</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
            />
          </div>

          {/* Age field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500">
              Idade <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <input
              type="number"
              min={1}
              max={120}
              placeholder="Ex: 28"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
            />
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {saved ? "Salvo!" : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}
