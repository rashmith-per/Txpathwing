import React from "react";
import { Menu } from "lucide-react";
import { Badge } from "../common/Badge";
import { useBrand } from "../../../shared/brand.js";

export function AdminTopbar({ mobileNav, setMobileNav }) {
  const brand = useBrand("TX-Pathwing");

  return (
    <header className="topbar">
      <div className="brand-mark">
        <img src={brand.logo} alt={`${brand.name} logo`} className="brand-logo-img" />
      </div>
      <div className="brand-name">
        {brand.name} <span>ADMIN CONSOLE</span>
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
