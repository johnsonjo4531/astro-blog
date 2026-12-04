import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMoon,
  faSun,
} from "@fortawesome/free-solid-svg-icons";
import { faGithub, faLinkedin } from "@fortawesome/free-brands-svg-icons";
import HexagonLogo from "./HexagonLogo.tsx";

type EffectiveTheme = "light" | "dark";

const LINKS = [
  { href: "/", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/experiments", label: "Portfolio" },
];

interface Props {
  pathname: string;
}

function getEffectiveTheme(): EffectiveTheme {
  if (typeof window === "undefined") return "light";
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function activeHrefFor(pathname: string): string {
  if (pathname === "/") return "/";
  if (pathname.startsWith("/blog")) return "/blog";
  if (pathname.startsWith("/experiments")) return "/experiments";
  return "";
}

export default function SiteNav({ pathname }: Props) {
  const [theme, setTheme] = useState<EffectiveTheme | null>(null);
  const [active, setActive] = useState(() =>
    activeHrefFor(pathname)
  );
  const searchTriggerHost = useRef<HTMLSpanElement | null>(null);

  // The Pagefind search trigger is a custom element whose JS renders a
  // <button> child on upgrade. Mounting it after hydration (instead of in
  // the SSR'd tree) keeps React from trying to reconcile inside it, which
  // would otherwise cause a hydration mismatch. Ctrl+K still opens the
  // modal; hide-shortcut only removes the visual key hint.
  useEffect(() => {
    const host = searchTriggerHost.current;
    if (host && !host.firstChild) {
      const el = document.createElement("pagefind-modal-trigger");
      el.setAttribute("compact", "true");
      el.setAttribute("hide-shortcut", "true");
      el.setAttribute("placeholder", "Search articles");
      host.appendChild(el);
    }
  }, []);

  useEffect(() => {
    const dataTheme = document.documentElement.dataset.theme;
    setTheme(
      dataTheme === "light" || dataTheme === "dark"
        ? dataTheme
        : getEffectiveTheme()
    );
    setActive(
      activeHrefFor(window.location.pathname)
    );
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const link = target?.closest?.("a[data-nav-link]");
      if (link) {
        setActive(link.getAttribute("href") ?? "");
      }
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

  const toggleTheme = () => {
    const next: EffectiveTheme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
  };

  return (
    <header className="site-nav">
      <div className="container nav-inner">
        <a href="/" className="brand" aria-label="John Johnson's blog - home">
          <HexagonLogo />
        </a>
        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((link) => (
            <a
              key={link.href}
              data-nav-link
              href={link.href}
              className={"nav-link" + (active === link.href ? " active" : "")}
              aria-current={active === link.href ? "page" : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <a
            href="https://github.com/johnsonjo4531"
            className="icon-btn nav-social-link"
            aria-label="GitHub"
            title="GitHub"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FontAwesomeIcon icon={faGithub} aria-hidden="true" />
          </a>
          <a
            href="https://www.linkedin.com/in/john-johnson-69556688"
            className="icon-btn nav-social-link"
            aria-label="LinkedIn"
            title="LinkedIn"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FontAwesomeIcon icon={faLinkedin} aria-hidden="true" />
          </a>
          {/* Opens the global Pagefind search modal; element mounted post-hydration.
              Class avoids the "pf-" prefix: component-ui resets display on all
              [class^="pf-"] elements, which would break this wrapper's layout. */}
          <span ref={searchTriggerHost} className="search-trigger-host" />
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            {/* Art direction shows the icon of the active theme: sun in
                light mode, moon in dark mode. */}
            <FontAwesomeIcon
              icon={theme === "dark" ? faMoon : faSun}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
