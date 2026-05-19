import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

function Navbar() {
  const { pathname } = useLocation();
  const onDemo = pathname === "/demo";
  const { theme, toggleTheme } = useTheme();
  const nextThemeLabel = theme === "dark" ? "light" : "dark";

  return (
    <header className="nav" role="banner">
      <div className="nav__inner">
        <Link to="/" className="nav__brand">
          <span className="nav__brand-icon" aria-hidden="true">
            ◉
          </span>
          <span>Unmasking DeepFakes</span>
        </Link>
        <nav className="nav__links" aria-label="Main">
          <Link
            to="/"
            className="nav__link"
            aria-current={pathname === "/" ? "page" : undefined}
          >
            Home
          </Link>
          <Link
            to="/demo"
            className={`nav__link ${onDemo ? "nav__link--cta" : ""}`}
            aria-current={onDemo ? "page" : undefined}
          >
            Demo
          </Link>
          <button
            type="button"
            className="nav__theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${nextThemeLabel} theme`}
            title={`Switch to ${nextThemeLabel} theme`}
          >
            <span aria-hidden="true">{theme === "dark" ? "☀️" : "🌙"}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
