import Link from "next/link";

import Icon from "@/components/ui/Icon";
import { navigationItems } from "@/lib/navigation";
import { cn, getInitials } from "@/lib/utils";

export default function Sidebar({ pathname }) {
  return (
    <div className="sidebar">
      <div className="brand-lockup">
        <div className="brand-mark">B</div>
        <div className="stack-xs">
          <p className="brand-title">Blarex Admin</p>
          <p className="brand-copy">Operations portal</p>
        </div>
      </div>

      <div className="sidebar__section">
        <p className="sidebar__eyebrow">Workspace</p>
        <nav className="nav-list">
          {navigationItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn("nav-link", isActive && "nav-link--active")}
              >
                <Icon name={item.icon} className="nav-link__icon" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="sidebar__footer">
        <div className="profile-card">
          <div className="profile-card__avatar">{getInitials("Admin Control")}</div>
          <div className="stack-xs">
            <p className="profile-card__title">Admin Control</p>
            <p className="profile-card__copy">PreProd route map loaded</p>
          </div>
        </div>
      </div>
    </div>
  );
}
