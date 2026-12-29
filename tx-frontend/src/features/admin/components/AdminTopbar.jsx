import React from "react";
import { Menu } from "lucide-react";
import { Badge } from "../common/Badge";

export function AdminTopbar({ mobileNav, setMobileNav }) {
  return (
    <header className="topbar">
      <div className="brand-mark">
        <img src="/logo.png" alt="TX Logo" className="brand-logo-img" />
      </div>
      <div className="brand-name">
        TX-Pathwing <span>PLATFORM CONSOLE</span>
      </div>

      <div className="topbar-right">
        <Badge tone="blue"> ADMIN</Badge>

        <button
          className="menu-toggle"
          onClick={() => setMobileNav(!mobileNav)}
          aria-label="Toggle navigation"
        >
          <Menu />
        </button>
      </div>
    </header>
  );
}
