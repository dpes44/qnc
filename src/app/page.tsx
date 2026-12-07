import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Brain,
  CalendarCheck,
  Crosshair,
  Eye,
  FileSignature,
  Film,
  Mail,
  MonitorPlay,
  Package,
  Phone,
  Sparkles,
  TrendingUp,
  Video,
  type LucideIcon,
} from "lucide-react";
import { CITIES, CONTACT, MAP_BOUNDS, REACH } from "@/components/site/data";
import { AudienceByAge, DailyFootfall, MonthlyFootfall } from "@/components/site/footfall-charts";
import { ChainSummary, NetworkTable } from "@/components/site/network-table";

const NAV = [
  { href: "#about", label: "About" },
  { href: "#network", label: "Network" },
  { href: "#spaces", label: "Ad spaces" },
  { href: "#audience", label: "Audience" },
  { href: "#get-started", label: "Get started" },
  { href: "#contact", label: "Contact" },
];

const SPACES: { title: string; text: string; image: string; className?: string }[] = [
  {
    title: "Big screen ads",
    text: "Your ad plays on the main screen before the movie, to a full, seated audience.",
    image: "/brand/cinema-hall.webp",
    className: "sm:col-span-2 sm:row-span-2",
  },
  { title: "LFD branding", text: "Large-format digital displays in the foyer.", image: "/brand/lfd-branding.webp" },
  { title: "Product activation", text: "Branded stands and sampling inside the cinema.", image: "/brand/product-activation.webp" },
  { title: "Lobby & parking", text: "Pillars, walls and parking areas in your brand.", image: "/brand/lobby-branding.webp" },
  { title: "Snack counter", text: "Product placement in fridges and at the counter.", image: "/brand/snack-counter.webp" },
  { title: "Menu boards", text: "Your product on the snack combo menu.", image: "/brand/snack-menu.webp" },
  { title: "Tickets", text: "Your brand printed on every movie ticket.", image: "/brand/tickets.webp" },
  {
    title: "Ticket counter",
    text: "Screens and panels where every visitor queues.",
    image: "/brand/ticket-counter.webp",
    className: "sm:col-span-2",
  },
];

const BENEFITS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: MonitorPlay, title: "Big screen, bigger impact", text: "Cinema-size picture and sound that no phone or TV ad can match." },
  { icon: Eye, title: "Captive audiences", text: "Seated, lights down, phones away: viewers watch your ad from start to finish." },
  { icon: Sparkles, title: "Better brand impression", text: "Your brand sits next to the movie experience people chose and paid for." },
  { icon: Brain, title: "High recall", text: "A distraction-free setting helps people remember what they saw." },
  { icon: Crosshair, title: "Precise targeting & dynamic reach", text: "Pick cities, theatres, dates and movies to reach exactly who you want." },
  { icon: TrendingUp, title: "Huge return on investment", text: "Reach millions of moviegoers a month across Nepal from one partner." },
];

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Package, title: "Select a package", text: "Choose theatres, cities and dates that suit your campaign." },
  { icon: FileSignature, title: "Sign the contract", text: "Sign with Qube Cinema Nepal. Bills are issued once the contract is signed." },
  { icon: Film, title: "Provide your ad", text: "Send your ad content at 2560 × 1440. We get it on screen." },
];

const NOTES = [
  "Bills are issued immediately once the contract is signed.",
  "Payment is made in advance to Qube Cinema Nepal Pvt. Ltd.",
  "A certificate is provided by the end of the month.",
  "All applicable government taxes apply.",
];

function SectionTitle({ eyebrow, title, children }: { eyebrow: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <div className="text-sm font-semibold tracking-[0.2em] text-brand-blue uppercase">{eyebrow}</div>
      <h2 className="mt-2 font-display text-3xl font-semibold tracking-wide text-brand-ink uppercase sm:text-4xl">{title}</h2>
      {children && <p className="mt-3 text-muted-foreground">{children}</p>}
    </div>
  );
}

const Accent = ({ children }: { children: React.ReactNode }) => <span className="text-brand-orange">{children}</span>;

export default function HomePage() {
  return (
    <div className="flex-1 bg-brand-grey/40">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-black/5 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
          <Link href="/" className="shrink-0" aria-label="Qube Cinema Nepal home">
            <Image src="/brand/qcn-logo.png" alt="Qube Cinema Nepal" width={436} height={230} priority className="h-11 w-auto" />
          </Link>
          <nav className="hidden flex-1 items-center justify-center gap-6 text-sm font-medium text-foreground/70 lg:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-brand-blue">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <a href="#contact" className="hidden rounded-full px-4 py-2 text-sm font-medium text-brand-blue hover:bg-secondary sm:inline-flex">
              Advertise with us
            </a>
            <Link href="/app" className="inline-flex items-center gap-1.5 rounded-full bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-blue">
              Partner login
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden bg-brand-navy text-white">
          <Image src="/brand/cinema-hall.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover opacity-40" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-navy via-brand-navy/85 to-brand-navy/30" />
          <div className="pointer-events-none absolute -right-40 -bottom-40 -z-10 size-[30rem] rounded-full bg-brand-sky/25 blur-3xl" />
          <div className="mx-auto max-w-6xl px-4 pt-20 pb-36 sm:pt-28 sm:pb-44">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-brand-sky ring-1 ring-white/15">
                <MonitorPlay className="size-4" />
                Digital Theater Advertising
              </div>
              <h1 className="mt-5 font-display text-4xl leading-tight font-semibold tracking-wide uppercase sm:text-6xl">
                Nepal’s largest <span className="text-brand-sky">cinema theater</span> network
              </h1>
              <p className="mt-5 max-w-xl text-lg text-white/80">
                Put your brand on the big screen in 75+ theatres across 45+ cities, in front of up to 3.5 million moviegoers every
                month.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#contact" className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-6 py-3 font-semibold text-brand-ink shadow-lg shadow-black/20 hover:brightness-105">
                  Plan a campaign <ArrowRight className="size-4" />
                </a>
                <a href="#network" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 font-semibold text-white ring-1 ring-white/25 hover:bg-white/15">
                  See the network
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Reach */}
        <section aria-label="Our reach" className="relative z-10 mx-auto -mt-20 max-w-6xl px-4">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {REACH.map((r) => (
              <div key={r.label} className="rounded-2xl bg-white p-5 text-center shadow-lg shadow-black/5 ring-1 ring-black/5 sm:p-6">
                <div className="font-display text-4xl font-semibold text-brand-orange sm:text-5xl">{r.value}</div>
                <div className="mt-1 text-xs font-semibold tracking-wider text-brand-ink/70 uppercase sm:text-sm">{r.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* About */}
        <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <div className="text-sm font-semibold tracking-[0.2em] text-brand-blue uppercase">About us</div>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-wide text-brand-ink uppercase sm:text-4xl">
                Connecting brands with <Accent>the big screen</Accent>
              </h2>
              <div className="mt-5 space-y-4 text-muted-foreground">
                <p>
                  Qube Cinema Nepal Pvt. Ltd. is a theater media network that connects more than 75 theatres across Nepal. Our team
                  has years of experience in theater services and closes the gap between the advertising market and cinema theatres.
                </p>
                <p>
                  QCN runs a Digital Theater Advertising platform on the largest cinema network in the country, helping brands
                  create impact and reach huge audiences, from Mahendranagar in the far west to Bhadrapur in the east.
                </p>
              </div>
            </div>
            <NepalMap />
          </div>
        </section>

        {/* Network */}
        <section id="network" className="scroll-mt-20 bg-white py-20">
          <div className="mx-auto max-w-6xl px-4">
            <SectionTitle eyebrow="Qube Cinema Network" title={<>Every major <Accent>cinema chain</Accent></>}>
              QFX, iNi and independent cinemas, from multiplexes in Kathmandu to single screens in every province.
            </SectionTitle>
            <ChainSummary />
            <div className="mt-6">
              <NetworkTable />
            </div>
          </div>
        </section>

        {/* Ad spaces */}
        <section id="spaces" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
          <SectionTitle eyebrow="Advertising spaces" title={<>On screen and <Accent>off screen</Accent></>}>
            Beyond the big screen, your brand can be everywhere a moviegoer goes: the lobby, the snack counter and their ticket.
          </SectionTitle>
          <div className="grid auto-rows-[14rem] gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SPACES.map((s) => (
              <div key={s.title} className={`group relative overflow-hidden rounded-2xl bg-brand-navy shadow-sm ${s.className ?? ""}`}>
                <Image
                  src={s.image}
                  alt={s.title}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-brand-navy/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <div className="font-display text-lg tracking-wide uppercase">{s.title}</div>
                  <p className="text-sm text-white/80">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Audience */}
        <section id="audience" className="scroll-mt-20 bg-white py-20">
          <div className="mx-auto max-w-6xl px-4">
            <SectionTitle eyebrow="Cinema footfall" title={<>Know your <Accent>audience</Accent></>}>
              Footfall changes with movie releases, school and college holidays, government leave and festivals. These figures come
              from historical trends and reliable industry sources.
            </SectionTitle>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 [&>*]:min-w-0">
              <div className="lg:col-span-2">
                <MonthlyFootfall />
              </div>
              <DailyFootfall />
              <AudienceByAge />
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="mx-auto max-w-6xl px-4 py-20">
          <SectionTitle eyebrow="Why cinema" title={<>What a DTA campaign <Accent>delivers</Accent></>} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((b) => (
              <div key={b.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
                <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-sky to-brand-blue text-white shadow-sm">
                  <b.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold text-brand-ink">{b.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{b.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Proof */}
        <section className="bg-brand-navy py-20 text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-2">
            <div>
              <div className="text-sm font-semibold tracking-[0.2em] text-brand-sky uppercase">Proof of play</div>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-wide uppercase sm:text-4xl">
                See your ad running, <span className="text-brand-orange">every day</span>
              </h2>
              <p className="mt-4 text-white/75">
                Every partner theatre records a short proof video of your ad on screen and uploads it to the QCN partner portal.
                Advertisers sign in to watch each day’s proof, theatre by theatre, and flag anything that needs a fix.
              </p>
              <Link href="/app" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-brand-navy hover:bg-brand-sky">
                Partner login <ArrowRight className="size-4" />
              </Link>
            </div>
            <ul className="grid gap-3">
              {[
                { icon: CalendarCheck, title: "Book theatres and dates", text: "Each campaign lists the theatres and the dates your ad runs." },
                { icon: Video, title: "Daily proof videos", text: "Theatres upload a short clip from their phone for every date." },
                { icon: BadgeCheck, title: "Review and accept", text: "Watch each proof and accept or flag it, all in one place." },
              ].map((f) => (
                <li key={f.title} className="flex gap-4 rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue">
                    <f.icon className="size-5" />
                  </span>
                  <div>
                    <div className="font-semibold">{f.title}</div>
                    <p className="text-sm text-white/70">{f.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Get started */}
        <section id="get-started" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
          <SectionTitle eyebrow="How it works" title={<>Let’s get your <Accent>DTA campaign</Accent> started</>} />
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
                <span className="absolute top-5 right-5 font-display text-4xl font-semibold text-brand-grey">0{i + 1}</span>
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand-orange/15 text-brand-orange">
                  <s.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold text-brand-ink">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
          <ul className="mx-auto mt-8 grid max-w-3xl gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            {NOTES.map((n) => (
              <li key={n} className="flex gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-blue" />
                {n}
              </li>
            ))}
          </ul>
        </section>

        {/* Contact */}
        <section id="contact" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20">
          <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl shadow-black/5 ring-1 ring-black/5 lg:grid-cols-2">
            <div className="bg-gradient-to-br from-brand-blue to-brand-navy p-8 text-white sm:p-10">
              <div className="font-display text-5xl leading-none text-brand-sky">“</div>
              <p className="mt-2 text-2xl leading-snug font-light">
                Digital Theater Advertising can be your next smart move, and leave a lasting impression for your brand.
              </p>
              <p className="mt-6 text-white/75">
                Review our packages and let’s set up a meeting to plan your campaign and how it will run in detail. We look forward to
                working with you.
              </p>
            </div>
            <div className="p-8 sm:p-10">
              <div className="text-sm font-semibold tracking-[0.2em] text-brand-blue uppercase">Contact</div>
              <div className="mt-3 text-2xl font-semibold text-brand-ink">{CONTACT.name}</div>
              <div className="text-muted-foreground">
                {CONTACT.title}, {CONTACT.company}
              </div>
              <ul className="mt-6 space-y-3">
                {CONTACT.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+977${p}`} className="flex items-center gap-3 rounded-xl bg-muted/60 px-4 py-3 font-medium hover:bg-secondary">
                      <Phone className="size-4 text-brand-blue" /> {p}
                    </a>
                  </li>
                ))}
                {CONTACT.emails.map((e) => (
                  <li key={e}>
                    <a href={`mailto:${e}`} className="flex items-center gap-3 rounded-xl bg-muted/60 px-4 py-3 font-medium break-all hover:bg-secondary">
                      <Mail className="size-4 shrink-0 text-brand-blue" /> {e}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-brand-navy text-white/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-10 sm:flex-row sm:justify-between">
          <Image src="/brand/qcn-logo-light.png" alt="Qube Cinema Nepal" width={436} height={230} className="h-12 w-auto" />
          <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-white">
                {n.label}
              </a>
            ))}
            <Link href="/app" className="hover:text-white">
              Partner login
            </Link>
          </nav>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs">
          © {CONTACT.company}
        </div>
      </footer>
    </div>
  );
}

function NepalMap() {
  const { west, east, south, north } = MAP_BOUNDS;
  return (
    <figure className="relative rounded-3xl bg-gradient-to-br from-brand-navy to-[#1f3f73] p-4 shadow-xl shadow-black/10 sm:p-6">
      <div className="relative aspect-[1400/763]">
        <Image src="/brand/nepal-map.png" alt="Map of Nepal" fill sizes="(min-width: 1024px) 640px, 100vw" className="object-contain opacity-95" />
        {CITIES.map(([name, lat, lon]) => (
          <span
            key={name}
            title={name}
            className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-blue ring-2 ring-white sm:size-3"
            style={{ left: `${((lon - west) / (east - west)) * 100}%`, top: `${((north - lat) / (north - south)) * 100}%` }}
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-brand-sky/60 [animation-duration:2.5s]" />
          </span>
        ))}
      </div>
      <figcaption className="mt-4 flex items-center justify-between text-sm text-white/80">
        <span>QCN partner cinemas</span>
        <span className="font-display text-lg text-brand-orange">45+ cities</span>
      </figcaption>
    </figure>
  );
}
