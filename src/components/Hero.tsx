import { ArrowRightIcon, FileIcon, InboxIcon, MousePointer2Icon, SendIcon, StarIcon } from "lucide-react";
import { ProductMark } from "~/components/ui/brand-mark";
import { Button } from "~/components/ui/button";
import { HeroTitle } from "~/components/ui/section-heading";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { cn } from "~/lib/utils";
import { Coast } from "./Coast";
import { DayNight } from "./DayNight";
import { HeroTrial } from "./HeroTrial";
import { columnClass, displayTitleClass, postLinkClass, sectionLeadClass } from "./site-classes";

const actionClass = "px-5 font-semibold max-sm:flex-auto max-sm:px-2 max-sm:text-sm";

/** The three examples, each with the color its tile keeps in every window. */
const tileClasses = ["bg-highlight text-highlight-foreground", "bg-category-blue", "bg-category-green"];

function IdentityTile({ marks, index }: { marks: readonly string[]; index: number }) {
  return (
    <span
      className={cn(
        // abnormal-allow: the letter on a category color stays white in both themes, as the two sides of the coast do.
        "daylight grid size-7 shrink-0 place-items-center rounded-chip text-label font-bold text-white",
        tileClasses[index],
      )}
    >
      {marks[index]}
    </span>
  );
}

const senderClasses = ["bg-category-red", "bg-category-gray", "bg-category-purple", "bg-category-teal"];

function SenderAvatar({ name, index, className }: { name: string; index: number; className?: string }) {
  return (
    <span
      className={cn(
        // abnormal-allow: the initial on a category color stays white in both themes, too.
        "grid size-9 place-items-center rounded-full font-bold text-white",
        senderClasses[index],
        className,
      )}
    >
      {name[0]}
    </span>
  );
}

const windowClass =
  "mx-auto grid h-108 w-[min(70rem,100%-2*var(--gutter))] overflow-hidden rounded-tile text-sm shadow-(--window-shadow) max-sm:h-96";
const itemClass = "flex items-center gap-2.5 rounded-control px-2.5 py-1.5 font-semibold";
const openItemClass = "bg-card text-foreground shadow-card";

/** The studio's mailbox, on the day side. */
function StudioMail({ lang }: { lang: Lang }) {
  const { products } = getCopy(lang).t;
  const { scene, examples } = products;
  const address = examples[0]!.address;
  const [letter] = scene.messages;
  return (
    <div className={`${windowClass} bg-canvas sm:grid-cols-[17rem_1fr] lg:grid-cols-[11.5rem_19.5rem_1fr]`}>
      <div className="px-3.5 py-4.5 max-lg:hidden">
        <p className="mb-4 flex items-center gap-2.5 px-1 text-md font-bold">
          <ProductMark product="mail" className="size-6" />
          {scene.mail.title}
        </p>
        <ul className="grid gap-1">
          {(
            [
              [InboxIcon, scene.mail.inbox],
              [StarIcon, scene.mail.starred],
              [FileIcon, scene.mail.drafts],
              [SendIcon, scene.mail.sent],
            ] as const
          ).map(([Icon, label], index) => (
            <li key={label} className={`${itemClass} ${index === 0 ? openItemClass : "text-muted-foreground"}`}>
              <Icon className="size-4.5" />
              {label}
              {index === 0 && <span className="ml-auto">{scene.messages.length}</span>}
            </li>
          ))}
        </ul>
        <ul className="mt-5 grid gap-1">
          {examples.map(({ role }, index) => (
            <li key={role} className={`${itemClass} ${index === 0 ? openItemClass : "text-muted-foreground"}`}>
              <IdentityTile marks={scene.marks} index={index} />
              {role}
            </li>
          ))}
        </ul>
      </div>
      <div className="px-2.5 py-4">
        <p className="mb-3 px-2 text-xl font-bold">{scene.mail.inbox}</p>
        <ul>
          {scene.messages.map(({ from, time, subject }, index) => (
            <li
              key={subject}
              className={`grid grid-cols-[auto_1fr_auto] items-center gap-x-3 rounded-control p-2.5 ${index === 0 ? openItemClass : ""}`}
            >
              <SenderAvatar name={from} index={index} className="row-span-2" />
              <span className="truncate font-bold">{from}</span>
              <span className="text-xs text-muted-foreground">{time}</span>
              <span className="col-span-2 truncate text-muted-foreground">{subject}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="my-2 mr-2 rounded-control bg-card px-8.5 py-7 shadow-sheet max-sm:hidden">
        <p className="text-2xl font-bold">{letter!.subject}</p>
        <div className="mt-4 mb-4.5 flex items-center gap-3">
          <SenderAvatar name={letter!.from} index={0} />
          <span className="leading-snug">
            <span className="block font-bold">{letter!.from}</span>
            <span className="text-xs text-muted-foreground">{scene.letter.to.replace("{address}", address)}</span>
          </span>
        </div>
        {scene.letter.body.map((paragraph) => (
          <p key={paragraph} className="mt-3 max-w-xl leading-relaxed">
            {paragraph}
          </p>
        ))}
        <div className="mt-6 flex items-center gap-2.5 rounded-control border border-border p-2 pl-3 text-muted-foreground">
          <IdentityTile marks={scene.marks} index={0} />
          {address}
          <span className="ml-auto rounded-button bg-highlight px-4 py-1.5 font-bold text-highlight-foreground">
            {scene.mail.reply}
          </span>
        </div>
      </div>
    </div>
  );
}

/** The personal identity's browser, on the night side. Its list is on the right, where the line leaves it in view. */
function PersonalBrowser({ lang }: { lang: Lang }) {
  const { products } = getCopy(lang).t;
  const { scene, examples } = products;
  const [, personal] = examples;
  return (
    <div className={`${windowClass} bg-(--night-window) sm:grid-cols-[1fr_18rem]`}>
      <div className="daylight m-2 grid grid-rows-[auto_9.5rem_1fr] overflow-hidden rounded-control bg-card text-foreground sm:mr-0">
        <div className="flex items-center gap-2.5 bg-muted px-3 py-2">
          <span className="flex-1 truncate rounded-chip bg-card px-3 py-1 text-label text-muted-foreground">
            {personal!.page}
          </span>
          <IdentityTile marks={scene.marks} index={1} />
        </div>
        <div className="relative overflow-hidden">
          <Coast time="day" wideOnly className="origin-[96%_0%] scale-180 max-sm:origin-[92%_78%]" />
        </div>
        <div className="px-6 py-4 text-right">
          <p className="mb-2.5 text-xl font-bold">{scene.page.title}</p>
          <ul>
            {scene.page.rows.map(([name, hours]) => (
              <li key={name} className="flex justify-end gap-4.5 border-t border-border py-2">
                <span className="text-muted-foreground">{name}</span>
                {hours}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="px-3.5 py-5 max-sm:hidden">
        <p className="mb-4 flex items-center gap-2.5 px-2 text-md font-bold">
          <ProductMark product="doppel" className="size-6" />
          Doppel
        </p>
        <ul className="grid gap-1">
          {examples.map(({ role }, index) => (
            <li
              key={role}
              className={`flex items-center gap-3 rounded-control p-2.5 ${index === 1 ? "bg-control" : ""}`}
            >
              <IdentityTile marks={scene.marks} index={index} />
              <span className="leading-snug">
                <span className="block font-semibold">{role}</span>
                <span className="text-xs text-muted-foreground">{scene.tasks[index]}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** One side of the first screen. Both sides hold the same words at the same size, so the line cuts through single letters. */
function Side({ lang, time }: { lang: Lang; time: "day" | "night" }) {
  const { t } = getCopy(lang);
  const { products } = t;
  const night = time === "night";
  const example = products.examples[night ? 1 : 0]!;
  return (
    <div className="relative h-full" aria-hidden={night} inert={night}>
      <Coast time={time} priority />
      <div className="relative pt-[calc(var(--masthead-height)+clamp(1.5rem,3vw,2.5rem))] pb-24 max-sm:pb-16">
        <HeroTitle
          id={night ? undefined : "hero-title"}
          render={night ? <p /> : undefined}
          className="px-(--gutter) text-center text-[clamp(2.5rem,5.6vw,5.25rem)] font-bold sm:whitespace-nowrap [&:lang(zh)]:text-[clamp(2.1rem,7.4vw,6.75rem)] [&:lang(zh)]:[font-feature-settings:'halt'] max-sm:[&:lang(zh)]:text-[10.6vw]"
        >
          <span className="inline-block">{products.titleLines[0]}</span>
          {t.space}
          <span className="inline-block">{products.titleLines[1]}</span>
        </HeroTitle>
        <p className="mx-auto mt-3 max-w-4xl px-(--gutter) text-center text-lead font-medium">{products.scene.lead}</p>
        <div className="mx-auto mt-[clamp(1.75rem,3.5vw,3rem)] mb-4.5 flex h-8 w-[min(70rem,100%-2*var(--gutter))] items-center gap-2.5 text-md font-bold">
          {night ? (
            <>
              <span className="ml-auto">{example.role}</span>
              <IdentityTile marks={products.scene.marks} index={1} />
            </>
          ) : (
            <>
              <IdentityTile marks={products.scene.marks} index={0} />
              {example.role}
            </>
          )}
        </div>
        {night ? (
          <PersonalBrowser lang={lang} />
        ) : (
          <div role="img" aria-label={products.scene.label}>
            <StudioMail lang={lang} />
          </div>
        )}
      </div>
    </div>
  );
}

export function Hero({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  return (
    <section id="products" className="-mt-(--masthead-height)" aria-labelledby="hero-title">
      <DayNight
        label={t.products.scene.slider}
        day={
          <div className="daylight text-foreground">
            <Side lang={lang} time="day" />
          </div>
        }
        night={<Side lang={lang} time="night" />}
      />
      <div className={`${columnClass} flex flex-wrap items-start justify-between gap-x-12 gap-y-6 pt-10`}>
        <p className="max-w-2xl text-lead/relaxed">{t.products.items.map((item) => item.description).join(t.space)}</p>
        <div>
          <MailActions lang={lang} />
        </div>
      </div>
    </section>
  );
}

/** Buying a mailbox or trying the sample one, with the trial's terms while the shop offers a trial. */
function MailActions({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const mail = t.hero.mail;
  return (
    <>
      <div className="flex flex-wrap gap-3 max-[30rem]:gap-2">
        <Button size="cta" className={actionClass} render={<a href={links.shop} />}>
          {mail.buy} <ArrowRightIcon aria-hidden="true" />
        </Button>
        <Button
          size="cta"
          variant="outline"
          className={actionClass}
          render={<a href={links.demo} target="_blank" rel="noopener" />}
        >
          <MousePointer2Icon aria-hidden="true" /> {mail.explore}
        </Button>
      </div>
      <HeroTrial
        lang={lang}
        copy={{ fact: mail.fact, action: mail.trialAction, defaultSize: t.pricing.trial.defaultSize }}
        register={links.register}
      />
    </>
  );
}

/** Mail on the home page, over the tour. */
export function MailIntro({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  return (
    <div className={`${columnClass} pt-[clamp(4.5rem,8vw,7.5rem)] pb-8`} id="mail">
      <ProductMark product="mail" className="mb-5 size-11" />
      <h2 className={displayTitleClass}>
        {t.features.homeTitle[0]}
        {t.space}
        <span className="block">{t.features.homeTitle[1]}</span>
      </h2>
      <p className={sectionLeadClass}>{t.features.intro.join(t.space)}</p>
      <a className={`${postLinkClass} mt-5`} href={links.mail}>
        {t.products.items[0]!.action} <ArrowRightIcon aria-hidden="true" />
      </a>
    </div>
  );
}

/** The top of Mail's own page: the coast by day, as Doppel's is by night. The tour's window stands over its lower edge. */
export function MailHeader({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  const mail = t.hero.mail;
  return (
    <header className="daylight relative -mt-(--masthead-height) mb-[clamp(-20rem,-24vw,-7rem)] text-center text-foreground">
      <Coast time="day" priority />
      <div className="relative px-(--gutter) pt-[calc(var(--masthead-height)+clamp(2rem,4.5vw,4rem))] pb-[clamp(11rem,34vw,30rem)]">
        <ProductMark product="mail" className="mx-auto mb-5 size-11" />
        <HeroTitle className="font-bold">{mail.titleLines.join(t.space)}</HeroTitle>
        <p className="mx-auto mt-4 max-w-2xl text-lead font-medium">{mail.description}</p>
        <div className="mt-7 grid justify-items-center">
          <MailActions lang={lang} />
        </div>
      </div>
    </header>
  );
}
