import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import AdminPanel from "./components/AdminPanel";
import CollectionGridView from "./components/CollectionGridView";
import LoginPage from "./components/LoginPage";
import SiteNav from "./components/SiteNav";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useIsAdmin } from "./hooks/useQueries";

type View = "home" | "collection";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(
    () => !!localStorage.getItem("nss_session"),
  );
  const [adminOpen, setAdminOpen] = useState(false);
  const [view, setView] = useState<View>("home");
  const { identity } = useInternetIdentity();
  const { data: isAdmin } = useIsAdmin();

  const handleLogin = () => {
    localStorage.setItem("nss_session", "1");
    setLoggedIn(true);
  };

  const handleSignOut = () => {
    localStorage.removeItem("nss_session");
    setLoggedIn(false);
    setView("home");
  };

  if (!loggedIn) {
    return (
      <>
        <Toaster position="top-right" />
        <LoginPage onLogin={handleLogin} />
      </>
    );
  }

  const handleOpenAdmin = () => {
    if (isAdmin) setAdminOpen(true);
  };

  if (view === "collection") {
    return (
      <div className="min-h-screen flex flex-col">
        <Toaster position="top-right" />
        <SiteNav onOpenAdmin={handleOpenAdmin} />
        <main className="flex-1">
          <CollectionGridView onBack={() => setView("home")} />
        </main>
        {!!identity && !!isAdmin && (
          <AdminPanel open={adminOpen} onClose={() => setAdminOpen(false)} />
        )}
        <SignOutButton onSignOut={handleSignOut} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Toaster position="top-right" />
      <SiteNav onOpenAdmin={handleOpenAdmin} />

      <main className="flex-1">
        {/* Hero section */}
        <section className="flex flex-col items-center justify-center gap-6 py-20 px-6">
          {/* Logo */}
          <img
            src="/assets/generated/nehitha-logo-transparent.dim_300x300.png"
            alt="Nehitha Supporting Services"
            className="w-32 h-32 object-contain mb-2"
          />

          {/* Heading */}
          <h1
            className="text-4xl md:text-5xl font-bold text-center text-primary"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Nehitha Supporting Services
          </h1>

          {/* Subtitle */}
          <p className="text-muted-foreground text-lg text-center">
            Welcome — please select your access type
          </p>

          {/* Navigation buttons */}
          <div className="flex flex-col items-center gap-4 w-full max-w-xs mt-2">
            <a
              href="https://nehitha-supporting-services-po8.caffeine.xyz/"
              target="_blank"
              rel="noopener noreferrer"
              data-ocid="hero.customers_button"
              className="w-full text-center rounded-2xl border-2 border-border bg-card text-card-foreground shadow-sm py-10 text-2xl font-semibold hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              Customers
            </a>
            <button
              type="button"
              onClick={() => setView("collection")}
              data-ocid="hero.collection_button"
              className="w-full text-center rounded-2xl border-2 border-border bg-card text-card-foreground shadow-sm py-10 text-2xl font-semibold hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              Collections
            </button>
          </div>
        </section>
      </main>

      {!!identity && !!isAdmin && (
        <AdminPanel open={adminOpen} onClose={() => setAdminOpen(false)} />
      )}

      <SignOutButton onSignOut={handleSignOut} />
    </div>
  );
}

function SignOutButton({ onSignOut }: { onSignOut: () => void }) {
  return (
    <button
      type="button"
      onClick={onSignOut}
      data-ocid="nav.secondary_button"
      className="fixed bottom-4 right-4 z-50 text-xs text-muted-foreground bg-card border border-border rounded-full px-3 py-1.5 shadow hover:text-foreground hover:bg-accent transition-colors"
    >
      Sign Out
    </button>
  );
}
