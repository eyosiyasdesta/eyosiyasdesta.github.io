import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { Menu, X, Sun, Moon } from 'lucide-react';
import Logo from './Logo';

function getInitialTheme() {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export default function Navbar({ navLinks }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [theme, setTheme] = useState(getInitialTheme);
  const headerRef = useRef(null);

  const applyTheme = (nextTheme) => {
    const root = document.documentElement;
    if (nextTheme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', nextTheme === 'dark' ? '#0e1116' : '#FAF9F6');
    }

    try {
      localStorage.setItem('theme', nextTheme);
    } catch {
      // Ignore storage failures in restricted contexts
    }

    setTheme(nextTheme);
  };

  const handleToggleTheme = (e) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || prefersReduced) {
      root.classList.add('theme-fallback-transition');
      applyTheme(nextTheme);
      window.setTimeout(() => root.classList.remove('theme-fallback-transition'), 400);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const isKeyboard = e.clientX === 0 && e.clientY === 0;
    const x = isKeyboard ? rect.left + rect.width / 2 : e.clientX;
    const y = isKeyboard ? rect.top + rect.height / 2 : e.clientY;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // Pause CSS transitions during snapshot capture so the View Transition clips cleanly
    root.classList.add('theme-transitioning');

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        applyTheme(nextTheme);
      });
    });

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 650,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      })
      .catch(() => {});

    transition.finished.finally(() => {
      root.classList.remove('theme-transitioning');
    });
  };

  useEffect(() => {
    // If user lands at the top of the page but URL has a lingering hash like #contact, clean it
    if (window.scrollY < 100 && window.location.hash) {
      history.replaceState(null, '', window.location.pathname);
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0);
      if (window.scrollY < 120) {
        setActiveSection('home');
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    // IntersectionObserver to accurately track active section
    const sectionIds = ['home', 'about', 'projects', 'toolkit', 'contact'];
    const sectionElements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observerCallback = (entries) => {
      // If at top, always prefer home
      if (window.scrollY < 120) {
        setActiveSection('home');
        return;
      }

      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, {
      root: null,
      rootMargin: '-30% 0px -50% 0px',
      threshold: 0
    });

    sectionElements.forEach((el) => observer.observe(el));

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    const handlePointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  return (
    <header ref={headerRef} className={`site-header ${scrolled ? 'site-header-scrolled' : ''}`}>
      <div className="site-header-inner page-width">
        <Logo />

        <div className="header-right">
          {/* Desktop Nav */}
          <nav className="desktop-nav" aria-label="Main navigation">
            {navLinks.map((link) => {
              const sectionId = link.href.replace('#', '');
              const isActive = activeSection === sectionId;
              return (
                <a
                  key={link.number}
                  href={link.href}
                  className={`nav-link ${isActive ? 'is-active' : ''}`}
                  onClick={() => setActiveSection(sectionId)}
                >
                  <span className="nav-number">{link.number}</span>
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Theme Toggle */}
          <button
            type="button"
            className="theme-toggle"
            onClick={handleToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Mobile Menu Button */}
          <button
            className="menu-button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="mobile-nav">
          {navLinks.map((link) => {
            const sectionId = link.href.replace('#', '');
            const isActive = activeSection === sectionId;
            return (
              <a
                key={link.number}
                href={link.href}
                className={`mobile-nav-link ${isActive ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveSection(sectionId);
                  setIsOpen(false);
                }}
              >
                <span className="mobile-nav-num">{link.number}</span>
                {link.label}
              </a>
            );
          })}
        </div>
      )}

      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />
    </header>
  );
}
