"use client";

import { useState } from "react";
import { Loader2, User } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CompleteProfileModal() {
  const { updateProfile } = useAuth();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed) { setError("Digite o seu nome para continuar."); return; }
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
      <div className="bg-background rounded-2xl shadow-lg w-full max-w-sm px-8 py-10 flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-lg font-semibold">Bem-vindo ao Wanderplan!</h2>
          <p className="text-sm text-muted-foreground">Como você quer ser chamado?</p>
        </div>

        <div className="flex flex-col gap-3">
          <Input
            placeholder="Seu nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            autoFocus
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
          <Button onClick={handleSubmit} disabled={loading || !name.trim()} className="w-full gap-2">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Começar
          </Button>
        </div>
      </div>
    </div>
  );
}
