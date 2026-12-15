import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const navItems = [
    { id: "heroSection", label: "Inicio" },
    { id: "aboutSection", label: "Sobre el torneo" },
    { id: "buyNumbersSection", label: "Estado de ventas" },
    { id: "calendarSection", label: "Calendario" },
    { id: "contactSection", label: "Contacto" },
];

export default function Header() {
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState("");

    const closeMenu = () => setMenuOpen(false);

    useEffect(() => {
        const sections = navItems
            .map(({ id }) => document.getElementById(id))
            .filter(Boolean);

        const updateActiveSection = () => {
            const marker = Math.min(160, window.innerHeight * 0.25);
            const current = sections.filter((section) => section.getBoundingClientRect().top <= marker).at(-1);
            setActiveSection((current || sections[0]).id);
        };

        const routeFrame = window.requestAnimationFrame(() => {
            setMenuOpen(false);
            if (location.pathname === "/" && sections.length) updateActiveSection();
            else setActiveSection("");
        });

        if (location.pathname !== "/" || !sections.length) {
            return () => window.cancelAnimationFrame(routeFrame);
        }

        window.addEventListener("scroll", updateActiveSection, { passive: true });
        window.addEventListener("resize", updateActiveSection);
        return () => {
            window.cancelAnimationFrame(routeFrame);
            window.removeEventListener("scroll", updateActiveSection);
            window.removeEventListener("resize", updateActiveSection);
        };
    }, [location.pathname]);

    const scrollToSection = (event, sectionId) => {
        event.preventDefault();
        closeMenu();

        if (location.pathname !== "/") {
            navigate("/", { state: { scrollTo: sectionId } });
            return;
        }

        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return (
        <header className="header fixed-top">
            <nav className="navbar navbar-expand-xl navbar-dark py-2 shadow-sm" aria-label="Menú principal">
                <div className="container">
                    <Link to="/" className="navbar-brand" onClick={closeMenu} aria-label="Copa Chots, inicio">
                        <img
                            src="/assets/logos/copa_chots-logo.png"
                            alt="Logo Copa Chots"
                            width="50"
                            height="50"
                        />
                    </Link>

                    <button
                        className="navbar-toggler border-0 shadow-none"
                        type="button"
                        aria-controls="navbarNav"
                        aria-expanded={menuOpen}
                        aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        <span className="navbar-toggler-icon" />
                    </button>

                    <div className={`collapse navbar-collapse${menuOpen ? " show" : ""}`} id="navbarNav">
                        <ul className="navbar-nav ms-auto header-nav">
                            {navItems.map(({ id, label }) => (
                                <li className="nav-item" key={id}>
                                    <a
                                        className={`nav-link${activeSection === id ? " is-active" : ""}`}
                                        href={location.pathname === "/" ? `#${id}` : `/#${id}`}
                                        aria-current={activeSection === id ? "location" : undefined}
                                        onClick={(event) => scrollToSection(event, id)}
                                    >
                                        {label}
                                    </a>
                                </li>
                            ))}
                        </ul>

                        <div className="header-social" aria-label="Redes sociales">
                            <a href="https://www.instagram.com/torneopolicialf5/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Instagram">
                                <i className="fab fa-instagram" aria-hidden="true" />
                            </a>
                            <a href="https://www.tiktok.com/@torneointerfuerzas" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="TikTok">
                                <i className="fab fa-tiktok" aria-hidden="true" />
                            </a>
                            <a href="https://youtube.com/@diegobenitez8266" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="YouTube">
                                <i className="fab fa-youtube" aria-hidden="true" />
                            </a>
                        </div>

                        <Link to="/comprar" className="header-cta" onClick={closeMenu}>
                            Ver rifas
                        </Link>
                    </div>
                </div>
            </nav>
        </header>
    );
}
