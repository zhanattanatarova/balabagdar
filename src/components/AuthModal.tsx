import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { X, Phone, Lock, ArrowRight, Loader2, MessageCircle, RefreshCw } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/hooks/useLanguage";
import { useUserRole } from "@/hooks/useUserRole";
import { useAuth } from "@/hooks/useAuth";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  redirectTo?: string;
  defaultRegisterRole?: "parent" | "club_owner";
}


type PhoneFlow = "login" | "register" | "reset";
type PhoneStep = "phone" | "code";

const emailFromDigits = (digits: string) => `${digits}@phone.balahub.kz`;

const AuthModal = ({ open, onClose, redirectTo, defaultRegisterRole = "parent" }: AuthModalProps) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { role, loading: roleLoading } = useUserRole();
  const navigate = useNavigate();

  
  const [flow, setFlow] = useState<PhoneFlow>("login");
  const [step, setStep] = useState<PhoneStep>("phone");
  const [phone, setPhone] = useState("+7 ");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [code, setCode] = useState("");
  const [registerRole, setRegisterRole] = useState<"parent" | "club_owner">(defaultRegisterRole);


  const [loading, setLoading] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const [botUrl, setBotUrl] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const retryTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => { if (retryTimerRef.current) clearInterval(retryTimerRef.current); };
  }, []);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((value) => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  // Auto-close on successful auth and route club owners to their dashboard.
  useEffect(() => {
    if (open && user && !roleLoading) {
      onClose();
      if (redirectTo) navigate(redirectTo);
      else if (role === "admin") navigate("/admin");
      else if (role === "club_owner") navigate("/dashboard");
    }
  }, [user, role, roleLoading, open, redirectTo]);

  if (!open) return null;


  const digits = () => phone.replace(/\D/g, "");

  const resetState = () => {
    setStep("phone"); setCode(""); setBotUrl(null); setRetrying(false);
    setPassword(""); setNewPassword(""); setAttemptsLeft(null); setResendIn(0);
    if (retryTimerRef.current) clearInterval(retryTimerRef.current);
  };

  const handleLogin = async () => {
    if (digits().length < 11) {
      toast({ title: t("common.error"), description: t("auth.enter_phone"), variant: "destructive" });
      return;
    }
    if (!password) {
      toast({ title: t("common.error"), description: t("auth.enter_password"), variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: emailFromDigits(digits()),
        password,
      });
      if (error) {
        toast({
          title: t("auth.login_error"),
          description: t("auth.invalid_credentials"),
          variant: "destructive",
        });
        return;
      }
      toast({ title: t("auth.login_success") });
      resetState();
    } catch (err: any) {
      toast({ title: t("common.error"), description: err.message, variant: "destructive" });
    } finally { setLoading(false); }
  };

  const sendCode = async (): Promise<"sent" | "not_linked" | "error"> => {
    const { data, error } = await supabase.functions.invoke("send-code", { body: { phone: digits(), mode: flow } });
    if (error) throw error;
    if (typeof data?.resend_in === "number") setResendIn(data.resend_in);
    if (data?.error === "rate_limited") throw new Error(t("auth.resend_in").replace("{seconds}", String(data.resend_in)));
    if (typeof data?.remaining_attempts === "number") { setAttemptsLeft(data.remaining_attempts); setCode(""); }
    if (data?.error === "telegram_not_linked") { setBotUrl(data?.bot_url || "https://t.me"); return "not_linked"; }
    if (data?.error) throw new Error(data.error);
    return "sent";
  };

  const handleSendCode = async () => {
    if (digits().length < 11) {
      toast({ title: t("common.error"), description: t("auth.enter_phone"), variant: "destructive" });
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      toast({ title: t("common.error"), description: t("auth.password_short"), variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const result = await sendCode();
      setStep("code");
      if (result === "sent") {
        toast({ title: t("auth.code_sent"), description: t("auth.check_telegram") });
      } else {
        toast({ title: t("auth.open_bot"), description: "" });
        startAutoRetry();
      }
    } catch (err: any) {
      toast({ title: t("common.error"), description: err.message, variant: "destructive" });
    } finally { setLoading(false); }
  };

  const startAutoRetry = () => {
    if (retryTimerRef.current) clearInterval(retryTimerRef.current);
    setRetrying(true);
    retryTimerRef.current = setInterval(async () => {
      try {
        const result = await sendCode();
        if (result === "sent") {
          if (retryTimerRef.current) clearInterval(retryTimerRef.current);
          setRetrying(false); setBotUrl(null);
          toast({ title: t("auth.code_sent"), description: t("auth.check_telegram") });
        }
      } catch {}
    }, 5000);
  };

  const handleManualRetry = async () => {
    setLoading(true);
    try {
      const result = await sendCode();
      if (result === "sent") {
        if (retryTimerRef.current) clearInterval(retryTimerRef.current);
        setRetrying(false); setBotUrl(null);
        toast({ title: t("auth.code_sent"), description: t("auth.check_telegram") });
      }
    } catch (err: any) {
      toast({ title: t("common.error"), description: err.message, variant: "destructive" });
    } finally { setLoading(false); }
  };

  const handleVerify = async () => {
    if (!/^\d{6}$/.test(code)) {
      toast({ title: t("common.error"), description: t("auth.enter_code"), variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("verify-code", {
        body: { phone: digits(), code, password: newPassword, mode: flow, role: registerRole },
      });
      if (error) throw error;
      if (data?.error === "already_registered") {
        toast({
          title: t("auth.already_registered"),
          description: t("auth.already_registered_desc"),
          variant: "destructive",
        });
        setFlow("login"); resetState();
        return;
      }
      if (data?.error === "not_registered") {
        toast({
          title: t("auth.not_registered"),
          description: t("auth.not_registered_desc"),
          variant: "destructive",
        });
        setFlow("register"); resetState();
        return;
      }
      if (typeof data?.remaining_attempts === "number") {
        setAttemptsLeft(data.remaining_attempts); setCode("");
        throw new Error(t("auth.invalid_code"));
      }
      if (data?.error) throw new Error(data.error);
      if (data?.session) {
        await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });
      }
      toast({ title: flow === "register" ? t("auth.register_success") : t("auth.password_updated") });
      resetState();
    } catch (err: any) {
      toast({ title: t("common.error"), description: err.message, variant: "destructive" });
    } finally { setLoading(false); }
  };

  const switchFlow = (next: PhoneFlow) => {
    setFlow(next);
    resetState();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-foreground/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl sm:rounded-3xl shadow-2xl animate-slide-up">
        <div className="flex justify-center pt-3 pb-1 sm:hidden"><div className="w-10 h-1 rounded-full bg-border" /></div>
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
          <X size={16} className="text-muted-foreground" />
        </button>
        <div className="px-6 pt-6 pb-8">
          <div className="flex justify-center mb-4"><BrandLogo size="md" /></div>

            <>
              <div className="flex gap-1 p-1 bg-muted/60 rounded-full mb-4 text-xs">
                <button onClick={() => switchFlow("login")}
                  className={`flex-1 py-2 rounded-full font-bold transition ${flow === "login" ? "bg-card shadow" : "text-muted-foreground"}`}>
                  {t("auth.login")}
                </button>
                <button onClick={() => switchFlow("register")}
                  className={`flex-1 py-2 rounded-full font-bold transition ${flow === "register" ? "bg-card shadow" : "text-muted-foreground"}`}>
                  {t("auth.register")}
                </button>
              </div>

              {flow === "login" && (
                <>
                  <h2 className="text-xl font-black text-center">{t("auth.login")}</h2>
                  <p className="text-sm text-muted-foreground text-center mt-1">{t("auth.login_subtitle")}</p>
                  <div className="mt-6 space-y-3">
                    <div className="relative">
                      <Phone size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("auth.phone_placeholder")}
                        className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-muted text-foreground text-base font-bold placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div className="relative">
                      <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("auth.password")}
                        className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-muted text-foreground text-base font-bold focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <button onClick={handleLogin} disabled={loading}
                      className="w-full bg-primary text-primary-foreground font-bold text-base py-3.5 rounded-xl flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50">
                      {loading ? <Loader2 size={18} className="animate-spin" /> : <>{t("auth.login")} <ArrowRight size={18} /></>}
                    </button>
                    <button onClick={() => switchFlow("reset")} className="w-full text-xs font-bold text-primary py-2">
                      {t("auth.forgot_password")}
                    </button>
                  </div>
                </>
              )}

              {(flow === "register" || flow === "reset") && step === "phone" && (
                <>
                  <h2 className="text-xl font-black text-center">
                    {flow === "register" ? t("auth.register") : t("auth.reset_password")}
                  </h2>
                  <p className="text-sm text-muted-foreground text-center mt-1">
                    {t("auth.telegram_code_hint")}
                  </p>
                  <div className="mt-6 space-y-3">
                    {flow === "register" && (
                      <div>
                        <p className="text-xs font-bold text-muted-foreground mb-2 px-1">{t("role.title")}</p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setRegisterRole("parent")}
                            className={`flex-1 py-3 rounded-xl text-sm font-bold border transition ${
                              registerRole === "parent"
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-muted text-foreground border-transparent"
                            }`}
                          >
                            👨‍👩‍👧 {t("role.parent")}
                          </button>
                          <button
                            type="button"
                            onClick={() => setRegisterRole("club_owner")}
                            className={`flex-1 py-3 rounded-xl text-sm font-bold border transition ${
                              registerRole === "club_owner"
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-muted text-foreground border-transparent"
                            }`}
                          >
                            🏫 {t("role.club")}
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="relative">
                      <Phone size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("auth.phone_placeholder")}
                        className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-muted text-foreground text-base font-bold placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div className="relative">
                      <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                        placeholder={flow === "register" ? t("auth.create_password") : t("auth.new_password")}
                        className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-muted text-foreground text-base font-bold focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-sky">
                      <MessageCircle size={16} className="text-primary shrink-0" />
                      <p className="text-xs text-foreground/70">{t("auth.code_via_telegram")}</p>
                    </div>
                    <button onClick={handleSendCode} disabled={loading}
                      className="w-full bg-primary text-primary-foreground font-bold text-base py-3.5 rounded-xl flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50">
                      {loading ? <Loader2 size={18} className="animate-spin" /> : <>{t("auth.get_code")} <ArrowRight size={18} /></>}
                    </button>
                    {flow === "reset" && (
                      <button onClick={() => switchFlow("login")} className="w-full text-xs font-bold text-muted-foreground py-2">
                        {t("auth.back_to_login")}
                      </button>
                    )}
                  </div>
                </>
              )}

              {(flow === "register" || flow === "reset") && step === "code" && (
                <>
                  <h2 className="text-xl font-black text-center">{t("auth.enter_code")}</h2>
                  <p className="text-sm text-muted-foreground text-center mt-1">{phone}</p>
                  {botUrl && (
                    <div className="mt-4 p-3 rounded-xl bg-accent/50 space-y-2">
                      <p className="text-xs font-bold">📱 {t("auth.open_bot")}</p>
                      <a href={botUrl} target="_blank" rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-secondary text-secondary-foreground font-bold text-sm">
                        <MessageCircle size={16} /> {t("auth.open_bot")}
                      </a>
                      <button onClick={handleManualRetry} disabled={loading}
                        className="flex items-center justify-center gap-2 w-full py-2 text-xs font-bold text-primary">
                        {retrying && <RefreshCw size={12} className="animate-spin" />}
                        {retrying ? t("auth.waiting") : t("auth.retry")}
                      </button>
                    </div>
                  )}
                  <div className="mt-4">
                    <div className="flex gap-2.5 justify-center">
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <input key={i} type="text" maxLength={1} value={code[i]?.trim() || ""} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} aria-label={`${t("auth.enter_code")} ${i + 1}`}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "");
                            const newCode = code.padEnd(6, " ").split(""); newCode[i] = val.slice(-1) || " "; setCode(newCode.join("").replace(/\s+$/g, ""));
                            if (val && i < 5) (e.target.nextElementSibling as HTMLInputElement)?.focus();
                          }}
                          className="w-11 h-12 sm:w-14 sm:h-14 text-center text-xl sm:text-2xl font-black rounded-xl bg-muted focus:outline-none focus:ring-2 focus:ring-primary" />
                      ))}
                    </div>
                    {attemptsLeft !== null && <p className="mt-3 text-center text-xs font-bold text-muted-foreground">{t("auth.attempts_left").replace("{count}", String(attemptsLeft))}</p>}
                    <button onClick={handleVerify} disabled={loading || !!botUrl || attemptsLeft === 0}
                      className="w-full mt-5 bg-primary text-primary-foreground font-bold text-base py-3.5 rounded-xl hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center">
                      {loading ? <Loader2 size={18} className="animate-spin" /> : t("auth.confirm")}
                    </button>
                    <button onClick={handleManualRetry} disabled={loading || resendIn > 0} className="w-full mt-2 text-primary font-bold text-sm py-2 disabled:text-muted-foreground">
                      {resendIn > 0 ? t("auth.resend_in").replace("{seconds}", String(resendIn)) : t("auth.resend")}
                    </button>
                    <button onClick={resetState} className="w-full mt-2 text-muted-foreground font-bold text-sm py-2">
                      {t("auth.change_number")}
                    </button>
                  </div>
                </>
              )}
            </>

        </div>
      </div>
    </div>
  );
};

export default AuthModal;
