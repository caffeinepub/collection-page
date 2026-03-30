import { Menu, Settings, X } from "lucide-react";
import { useState } from "react";
import { useIsAdmin } from "../hooks/useQueries";

interface SiteNavProps {
  onOpenAdmin: () => void;
}

export default function SiteNav({ onOpenAdmin }: SiteNavProps) {
  const { data: isAdmin } = useIsAdmin();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <a
          href="/"
          className="font-display text-xl font-semibold text-primary tracking-tight"
          style={{ fontFamily: "Georgia, serif" }}
        >
          Nehitha Supporting Services
        </a>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-4">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              data-ocid="nav.admin_button"
              className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <Settings size={14} />
              Admin
            </button>
          )}
        </div>

        {/* Mobile toggle - only show if admin */}
        {isAdmin && (
          <button
            type="button"
            className="md:hidden p-2 text-muted-foreground"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        )}
      </nav>

      {/* Mobile menu */}
      {mobileOpen && isAdmin && (
        <div className="md:hidden bg-background px-6 py-4 flex flex-col gap-4">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAdmin();
            }}
            className="text-left text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1.5"
          >
            <Settings size={14} />
            Admin
          </button>
        </div>
      )}
    </header>
  );
}
