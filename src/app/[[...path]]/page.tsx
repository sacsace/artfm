import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { ArrowUpRight, ArrowLeft, ChevronRight, ChevronDown, ArrowDown } from "lucide-react";
import { indexable, siteOrigin, model, publicContent } from "@/lib/storage";
import { url, pages, steps, searchText, siteName, type Key, type Lang, type Page } from "@/lib/content";
import { Header, Form, Reveal } from "@/components/Interactive";
import { Brand } from "@/components/Brand";
import { ServiceIcon } from "@/components/ServiceIcon";
import Cell from "@/components/Cell";
import { EquipmentPreview, ProjectList, ProjectStory } from "@/components/Projects";
import { CompanyPeople } from "@/components/CompanyPeople";
import { Gallery } from "@/components/Gallery";
import { FactoryMap, MapLinks } from "@/components/FactoryLocation";
import { ServiceList } from "@/components/ServiceList";
import { SitePhoto } from "@/components/SitePhoto";
import { VisitTracker } from "@/components/VisitTracker";
import { clientList } from "@/lib/clients";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ path?: string[] }> };
const load = cache(async (params: Props["params"]) => {
  const parts = (await params).path || [];
  const lang: Lang = parts[0] === "en" ? "en" : "ko";
  const path = lang === "en" || parts[0] === "ko" ? parts.slice(1) : parts;
  const page = (path[0] || "home") as Page;
  const c = publicContent((await model()).published);
  if (page === "gallery" && !c.gallery.length) notFound();
  const service =
    page === "services" && path.length === 2 ? c.services.find((i) => i.id === path[1]) : undefined;
  const equipment = page === "projects" && path.length === 3 && path[1] === "equipment";
  const project = equipment
    ? c.products.find((item) => item.id === path[2])
    : page === "projects" && path.length === 2
      ? c.projects.find((item) => item.id === path[1])
      : undefined;
  // Keep links to the original service working without overriding a saved entry.
  if (
    !service &&
    path.join("/") === "services/robot-integration" &&
    c.services.some((entry) => entry.id === "material-infeed-outfeed")
  ) {
    redirect(url(lang, "/services/material-infeed-outfeed"));
  }
  if (!pages.includes(page) || path[0] === "home" || (path.length > 1 && !service && !project)) notFound();
  return { c, page, service, project, equipment, lang, route: path.length ? "/" + path.join("/") : "" };
});
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { c, page, lang, route, service, project } = await load(params);
  const origin = siteOrigin();
  const { title, description } = searchText(c.seo[page], lang, service ?? project);
  const link = (l: Lang) => origin + url(l, route);
  return {
    title,
    description,
    robots: { index: indexable(), follow: indexable() },
    alternates: origin
      ? { canonical: link(lang), languages: { en: link("en"), ko: link("ko"), "x-default": link("ko") } }
      : undefined,
    openGraph: {
      title,
      description,
      siteName,
      type: "website",
      locale: lang === "ko" ? "ko_KR" : "en_IN",
      alternateLocale: lang === "ko" ? "en_IN" : "ko_KR",
      url: origin ? link(lang) : undefined,
    },
    twitter: { card: "summary", title, description },
  };
}
function Photo({ file, alt, eager = false }: { file: string; alt: string; eager?: boolean }) {
  return (
    <div className="photo">
      <SitePhoto file={file} alt={alt} eager={eager} />
    </div>
  );
}
export default async function Site({ params }: Props) {
  const { c, page, lang, route, service, project, equipment } = await load(params);
  const t = (k: Key) => c.copy[k][lang],
    ko = lang === "ko";
  const href = (path: string) => url(lang, path);
  const nav: Page[] = ["home", "about", "services", "projects"];
  if (c.gallery.length) nav.push("gallery");
  const links = nav.map((p) => [p, t(p)] as [Page, string]);
  const cta = (
    <Link className="btn primary" href={href("/contact")}>
      {t("discuss")}
      <ArrowUpRight size={19} />
    </Link>
  );
  const title = (k: Key) => <h1>{t(k)}</h1>;
  const process = (
    <section className="process block-space">
      <div className="wrap">
        <h2>{t("processTitle")}</h2>
        <ol aria-label={t("process")}>
          {steps.map((step, i) => (
            <li key={step}>
              <b>0{i + 1}</b>
              <h3>{t(step)}</h3>
              <p>{t(`${step}Text`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
  const cards = (
    <Reveal>
      {c.services.map((s) => (
        <Link key={s.id} className="card" href={href("/services/" + s.id)}>
          <div className="flex justify-between items-start">
            <ServiceIcon id={s.id} />
            <ArrowUpRight size={21} strokeWidth={1.6} />
          </div>
          <h3>{s.title[lang]}</h3>
          <p>{s.summary[lang]}</p>
        </Link>
      ))}
    </Reveal>
  );
  const projects = <ProjectList lang={lang} items={c.projects} heading={t("workTitle")} />;
  const clientNames = clientList(c.company.clients[lang]);
  const history = [
    { title: ko ? "인도 법인" : siteName, text: c.company.indiaHistory[lang] },
    { title: ko ? "한국 본사" : "Headquarters in Korea", text: c.company.koreaHistory[lang] },
  ].filter(({ text }) => text.trim());
  const clients = clientNames.length > 0 && (
    <section className="clients wrap block-space" aria-labelledby="clients-title">
      {/* The light grey backdrop on the group artwork starts at #f1f1f1.
          Keep the darker brand colours unchanged when displaying it on white. */}
      <svg className="absolute" aria-hidden="true" width="0" height="0">
        <filter id="logo-paper" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            {(["feFuncR", "feFuncG", "feFuncB"] as const).map((Channel) => (
              <Channel
                key={Channel}
                type="table"
                tableValues="0 .0625 .125 .1875 .25 .3125 .375 .4375 .5 .5625 .625 .6875 .75 .8125 .875 1 1"
              />
            ))}
          </feComponentTransfer>
        </filter>
      </svg>
      <div className="section-head">
        <h2 id="clients-title">{ko ? "주요 고객사" : "Key Clients"}</h2>
        {c.company.clientsNote[lang].trim() && <p>{c.company.clientsNote[lang]}</p>}
      </div>
      <ul>
        {clientNames.map(({ name, logo }) => (
          <li key={name}>
            {logo && c.showClientLogos && (
              <span className="client-mark" aria-hidden="true">
                <Image
                  unoptimized
                  src={"/uploads/" + logo.file}
                  alt=""
                  width={logo.width}
                  height={48}
                  style={{ width: logo.width }}
                />
              </span>
            )}
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
  const details = [
    [ko ? "인도 공장 주소" : "Factory address in India", c.company.address],
    [ko ? "이메일" : "Email", c.company.email],
    [ko ? "전화번호" : "Phone", c.company.phone],
    [ko ? "인증" : "Certifications", c.company.certifications],
  ] as const;
  const facts = (contact = false) =>
    details.slice(0, contact ? 3 : details.length).map(([name, text]) => {
      const value = text[lang].trim();
      if (!value) return null;
      const link =
        text === c.company.email && /^[^\s@]+@[^\s@]+$/.test(value)
          ? "mailto:" + value
          : text === c.company.phone && /^\+?[\d\s()-]+$/.test(value)
            ? "tel:" + value.replace(/[^\d+]/g, "")
            : "";
      return (
        <p className="fact" key={name}>
          <b>{name}</b>
          {link ? <a href={link}>{value}</a> : <span>{value}</span>}
        </p>
      );
    });
  return (
    <>
      <a className="skip" href="#main">
        {ko ? "본문 바로 가기" : "Skip to content"}
      </a>
      <VisitTracker key={"visit-" + lang + route} />
      <Header key={lang + route} lang={lang} path={route} links={links} contact={t("contact")} page={page} />
      <main id="main">
        {page === "home" && (
          <>
            <section className="hero">
              <div className="wrap hero-layout">
                <div className="hero-copy">
                  {title("headline")}
                  <p>{t("intro")}</p>
                  <div className="actions">
                    {cta}
                    <Link
                      className="btn secondary"
                      href={c.services.length ? "#services" : href("/services")}
                    >
                      {t("explore")}
                      <ChevronRight size={17} />
                    </Link>
                  </div>
                </div>
                <Cell lang={lang} />
                <a
                  className="next-section"
                  href={c.services.length ? "#services" : "#workflow"}
                  aria-label={c.services.length ? t("serviceTitle") : t("processTitle")}
                >
                  <ChevronDown size={21} strokeWidth={1.5} />
                </a>
              </div>
            </section>
            {c.services.length > 0 && (
              <ServiceList
                lang={lang}
                services={c.services}
                title={t("serviceTitle")}
                all={t("allServices")}
                discuss={t("discuss")}
              />
            )}
            <div id="workflow">{process}</div>
            <EquipmentPreview items={c.products.slice(0, 3)} lang={lang} heading={t("planning")} />
            {projects}
            {clients}
          </>
        )}
        {page === "about" && (
          <>
            <section className="drawing block-space">
              <div className="wrap split">
                <div>
                  <div className="eyebrow">{siteName}</div>
                  {title("aboutTitle")}
                  <p className="lead">{t("aboutText")}</p>
                  {(c.greeting.visible || c.members.length > 0) && (
                    <div className="company-jumps">
                      {c.greeting.visible && (
                        <a href="#greeting">
                          {t("greetingTitle")} <ArrowDown size={15} aria-hidden />
                        </a>
                      )}
                      {c.members.length > 0 && (
                        <a href="#team">
                          {t("teamTitle")} <ArrowDown size={15} aria-hidden />
                        </a>
                      )}
                    </div>
                  )}
                  {c.products.length > 0 && (
                    <Link className="btn secondary" href={href("/projects#equipment")}>
                      {t("planning")}
                      <ChevronRight size={16} />
                    </Link>
                  )}
                </div>
                <div className="factory-photos">
                  {c.aboutImage && <Photo eager file={c.aboutImage} alt={c.aboutAlt[lang]} />}
                  {c.factoryImage && <Photo eager file={c.factoryImage} alt={c.factoryAlt[lang]} />}
                </div>
              </div>
            </section>
            <CompanyPeople
              lang={lang}
              greeting={c.greeting}
              members={c.members}
              greetingTitle={t("greetingTitle")}
              teamTitle={t("teamTitle")}
            />
            {history.length > 0 && (
              <section className="history wrap block-space" aria-labelledby="history-title">
                <div className="section-head">
                  <h2 id="history-title">{ko ? "회사 연혁" : "Company History"}</h2>
                  <a href="http://www.artfminc.com/index.html" target="_blank" rel="noopener noreferrer">
                    {ko ? "한국 본사 홈페이지" : "Art FM Korea website"}{" "}
                    <ArrowUpRight size={16} aria-hidden />
                  </a>
                </div>
                <div className="timelines">
                  {history.map(({ title, text }) => (
                    <div key={title}>
                      <h3>{title}</h3>
                      <ol>
                        {text
                          .trim()
                          .split(/\n+/)
                          .filter((row) => row.trim())
                          .map((row, i) => {
                            const [, year, event] = row
                              .trim()
                              .match(/^(?:(\d{4}(?:[.-]\d{1,2}){0,2})\s+)?(.+)$/)!;
                            return (
                              <li key={i}>
                                <b>{year}</b>
                                <span>{event}</span>
                              </li>
                            );
                          })}
                      </ol>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {(c.showChennaiMap || details.some(([, v]) => v[lang].trim())) && (
              <section className="wrap block-space">
                <div className={c.showChennaiMap ? "split plant-location" : "plant-location"}>
                  <div>
                    <h2>
                      {c.showChennaiMap
                        ? ko
                          ? "첸나이 공장"
                          : "Chennai Factory"
                        : ko
                          ? "회사 정보"
                          : "Company information"}
                    </h2>
                    {facts()}
                    {c.showChennaiMap && <MapLinks lang={lang} />}
                  </div>
                  {c.showChennaiMap && <FactoryMap lang={lang} />}
                </div>
              </section>
            )}
            {clients}
            {process}
          </>
        )}
        {page === "gallery" && <Gallery lang={lang} heading={t("gallery")} items={c.gallery} />}
        {page === "services" &&
          (service ? (
            <section className="drawing block-space">
              <div className="wrap split">
                <div>
                  <Link className="back" href={href("/services")}>
                    <ArrowLeft size={18} />
                    {t("allServices")}
                  </Link>
                  <ServiceIcon id={service.id} />
                  <h1>{service.title[lang]}</h1>
                  <p className="lead">{service.summary[lang]}</p>
                  <p className="detail">{service.detail[lang]}</p>
                </div>
                {service.image && <Photo eager file={service.image} alt={service.alt[lang]} />}
              </div>
            </section>
          ) : (
            <>
              <section className="drawing block-space">
                <div className="wrap">
                  <div className="eyebrow">{t("capabilities")}</div>
                  {title("serviceTitle")}
                  <p className="lead">{t("serviceIntro")}</p>
                  {c.services.length > 0 && cards}
                </div>
              </section>
              {process}
            </>
          ))}
        {page === "projects" &&
          (project ? (
            <ProjectStory
              lang={lang}
              item={project}
              items={equipment ? c.products : c.projects}
              equipment={equipment}
              heading={equipment ? t("planning") : t("workTitle")}
              discuss={t("discuss")}
            />
          ) : (
            <>
              <section className="drawing project-intro">
                <div className="wrap split">
                  <div>
                    <div className="eyebrow">{siteName}</div>
                    {title("projects")}
                  </div>
                  {(c.projects.length > 0 || c.products.length > 0) && (
                    <p className="lead">{t(c.projects.length ? "projectIntro" : "planText")}</p>
                  )}
                </div>
              </section>
              {projects}
              <ProjectList
                lang={lang}
                items={c.products}
                heading={t("planning")}
                equipment
                description={c.projects.length > 0 ? t("planText") : undefined}
              />
              {process}
            </>
          ))}
        {page === "contact" ? (
          <section className="drawing block-space">
            <div className="wrap split">
              <div>
                <div className="eyebrow">{t("contact")}</div>
                {title("contactTitle")}
                <p className="lead">{t("contactText")}</p>
                {facts(true)}
              </div>
              <Form lang={lang} submit={c.copy.submit} thanks={c.copy.thanks} />
            </div>
            {c.showChennaiMap && (
              <section className="wrap contact-location" aria-labelledby="contact-location-title">
                <div>
                  <h2 id="contact-location-title">{ko ? "첸나이 공장 위치" : "Chennai factory location"}</h2>
                  <MapLinks lang={lang} />
                </div>
                <FactoryMap lang={lang} />
              </section>
            )}
          </section>
        ) : (
          <section className="closing block-space">
            <div className="wrap section-head">
              <div>
                <h2>{t("contactText")}</h2>
              </div>
              {cta}
            </div>
          </section>
        )}
      </main>
      <footer>
        <div className="wrap footer-main">
          <Link href={href("")}>
            <Brand lang={lang} />
          </Link>
          <div className="flex gap-6 flex-wrap">
            {[...nav.slice(1), "contact" as const].map((k) => (
              <Link key={k} href={href("/" + k)}>
                {t(k)}
              </Link>
            ))}
          </div>
        </div>
        <div className="wrap footer-base">
          <small>© {new Date().getFullYear()} Art FM</small>
          <div className="footer-tools">
            <Link href="/admin" prefetch={false}>
              {ko ? "관리자" : "Admin"}
            </Link>
            <a href="https://www.mvsystem.in/" target="_blank" rel="noopener noreferrer">
              {ko ? "업무 시스템 MVS" : "MVS Business System"} <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>
          <span lang="en">
            Developed by{" "}
            <a href="https://www.msventures.in/" target="_blank" rel="noopener noreferrer">
              Minsub Ventures
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}
