import { Heart, Clock, Bell, ChevronRight, LogOut, LogIn, MessageCircle, Building2, FileText, Phone, Send, Copy, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import BrandLogo from "@/components/BrandLogo";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useUserRole } from "@/hooks/useUserRole";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthModal from "@/components/AuthModal";
import { Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BALAHUB_INSTAGRAM_URL } from "@/lib/instagram";

const CONTACT_PHONE = "+7 777 685 6591";
const CONTACT_PHONE_RAW = "77776856591";

const ProfilePage = () => {
  const { user, signOut } = useAuth();
  const { t } = useLanguage();
  const { role } = useUserRole();
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);
  const [showContact, setShowContact] = useState(false);

  const phone = user?.user_metadata?.phone || user?.email?.replace("@phone.balahub.kz", "") || "";

  const isOwner = role === "club_owner";

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_PHONE);
      toast({ title: t("profile.phone_copied"), description: CONTACT_PHONE });
    } catch {
      toast({ title: CONTACT_PHONE });
    }
  };

  const menuItems = [
    ...(!isOwner ? [{ icon: Heart, label: t("profile.my_clubs"), color: "bg-destructive/10", iconColor: "text-destructive", onClick: () => navigate("/favorites") }] : []),
    { icon: Clock, label: t("profile.history"), color: "bg-secondary/10", iconColor: "text-secondary", onClick: () => navigate("/history") },
    { icon: Bell, label: t("profile.notifications"), color: "bg-primary/10", iconColor: "text-primary", onClick: () => navigate("/notifications") },
  ];

  const settingsItems = [
    { icon: MessageCircle, label: t("profile.contact_us"), color: "bg-primary/10", iconColor: "text-primary", onClick: () => setShowContact(true) },
    { icon: FileText, label: t("profile.legal"), color: "bg-muted", iconColor: "text-foreground", onClick: () => navigate("/legal") },
  ];

  return (
    <div className="pb-12 max-w-2xl mx-auto">
      <AuthModal open={showAuth} onClose={() => setShowAuth(false)} />

      <div className="relative pt-8 pb-10 flex flex-col items-center bg-muted/70">
        <div className="border-4 border-primary-foreground/30 rounded-full" style={{ boxShadow: "var(--shadow-cartoon-lg)" }}>
          <BrandLogo size="lg" />
        </div>
        {user ? (
          <>
            <h1 className="text-xl font-bold text-foreground mt-3">
              {user.user_metadata?.display_name || `User ${phone.slice(-4)}`}
            </h1>
            <p className="text-muted-foreground text-xs font-medium mt-0.5">{t("profile.free_access")}</p>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold text-foreground mt-3">{t("profile.guest")}</h1>
            <p className="text-muted-foreground text-xs font-medium mt-0.5">{t("profile.guest_desc")}</p>
          </>
        )}
      </div>

      <div className="px-4 -mt-5 relative z-10">
        {!user && (
          <button onClick={() => setShowAuth(true)}
            className="w-full flex items-center gap-3 bg-primary rounded-lg p-3.5 mb-3 text-left border border-primary">
            <div className="w-10 h-10 rounded-xl bg-primary-foreground/20 flex items-center justify-center shrink-0">
              <LogIn size={18} className="text-primary-foreground" />
            </div>
            <div className="flex-1">
              <p className="font-black text-sm text-primary-foreground">{t("profile.login")}</p>
              <p className="text-[10px] text-primary-foreground/60 font-bold">{t("profile.login_desc")}</p>
            </div>
            <ChevronRight size={16} className="text-primary-foreground shrink-0" />
          </button>
        )}

        {user && role === "admin" && (
          <button onClick={() => navigate("/admin")}
            className="w-full flex items-center gap-3 bg-primary rounded-2xl p-3.5 mb-3 text-left cartoon-card border-primary">
            <div className="w-10 h-10 rounded-xl bg-primary-foreground/20 flex items-center justify-center shrink-0">
              <Building2 size={18} className="text-primary-foreground" />
            </div>
            <div className="flex-1">
              <p className="font-black text-sm text-primary-foreground">Админка</p>
              <p className="text-[10px] text-primary-foreground/70 font-bold">Центры, пользователи, публикации</p>
            </div>
            <ChevronRight size={16} className="text-primary-foreground shrink-0" />
          </button>
        )}

        {user && role === "club_owner" && (
          <button onClick={() => navigate("/dashboard")}
            className="w-full flex items-center gap-3 bg-secondary rounded-2xl p-3.5 mb-3 text-left cartoon-card border-secondary">
            <div className="w-10 h-10 rounded-xl bg-secondary-foreground/20 flex items-center justify-center shrink-0">
              <Building2 size={18} className="text-secondary-foreground" />
            </div>
            <div className="flex-1">
              <p className="font-black text-sm text-secondary-foreground">{t("dashboard.my_club")}</p>
              <p className="text-[10px] text-secondary-foreground/60 font-bold">{t("dashboard.edit_profile")}</p>
            </div>
            <ChevronRight size={16} className="text-secondary-foreground shrink-0" />
          </button>
        )}

        <div className="cartoon-card p-1 mb-4">
          <Button asChild variant="ghost" className="w-full justify-start gap-3 h-auto p-3"><a href={BALAHUB_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"><span className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center"><Instagram size={18} className="text-primary" /></span><span className="flex-1 text-left">Instagram</span><ChevronRight size={16} className="text-muted-foreground" /></a></Button>
          {menuItems.map((item) => (
            <button key={item.label} onClick={item.onClick}
              className="flex items-center gap-3 p-3 text-left w-full hover:bg-muted/50 rounded-xl transition-colors">
              <div className={`w-9 h-9 rounded-xl ${item.color} flex items-center justify-center shrink-0`}>
                <item.icon size={18} className={item.iconColor} />
              </div>
              <span className="flex-1 font-bold text-sm">{item.label}</span>
              <ChevronRight size={16} className="text-muted-foreground shrink-0" />
            </button>
          ))}
        </div>

        <h3 className="text-sm font-black mb-2 px-1">{t("profile.settings")}</h3>
        <div className="cartoon-card p-1">
          {settingsItems.map((item) => (
            <button key={item.label} onClick={item.onClick}
              className="flex items-center gap-3 p-3 text-left w-full hover:bg-muted/50 rounded-xl transition-colors">
              <div className={`w-9 h-9 rounded-xl ${item.color} flex items-center justify-center shrink-0`}>
                <item.icon size={18} className={item.iconColor} />
              </div>
              <span className="flex-1 font-bold text-sm">{item.label}</span>
              <ChevronRight size={16} className="text-muted-foreground shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {user && (
        <div className="px-4 mt-5">
          <button onClick={async () => { await signOut(); toast({ title: t("common.logged_out"), description: t("common.bye") }); }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-destructive/30 text-destructive font-bold text-sm active:scale-[0.97] transition-transform bg-destructive/5">
            <LogOut size={14} />{t("profile.logout")}
          </button>
        </div>
      )}

      {showContact && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4" onClick={() => setShowContact(false)}>
          <div className="bg-card rounded-3xl w-full max-w-sm cartoon-card p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-lg">{t("profile.contact_us")}</h3>
              <button onClick={() => setShowContact(false)} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <X size={16} />
              </button>
            </div>
            <p className="text-sm text-muted-foreground font-medium mb-4">{t("profile.contact_hint")}</p>
            <div className="space-y-2">
              <a href={`tel:+${CONTACT_PHONE_RAW}`}
                className="flex items-center gap-3 p-3 rounded-2xl bg-primary/10 hover:bg-primary/20 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
                  <Phone size={18} className="text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <p className="font-black text-sm">{t("club.call")}</p>
                  <p className="text-xs text-muted-foreground font-bold">{CONTACT_PHONE}</p>
                </div>
              </a>
              <a href={`https://wa.me/${CONTACT_PHONE_RAW}`} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#25D366]/10 hover:bg-[#25D366]/20 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-[#25D366] flex items-center justify-center shrink-0">
                  <MessageCircle size={18} className="text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-black text-sm">WhatsApp</p>
                  <p className="text-xs text-muted-foreground font-bold">{t("profile.write_chat")}</p>
                </div>
              </a>
              <a href={`https://t.me/+${CONTACT_PHONE_RAW}`} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#229ED9]/10 hover:bg-[#229ED9]/20 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-[#229ED9] flex items-center justify-center shrink-0">
                  <Send size={18} className="text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-black text-sm">Telegram</p>
                  <p className="text-xs text-muted-foreground font-bold">{t("profile.open_telegram")}</p>
                </div>
              </a>
              <button onClick={copyPhone}
                className="w-full flex items-center gap-3 p-3 rounded-2xl bg-muted hover:bg-muted/70 transition-colors text-left">
                <div className="w-10 h-10 rounded-xl bg-foreground/10 flex items-center justify-center shrink-0">
                  <Copy size={18} className="text-foreground" />
                </div>
                <div className="flex-1">
                  <p className="font-black text-sm">{t("profile.copy_phone")}</p>
                  <p className="text-xs text-muted-foreground font-bold">{CONTACT_PHONE}</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
