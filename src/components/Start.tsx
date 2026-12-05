import { BrandArrow } from "~/components/ui/brand-mark";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { Icon } from "./Icon";

/**
 * "Start here": the four ways in as four cards, two to a row, each one whole a link that deepens under the pointer, with
 * its way in at its foot. The way to the shop also sits at the title's right.
 */
export function Start({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const s = t.start;

  return (
    <section className="j-start-chapter" id="start" aria-labelledby="start-title">
      {/* "how-it-works" was the activation steps section this one replaced; the id keeps its saved links landing here. */}
      <div className="j-container" id="how-it-works">
        <div className="j-start-head">
          <div>
            <h2 className="j-chapter-heading" id="start-title">
              {s.title}
            </h2>
            <p className="j-chapter-intro">
              {s.intro[0]}
              {t.space}
              {s.intro[1]}
            </p>
          </div>
          <a className="j-start-link" href={links.shop}>
            {t.header.buy} <Icon name="arrow" className="size-3.5" />
          </a>
        </div>
        <ul className="j-start-grid" role="list">
          {s.entries.map((entry) => (
            <li className="grid" key={entry.title}>
              <a className="j-start-card" href={links[entry.link]}>
                <div>
                  <h3 className="j-start-title">{entry.title}</h3>
                  <p className="j-start-desc">{entry.description}</p>
                </div>
                <span className="j-start-action inline-flex items-center gap-1.5">
                  {entry.action}
                  {entry.link === "webmail" ? (
                    <BrandArrow className="size-3" />
                  ) : (
                    <Icon name="arrow" className="size-3.5" />
                  )}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
