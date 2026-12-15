"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import CaseStudyCard from "./components/case-study-card";
import MobileNav from "./components/mobile-nav";
import type { Project } from "./lib/portfolio";

const contactEmail = "gabriellemsladek@gmail.com";
const resumePdfHref = "/pdfs/gabrielle-sladek-resume-2026.pdf";

const categories = [
  { id: "product_design", label: "Product design", number: "01" },
  { id: "product_strategy", label: "Product strategy", number: "02" },
  { id: "project_management", label: "Project management", number: "03" },
  { id: "seo", label: "SEO", number: "04" },
] as const;

type CategoryId = (typeof categories)[number]["id"];
type ProjectFilter = CategoryId | "all";

type PortfolioContent = {
  projects: Project[];
};

export default function Home() {
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const filteredProjects =
    filter === "all"
      ? projects
      : projects.filter((project) => project.topics.includes(filter));

  useEffect(() => {
    const controller = new AbortController();

    async function loadContent() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/content.json", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `The case studies could not be loaded (${response.status}).`,
          );
        }

        const content = (await response.json()) as PortfolioContent;
        if (!Array.isArray(content.projects)) {
          throw new Error("The portfolio content has an unexpected format.");
        }

        setProjects(content.projects);
      } catch (loadError) {
        if (controller.signal.aborted) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "The case studies could not be loaded.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadContent();
    return () => controller.abort();
  }, [retryCount]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const nav = document.querySelector(".folder-nav");
    let frame = 0;

    const apply = () => {
      frame = 0;
      const navVisible =
        nav instanceof HTMLElement && getComputedStyle(nav).display !== "none";
      const stackAt = navVisible
        ? Math.max(nav.offsetTop, 1)
        : Math.max(hero.offsetTop + hero.offsetHeight, 1);
      const progress = Math.min(1, Math.max(0, window.scrollY / stackAt));
      const channel = (from: number, to: number) =>
        Math.round(from + (to - from) * progress);
      hero.style.backgroundColor = `rgb(${channel(254, 251)} ${channel(254, 248)} ${channel(254, 240)})`;
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const subject = `Portfolio inquiry from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;

    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <main>
      <div className="hero-meta">
        <div className="hero-brand">
          <a
            className="wordmark"
            href="#top"
            aria-label="Gabrielle Sladek, home"
          >
            GMS<span>.</span>
          </a>
          <MobileNav />
        </div>
      </div>

      <div className="landing-shell">
        <section className="hero" id="top" aria-labelledby="hero-title" ref={heroRef}>
          <div className="hero-intro">
            <h1 id="hero-title" className="hero-name">
              Gabrielle Sladek
            </h1>
            <div className="hero-roles" aria-label="Product designer and strategist">
              <span>Product Designer</span>
              <span className="role-ampersand" aria-hidden="true">
                &
              </span>
              <span className="role-script">Strategist</span>
            </div>
          </div>
        </section>
      </div>

      <nav className="folder-nav" aria-label="Main navigation">
        <div className="folder-nav-inner">
          <div className="nav-actions">
            <button
              className="nav-button"
              type="button"
              onClick={() =>
                document.getElementById("work")?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                })
              }
            >
              Work
            </button>
            <button
              className="nav-button"
              type="button"
              onClick={() =>
                document.getElementById("about")?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                })
              }
            >
              About
            </button>
            <button
              className="nav-button"
              type="button"
              onClick={() =>
                document.getElementById("contact")?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                })
              }
            >
              Contact
            </button>
          </div>
        </div>
      </nav>

      <section className="work-section" id="work" aria-labelledby="work-title">
        <div className="section-heading">
          <div>
            <h2 id="work-title">
              A few things I&apos;ve made<span className="heading-period">.</span>
            </h2>
          </div>
        </div>

        <div className="project-index">
          <div key={filter} aria-live="polite">
            <div className="project-filters" role="group" aria-label="Filter projects by discipline">
              <button
                className={`project-filter${filter === "all" ? " is-active" : ""}`}
                type="button"
                aria-pressed={filter === "all"}
                onClick={() => setFilter("all")}
              >
                All
              </button>
              {categories.map((category) => (
                <button
                  className={`project-filter${filter === category.id ? " is-active" : ""}`}
                  key={category.id}
                  type="button"
                  aria-pressed={filter === category.id}
                  onClick={() => setFilter(category.id)}
                >
                  {category.label}
                </button>
              ))}
            </div>
            <div className="project-filter-results">
              {loading ? (
                <p className="status-message">Gathering the good stuff…</p>
              ) : error ? (
                <div className="status-message status-error" role="alert">
                  <p>{error}</p>
                  <button
                    className="retry-button"
                    type="button"
                    onClick={() => setRetryCount((count) => count + 1)}
                  >
                    Try again
                  </button>
                </div>
              ) : filteredProjects.length === 0 ? (
                <p className="status-message">
                  New stories are in the works. Check back soon.
                </p>
              ) : (
                <div className="case-study-grid">
                  {filteredProjects.map((project) => (
                    <CaseStudyCard key={project.title} project={project} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        className="about-section"
        id="about"
        aria-labelledby="about-title"
      >
        <div className="about-layout">
          <div className="about-copy">
            <h2 id="about-title">
              About Me
              <span className="heading-period">.</span>
            </h2>
            <p className="about-intro">
              Hi! I&apos;m Gabrielle Sladek. I graduated from the Milwaukee
              School of Engineering in May 2026 with a degree in User
              Experience, and I focus on product design and UX strategy.
            </p>
            <p className="about-detail">
              My job experience so far has been in industrial software at L
              &amp; S Electric, working alongside engineers. I spent about
              three years as the lead UX designer and researcher on LS-ACT, a
              desktop app for configuring and controlling hydro power excitation
              systems. On PIDGen, my senior capstone, I was the only UX person
              on a six-person team, and I did the research and designed the full
              front end on my own.
            </p>
            <p className="about-detail">
              Accessibility matters to me in this kind of work. On PIDGen, I
              avoided using red and green as the only button colors, so status
              stayed readable for color-blind users.
            </p>
            <p className="about-detail">
              I recently earned minors in psychology and technical
              communications. I&apos;ve taken on leadership roles both in and
              outside my college community. I&apos;m a sister of Alpha Omega
              Epsilon, a professional sorority, and a national member of the
              Society of Women Engineers.
            </p>
            <p className="about-detail">
              I was born and raised in northcentral Wisconsin. When I&apos;m
              not working, I&apos;m usually reading, drawing, snowshoeing,
              knitting, exercising, or baking. Look through my projects to see
              how I work.
            </p>
            <a className="about-contact-link" href="#contact">
              Let&apos;s connect
            </a>
          </div>

          <aside className="about-card" aria-label="Areas of focus">
            <span className="about-card-mark" aria-hidden="true">
              GMS<span>.</span>
            </span>
            <p className="about-card-kicker">Product design and UX strategy</p>
            <ul className="about-focus-list">
              <li>Product design</li>
              <li>Product strategy</li>
              <li>Project management</li>
              <li>SEO</li>
            </ul>
            <p className="about-card-location">
              Milwaukee, WI <span aria-hidden="true">·</span> Working
              everywhere
            </p>
          </aside>
        </div>
      </section>

      <section
        className="contact-section"
        id="contact"
        aria-labelledby="contact-title"
      >
        <div className="contact-heading">
          <h2 id="contact-title">
            Let&apos;s make something meaningful
            <span className="heading-period">.</span>
          </h2>
        </div>

        <div className="contact-grid">
          <div className="contact-form-panel">
            <h3>Send me a note</h3>
            <form className="contact-form" onSubmit={handleContactSubmit}>
              <label htmlFor="contact-name">Your name</label>
              <input
                autoComplete="name"
                id="contact-name"
                name="name"
                placeholder="Jane Smith"
                required
              />

              <label htmlFor="contact-email">Your email</label>
              <input
                autoComplete="email"
                id="contact-email"
                name="email"
                placeholder="jane@example.com"
                required
                type="email"
              />

              <label htmlFor="contact-message">Your message</label>
              <textarea
                id="contact-message"
                name="message"
                placeholder="Tell me a little about what you have in mind..."
                required
                rows={5}
              />

              <button className="contact-submit" type="submit">
                Send me a note
              </button>
            </form>
            <a className="contact-email" href={`mailto:${contactEmail}`}>
              {contactEmail}
            </a>
          </div>

          <div className="resume-panel">
            <div className="resume-panel-heading">
              <h3>Resume</h3>
            </div>
            <div className="resume-preview">
              <iframe
                className="resume-iframe"
                src={resumePdfHref}
                title="Gabrielle Sladek resume"
              />
            </div>
            <a
              className="contact-submit"
              href={resumePdfHref}
              rel="noopener noreferrer"
              target="_blank"
            >
              Download resume PDF
            </a>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <a className="footer-mark" href="#top">
          Gabrielle Sladek<span>.</span>
        </a>
        <a className="footer-top" href="#top">
          Back to the beginning
        </a>
      </footer>
    </main>
  );
}
