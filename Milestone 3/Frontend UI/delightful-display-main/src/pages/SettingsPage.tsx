import AppShell from "@/components/AppShell";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { LogOut, User, Bell, Shield } from "lucide-react";

const SettingsPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your account and preferences</p>
        </div>

        <div className="grid gap-4 max-w-2xl">
          {[
            { icon: User, title: "Profile", desc: "Manage your account information" },
            { icon: Bell, title: "Notifications", desc: "Configure alert preferences" },
            { icon: Shield, title: "Security", desc: "Password and access settings" },
          ].map((item) => (
            <div key={item.title} className="bg-card rounded-xl border border-border p-5 flex items-center gap-4">
              <div className="p-2.5 rounded-lg bg-primary/10">
                <item.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-card-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            </div>
          ))}

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-5 py-4 bg-destructive/10 rounded-xl border border-destructive/20 text-destructive hover:bg-destructive/20 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <div className="text-left">
              <p className="text-sm font-semibold">Log Out</p>
              <p className="text-xs opacity-80">Sign out of your account</p>
            </div>
          </button>
        </div>
      </div>
    </AppShell>
  );
};

export default SettingsPage;
