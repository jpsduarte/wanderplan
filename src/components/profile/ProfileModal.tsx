"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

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
    if (!trimmedName) { setError("O nome não pode ficar vazio."); return; }
    const parsedAge = age.trim() ? parseInt(age.trim(), 10) : undefined;
    if (age.trim() && (isNaN(parsedAge!) || parsedAge! < 1 || parsedAge! > 120)) {
      setError("Idade inválida."); return;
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
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Meu perfil</DialogTitle>
        </DialogHeader>

        <div className="flex items-center gap-3 py-1">
          <Avatar className="w-12 h-12">
            <AvatarImage src={profile?.photoURL} referrerPolicy="no-referrer" />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {profile?.name?.[0]?.toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{profile?.name ?? "—"}</p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.email ?? user?.phoneNumber ?? ""}
            </p>
          </div>
        </div>

        <Separator />

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Nome</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>
              Idade <span className="text-muted-foreground font-normal">(opcional)</span>
            </Label>
            <Input
              type="number"
              min={1}
              max={120}
              placeholder="Ex: 28"
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={loading} className="gap-2">
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {saved ? "Salvo!" : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
