import Badge from "@/components/ui/Badge";
import Icon from "@/components/ui/Icon";

const formattedDate = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric"
}).format(new Date());

export default function HeaderBar({ meta, theme, onToggleTheme }) {
  const isDark = theme === "dark";

  return (
    <header className="topbar">
      <div className="topbar__content">
        <p className="section-kicker">{meta.eyebrow}</p>
        <h1 className="topbar__title">{meta.title}</h1>
        <p className="topbar__copy">{meta.description}</p>
      </div>

      <div className="topbar__actions">
        <label className="search-field">
          <Icon name="search" className="search-field__icon" />
          <input
            className="search-field__input"
            type="search"
            placeholder="Search projects, workers, requests"
          />
        </label>

        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          title={isDark ? "Switch to light theme" : "Switch to dark theme"}
        >
          <span className="theme-toggle__icon">{isDark ? "☀️" : "🌙"}</span>
          {isDark ? "Light" : "Dark"}
        </button>

        <Badge variant="neutral">PreProd mapped</Badge>
        <button type="button" className="icon-button" aria-label="Notifications">
          <Icon name="bell" />
        </button>
        <span className="topbar__date">{formattedDate}</span>
      </div>
    </header>
  );
}
