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

type Step = "initial" | "phone-input" | "code-input";

export function LoginPage() {
  const { signInWithGoogle } = useAuth();
  const [step, setStep] = useState<Step>("initial");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [smsCode, setSmsCode] = useState("");
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult | null>(null);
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
    if (smsCode.length !== 6) {
      setError("O código tem 6 dígitos.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await confirmationResult.confirm(smsCode);
      // onAuthStateChanged in AuthProvider updates the user automatically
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
    <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
      {/* Invisible reCAPTCHA container — must always be in the DOM */}
      <div ref={recaptchaContainerRef} />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-10 py-12 flex flex-col items-center gap-6 w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 w-full">
          <div className="w-12 h-12 rounded-xl bg-teal-700 flex items-center justify-center">
            <MapPin className="w-6 h-6 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-semibold text-gray-900">Wanderplan</h1>
            <p className="text-sm text-gray-400 mt-1">
              Crie roteiros de viagem dia a dia
            </p>
          </div>
        </div>

        <div className="w-full h-px bg-gray-100" />

        {/* ── Step: initial ── */}
        {step === "initial" && (
          <div className="w-full flex flex-col gap-3">
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Entrar com Google
            </button>

            <button
              onClick={() => { setStep("phone-input"); setError(null); }}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 disabled:opacity-50"
            >
              <Phone className="w-4 h-4 text-gray-500" />
              Entrar com celular
            </button>
          </div>
        )}

        {/* ── Step: phone-input ── */}
        {step === "phone-input" && (
          <div className="w-full flex flex-col gap-3">
            <p className="text-sm text-gray-600 text-center">
              Você vai receber um código SMS para confirmar o seu número.
            </p>
            <input
              type="tel"
              placeholder="+55 11 91234-5678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendSMS()}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
              autoFocus
            />
            <button
              onClick={handleSendSMS}
              disabled={loading || !phoneNumber.trim()}
              className="w-full py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Enviar SMS
            </button>
            <button
              onClick={goBack}
              className="flex items-center justify-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Voltar
            </button>
          </div>
        )}

        {/* ── Step: code-input ── */}
        {step === "code-input" && (
          <div className="w-full flex flex-col gap-3">
            <p className="text-sm text-gray-600 text-center">
              Código enviado para{" "}
              <span className="font-medium text-gray-900">
                {phoneNumber.trim()}
              </span>
              . Digite os 6 dígitos.
            </p>
            <input
              type="text"
              inputMode="numeric"
              placeholder="123456"
              maxLength={6}
              value={smsCode}
              onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && handleVerifyCode()}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder-gray-400 text-center tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
              autoFocus
            />
            <button
              onClick={handleVerifyCode}
              disabled={loading || smsCode.length !== 6}
              className="w-full py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Verificar
            </button>
            <button
              onClick={goBack}
              className="flex items-center justify-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Trocar número
            </button>
          </div>
        )}

        {/* Error message */}
        {error && (
          <p className="text-xs text-red-500 text-center -mt-2">{error}</p>
        )}

        <p className="text-[11px] text-gray-400 text-center">
          Seus roteiros ficam salvos na nuvem e acessíveis de qualquer dispositivo.
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
        fill="#34A853"
      />
      <path
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
        fill="#EA4335"
      />
    </svg>
  );
}
