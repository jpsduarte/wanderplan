"use client";

import { useRef, useState } from "react";
import { MapPin, ArrowLeft, Phone, Loader2 } from "lucide-react";
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from "firebase/auth";
import { useAuth } from "@/lib/auth";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

type Step = "initial" | "phone-input" | "code-input";

export function LoginPage() {
  const { signInWithGoogle } = useAuth();
  const [step, setStep] = useState<Step>("initial");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [smsCode, setSmsCode] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch {
      setError("Erro ao entrar com Google. Tente novamente.");
      setLoading(false);
    }
  };

  const handleSendSMS = async () => {
    if (!auth || !recaptchaContainerRef.current) return;
    const trimmed = phoneNumber.trim();
    if (!trimmed.startsWith("+") || trimmed.length < 8) {
      setError("Digite o número com o código do país (ex: +55 11 91234-5678)");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (!recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current = new RecaptchaVerifier(
          auth,
          recaptchaContainerRef.current,
          { size: "invisible" }
        );
      }
      const result = await signInWithPhoneNumber(
        auth,
        trimmed.replace(/\s/g, ""),
        recaptchaVerifierRef.current
      );
      setConfirmationResult(result);
      setStep("code-input");
    } catch {
      setError("Erro ao enviar o SMS. Verifique o número e tente novamente.");
      recaptchaVerifierRef.current?.clear();
      recaptchaVerifierRef.current = null;
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!confirmationResult) return;
    if (smsCode.length !== 6) { setError("O código tem 6 dígitos."); return; }
    setLoading(true);
    setError(null);
    try {
      await confirmationResult.confirm(smsCode);
    } catch {
      setError("Código inválido ou expirado. Tente novamente.");
      setLoading(false);
    }
  };

  const goBack = () => {
    setStep(step === "code-input" ? "phone-input" : "initial");
    setError(null);
    setSmsCode("");
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-muted/40">
      <div ref={recaptchaContainerRef} />

      <div className="bg-background rounded-2xl border shadow-sm px-10 py-12 flex flex-col items-center gap-6 w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 w-full">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <MapPin className="w-6 h-6 text-primary-foreground" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-semibold">Wanderplan</h1>
            <p className="text-sm text-muted-foreground mt-1">Crie roteiros de viagem dia a dia</p>
          </div>
        </div>

        <Separator />

        {step === "initial" && (
          <div className="w-full flex flex-col gap-3">
            <Button variant="outline" className="w-full gap-3" onClick={handleGoogleSignIn} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GoogleIcon />}
              Entrar com Google
            </Button>
            <Button variant="outline" className="w-full gap-3" onClick={() => { setStep("phone-input"); setError(null); }} disabled={loading}>
              <Phone className="w-4 h-4 text-muted-foreground" />
              Entrar com celular
            </Button>
          </div>
        )}

        {step === "phone-input" && (
          <div className="w-full flex flex-col gap-3">
            <p className="text-sm text-muted-foreground text-center">
              Você vai receber um código SMS para confirmar o seu número.
            </p>
            <Input
              type="tel"
              placeholder="+55 11 91234-5678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendSMS()}
              autoFocus
            />
            <Button onClick={handleSendSMS} disabled={loading || !phoneNumber.trim()} className="w-full gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Enviar SMS
            </Button>
            <Button variant="ghost" size="sm" onClick={goBack} className="gap-1 text-muted-foreground">
              <ArrowLeft className="w-3.5 h-3.5" />
              Voltar
            </Button>
          </div>
        )}

        {step === "code-input" && (
          <div className="w-full flex flex-col gap-3">
            <p className="text-sm text-muted-foreground text-center">
              Código enviado para{" "}
              <span className="font-medium text-foreground">{phoneNumber.trim()}</span>.{" "}
              Digite os 6 dígitos.
            </p>
            <Input
              type="text"
              inputMode="numeric"
              placeholder="123456"
              maxLength={6}
              value={smsCode}
              onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && handleVerifyCode()}
              className="text-center tracking-[0.5em]"
              autoFocus
            />
            <Button onClick={handleVerifyCode} disabled={loading || smsCode.length !== 6} className="w-full gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Verificar
            </Button>
            <Button variant="ghost" size="sm" onClick={goBack} className="gap-1 text-muted-foreground">
              <ArrowLeft className="w-3.5 h-3.5" />
              Trocar número
            </Button>
          </div>
        )}

        {error && <p className="text-xs text-destructive text-center -mt-2">{error}</p>}

        <p className="text-xs text-muted-foreground text-center">
          Seus roteiros ficam salvos na nuvem e acessíveis de qualquer dispositivo.
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4" />
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853" />
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05" />
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335" />
    </svg>
  );
}
