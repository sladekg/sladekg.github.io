"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import CaseStudyCard from "./components/case-study-card";
import MobileNav from "./components/mobile-nav";
import type { Project } from "./lib/portfolio";

const contactEmail = "gabriellemsladek@gmail.com";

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
        <span className="hero-location">Working everywhere</span>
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

      <section className="work-section" aria-labelledby="work-title">
        <div className="section-heading">
          <div>
            <p className="section-kicker" id="work">My Work</p>
            <h2 id="work-title">
              A few things I&apos;ve made<span className="heading-period">.</span>
            </h2>
            <p className="section-deck work-intro">
              What I&apos;ve been up to lately.
            </p>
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
            <p className="section-kicker">About Me</p>
            <h2 id="about-title">
              About Me
              <span className="heading-period">.</span>
            </h2>
            <p className="about-intro">
              Hi there! My name is Gabrielle Sladek, and I am a UX program
              graduate at the Milwaukee School of Engineering. I am a Product
              Design and UX Strategy specialist, excelling in leadership and
              striving to create personal connections with fellow workers and
              consumers.
            </p>
            <p className="about-detail">
              I was born and raised in northcentral Wisconsin. In my free time
              I enjoy reading, drawing, snowshoeing, knitting, exercising, and
              baking.
            </p>
            <p className="about-detail">
              I recently obtained a minor in psychology as well as a minor in
              technical communications. I have been driven through leadership
              roles inside and outside of my college community. I am currently
              a sister of the Alpha Omega Epsilon professional sorority, and a
              Society of Women Engineers national member.
            </p>
            <p className="about-detail">
              My passion for sustainability and accessibility in user
              experience allows me to bring intuitive ideas to better products
              in our society. My creativity and communication skills make me an
              excellent candidate for team projects and jobs. Explore my
              projects to learn more about me.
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
          <p className="section-kicker">Contact me</p>
          <h2 id="contact-title">
            Let&apos;s make something meaningful
            <span className="heading-period">.</span>
          </h2>
          <p className="section-deck contact-intro">
            Stick around and reach out!
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-form-panel">
            <h3>Send me a note</h3>
            <p className="contact-panel-copy">
              Fill out the form and your email app will open with your message
              ready to send.
            </p>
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
              <div>
                <p className="section-kicker">A little more about me</p>
                <h3>Resume</h3>
              </div>
              <span className="resume-format">PDF</span>
            </div>
            <div
              className="resume-preview"
              role="img"
              aria-label="Preview placeholder for Gabrielle Sladek's resume PDF"
            >
              <div className="resume-paper" aria-hidden="true">
                <span className="resume-paper-name">Gabrielle Sladek</span>
                <span className="resume-paper-role">
                  Product Designer &amp; Strategist
                </span>
                <span className="resume-paper-rule" />
                <span className="resume-paper-label">EXPERIENCE</span>
                <span className="resume-paper-lines" />
                <span className="resume-paper-lines resume-paper-lines-short" />
                <span className="resume-paper-label">EDUCATION</span>
                <span className="resume-paper-lines" />
                <span className="resume-paper-lines resume-paper-lines-short" />
              </div>
              <span className="resume-placeholder-label">
                Resume PDF coming soon
              </span>
            </div>
            <p className="resume-note">
              The PDF will be available here soon. In the meantime, feel free
              to get in touch.
            </p>
            <button className="resume-button" type="button" disabled>
              Resume PDF coming soon
            </button>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <a className="footer-mark" href="#top">
          Gabrielle Sladek<span>.</span>
        </a>
        <p>Good work happens when we make it together.</p>
        <a className="footer-top" href="#top">
          Back to the beginning
        </a>
      </footer>
    </main>
  );
}
