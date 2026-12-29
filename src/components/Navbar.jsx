import { useState } from "react";
import {
  ChefHat,
  Search,
  BookOpen,
  Refrigerator,
  CalendarDays,
  BarChart3,
  Bell,
  Plus,
  LogOut,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const NAV_ITEMS = [
  { id: "discover", label: "Kitchen Finder", icon: Search },
  { id: "browse", label: "All Recipes", icon: BookOpen },
  { id: "pantry", label: "My Pantry", icon: Refrigerator },
  { id: "planner", label: "Meal Planner", icon: CalendarDays },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

export default function Navbar({
  activeTab,
  onTabChange,
  onOpenAuth,
  onOpenCreate,
  onOpenProfile,
  notifications = [],
  unreadCount = 0,
  onMarkAllRead,
}) {
  const { user, logout } = useAuth();
  const [showNotifs, setShowNotifs] = useState(false);

  return (
    <header className="topbar-shell">
      <div className="topbar-inner">
        <button className="brand-btn" onClick={() => onTabChange("discover")} type="button">
          <span className="brand-mark">
            <ChefHat size={20} />
          </span>
          <span className="brand-text">FoodChef</span>
        </button>

        <nav className="nav-tabs" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-tab ${active ? "is-active" : ""}`}
                onClick={() => onTabChange(item.id)}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn-pill btn-accent"
            onClick={() => (user ? onOpenCreate() : onOpenAuth())}
          >
            <Plus size={16} />
            <span>New Recipe</span>
          </button>

          {user ? (
            <>
              <div className="notif-wrapper">
                <button
                  type="button"
                  className="icon-circle-btn"
                  aria-label="Notifications"
                  onClick={() => setShowNotifs((v) => !v)}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
                </button>
                {showNotifs && (
                  <div className="notif-popover">
                    <div className="notif-header">
                      <strong>Notifications</strong>
                      {unreadCount > 0 && (
                        <button type="button" className="text-link" onClick={onMarkAllRead}>
                          Mark all read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p className="notif-empty">No notifications yet.</p>
                    ) : (
                      <ul className="notif-list">
                        {notifications.slice(0, 6).map((n) => (
                          <li key={n.id} className={n.isRead ? "is-read" : "is-unread"}>
                            <strong>{n.title}</strong>
                            <p>{n.message}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                className="user-pill"
                onClick={onOpenProfile}
                title="View Profile & Favorites"
              >
                <span className="user-avatar" style={{ background: user.avatarColor }}>
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="user-name">{user.name.split(" ")[0]}</span>
              </button>

              <button
                type="button"
                className="icon-circle-btn"
                aria-label="Sign out"
                title="Sign out"
                onClick={logout}
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <button type="button" className="btn-pill btn-outline" onClick={onOpenAuth}>
              <User size={16} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
