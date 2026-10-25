import { ArrowDown, ArrowUpRight, Code2, Mail, MapPin, Phone } from "lucide-react";
import type { Portfolio } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Navigation } from "./navigation";
import { Photo } from "./photo";
import { ContentCarousel } from "./carousel";
import { ContactForm } from "./contact-form";

function Heading({
  number,
  label,
  title,
  description,
}: {
  number: string;
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-12 flex items-start justify-between gap-6">
      <div>
        <p className="section-eyebrow">{label}</p>
        <h2 className="section-heading">{title}</h2>
        {description && (
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <span
        aria-hidden="true"
        className="shrink-0 pt-1 font-mono text-sm whitespace-nowrap text-muted-foreground"
      >
        /{number}
      </span>
    </div>
  );
}
function Technologies({ items }: { items: { name: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Technologies">
      {items.map((t, i) => (
        <li key={`${t.name}-${i}`}>
          <Badge variant="secondary" className="font-normal">
            {t.name}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
function period(start: string, end: string) {
  const format = (v: string) =>
    new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" }).format(
      new Date(v),
    );
  return `${format(start)} — ${end ? format(end) : "Present"}`;
}
export function PortfolioView({
  content: p,
  messagesEnabled,
}: {
  content: Portfolio;
  messagesEnabled: boolean;
}) {
  const socials = [
    { label: "GitHub", href: p.contact.github, icon: Code2 },
    { label: "LinkedIn", href: p.contact.linkedin, icon: ArrowUpRight },
    { label: "Facebook", href: p.contact.facebook, icon: ArrowUpRight },
  ].filter((s) => s.href);
  return (
    <>
      <a
        href="#main-content"
        className="fixed top-2 left-2 z-50 -translate-y-24 rounded-lg bg-primary px-4 py-3 text-primary-foreground focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navigation name={p.profile.name} />
      <main id="main-content">
        <section
          id="hero"
          className="subtle-grid relative isolate overflow-hidden border-b border-white/5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center opacity-40"
          >
            <div className="absolute size-[36rem] rounded-full border border-primary/20" />
            <div className="absolute size-[52rem] rounded-full border border-white/5" />
            <div className="absolute size-[70rem] rounded-full border border-white/5" />
          </div>
          <div className="page-width flex min-h-[calc(100svh-5rem)] flex-col items-center justify-center py-20 text-center sm:py-24">
            {p.profile.available && (
              <Badge
                variant="outline"
                className="mb-8 gap-2 rounded-full border-primary/25 px-4 py-2 text-xs text-muted-foreground"
              >
                <span className="size-1.5 rounded-full bg-primary" />
                Available for new opportunities
              </Badge>
            )}
            <Photo
              src={p.profile.image}
              alt={p.profile.name}
              className="mb-8 size-28 rounded-full border-4 border-background ring-1 ring-primary/40 sm:size-36"
              priority
              sizes="144px"
            />
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-muted-foreground sm:text-sm">
              Hello, I&apos;m {p.profile.name}
            </p>
            <h1 className="mt-6 max-w-4xl text-4xl leading-[1.12] font-semibold tracking-tight sm:text-6xl lg:text-7xl">
              {p.profile.headline}
            </h1>
            <div className="mt-6 flex max-w-2xl flex-wrap justify-center gap-x-5 gap-y-2">
              {p.profile.tags.map((tag, i) => (
                <span key={i} className="font-mono text-sm text-primary sm:text-base">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Button asChild className="min-h-12 rounded-full px-7">
                <a href="#projects">
                  Explore my work <ArrowUpRight />
                </a>
              </Button>
              <Button asChild variant="outline" className="min-h-12 rounded-full px-7">
                <a href="#about">
                  A little about me <ArrowDown />
                </a>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap justify-center gap-2">
              {socials.map(({ label, href, icon: Icon }) => (
                <Button
                  key={label}
                  asChild
                  variant="ghost"
                  className="min-h-11 rounded-full px-3 text-xs text-muted-foreground"
                >
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                    <Icon className="size-3" />
                  </a>
                </Button>
              ))}
            </div>
          </div>
        </section>
        <section id="about" className="portfolio-section page-width">
          <Heading number="01" label="About me" title="The person behind the code." />
          <div className="grid items-start gap-10 md:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div className="relative mx-auto w-full max-w-md">
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border border-primary/30"
              />
              <Photo
                src={p.about.image}
                alt={`${p.profile.name}, portrait`}
                className="aspect-[4/5] rounded-2xl"
                sizes="(max-width: 768px) 90vw, 400px"
              />
            </div>
            <div className="min-w-0">
              <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Code2 />
              </div>
              <h3 className="text-2xl leading-snug font-medium sm:text-3xl">{p.about.title}</h3>
              <div className="mt-6 space-y-5 text-base leading-8 text-muted-foreground">
                {p.about.description
                  .split(/\r?\n/)
                  .filter((s) => s.trim())
                  .map((paragraph, i) => (
                    <p key={i}>{paragraph.trim()}</p>
                  ))}
              </div>
              <p className="mt-8 flex items-center gap-2 text-sm text-primary">
                <MapPin className="size-4" />
                {p.contact.location}
              </p>
            </div>
          </div>
        </section>
        <section
          id="workExperience"
          className="portfolio-section border-y border-white/5 bg-black/10"
        >
          <div className="page-width">
            <Heading
              number="02"
              label="Experience"
              title="Learning. Building. Growing."
              description="The teams and experiences that have shaped the way I work."
            />
            {p.experiences.length ? (
              <ContentCarousel label="work experiences" className="experience-carousel">
                {p.experiences.map((e) => (
                  <Card key={e.id} className="min-w-0 snap-start border-white/10 bg-card">
                    <CardContent className="flex h-full flex-col gap-6 p-6 sm:p-8">
                      <div className="flex items-center gap-4">
                        <Photo
                          src={e.logo}
                          alt={`${e.company} logo`}
                          className="size-14 shrink-0 rounded-xl"
                          sizes="56px"
                          fit="contain"
                        />
                        <p className="text-sm text-muted-foreground">{e.company}</p>
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold">{e.position}</h3>
                        <p className="mt-3 font-mono text-xs text-primary">
                          {period(e.startDate, e.endDate)}
                        </p>
                      </div>
                      <ul className="flex-1 space-y-3 text-sm leading-6 text-muted-foreground">
                        {e.points.map((point, i) => (
                          <li key={i} className="flex gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-2.5 size-1 shrink-0 rounded-full bg-primary"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                      <Technologies items={e.technologies} />
                    </CardContent>
                  </Card>
                ))}
              </ContentCarousel>
            ) : (
              <p className="text-muted-foreground">Experience updates are coming soon.</p>
            )}
          </div>
        </section>
        <section id="skills" className="portfolio-section page-width">
          <Heading
            number="03"
            label="My toolkit"
            title="Tools I turn ideas into reality with."
            description="A practical mix of frontend, backend, and everything in between."
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {p.skills.map((s) => (
              <Card
                key={s.id}
                className="min-w-0 border-white/10 transition-colors hover:border-primary/40"
              >
                <CardContent className="p-4 sm:p-6">
                  <Photo
                    src={s.icon}
                    alt=""
                    className="mb-5 size-12 rounded-xl bg-transparent sm:size-14"
                    sizes="56px"
                    fit="contain"
                  />
                  <h3 className="break-words text-sm font-medium sm:text-base">{s.name}</h3>
                  <div
                    className="mt-4 h-1 overflow-hidden rounded-full bg-muted"
                    role="meter"
                    aria-label={`${s.name} proficiency`}
                    aria-valuemin={0}
                    aria-valuemax={10}
                    aria-valuenow={s.expertise}
                  >
                    <div
                      className="h-full rounded-full bg-primary/80"
                      style={{ width: `${s.expertise * 10}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">{s.expertise}/10 proficiency</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
        <section id="projects" className="portfolio-section border-y border-white/5 bg-black/10">
          <div className="page-width">
            <Heading
              number="04"
              label="Selected work"
              title="Ideas brought to life."
              description="A selection of projects, built with care from the first line of code to the final detail."
            />
            {p.projects.length ? (
              <ContentCarousel label="projects">
                {p.projects.map((w, i) => (
                  <Card
                    key={w.id}
                    className="min-w-0 snap-start gap-0 overflow-hidden border-white/10 pt-0"
                  >
                    <Photo
                      src={w.image}
                      alt={`${w.name} project preview`}
                      className="aspect-video w-full border-b border-border"
                    />
                    <CardContent className="flex flex-1 flex-col gap-5 p-5 sm:p-8">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="text-2xl font-semibold">{w.name}</h3>
                        <span aria-hidden="true" className="pt-1 font-mono text-xs text-primary">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <p className="flex-1 whitespace-pre-line text-sm leading-7 text-muted-foreground">
                        {w.description}
                      </p>
                      <Technologies items={w.technologies} />
                      <Button asChild variant="outline" className="mt-2 min-h-11 self-start">
                        <a href={w.url} target="_blank" rel="noopener noreferrer">
                          Visit project <ArrowUpRight />
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </ContentCarousel>
            ) : (
              <p className="text-muted-foreground">New projects are on the way.</p>
            )}
          </div>
        </section>
        <section id="contact" className="portfolio-section page-width">
          <Heading number="05" label="Get in touch" title="Let’s build something together." />
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <p className="max-w-md text-lg leading-8 text-muted-foreground">
                Have an idea worth building? A team I should meet? I&apos;d love to hear from you.
              </p>
              <div className="mt-10 space-y-6">
                <a
                  href={`mailto:${p.contact.email}`}
                  className="flex min-h-11 items-center gap-4 text-sm break-all hover:text-primary"
                >
                  <Mail className="size-5 shrink-0 text-primary" />
                  {p.contact.email}
                </a>
                {p.contact.phone && (
                  <a
                    href={`tel:${p.contact.phone.replace(/[^+\d]/g, "")}`}
                    className="flex min-h-11 items-center gap-4 text-sm hover:text-primary"
                  >
                    <Phone className="size-5 text-primary" />
                    {p.contact.phone}
                  </a>
                )}
                <p className="flex items-center gap-4 text-sm text-muted-foreground">
                  <MapPin className="size-5 shrink-0 text-primary" />
                  {p.contact.location}
                </p>
              </div>
            </div>
            <ContactForm enabled={messagesEnabled} email={p.contact.email} />
          </div>
        </section>
      </main>
      <footer className="border-t border-border">
        <div className="page-width flex flex-wrap items-center justify-between gap-5 py-8 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {p.profile.name}. Built with care.
          </p>
          <a href="#hero" className="flex min-h-11 items-center gap-2 hover:text-primary">
            Back to top <ArrowUpRight className="size-4" />
          </a>
        </div>
      </footer>
    </>
  );
}
