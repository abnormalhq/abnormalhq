import type { TextBlock } from "~/content/help/types";
import type { ReactNode } from "react";
import { TextLink } from "~/components/ui/text-link";

/** The two markup forms in copy: **bold** and [text](link). */
const TOKEN = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

interface Props {
  text: string;
  /** Language root prepended to site-relative paths (no protocol, not mailto:, not starting with #), e.g. / or /en/. */
  base?: string;
  /** Draw the links as the registry's inline TextLink; leave it off where the surrounding styles (Prose) draw them. */
  inlineLinks?: boolean;
}

function resolve(href: string, base: string): string {
  return /^(https?:|mailto:|#)/.test(href) ? href : `${base}${href}`;
}

/** Renders one line of marked-up copy as text, <strong> and <a>; external links open in a new tab so readers stay in the guide. */
export function RichText({ text, base = "/", inlineLinks = false }: Props) {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const index = match.index;
    if (index > last) nodes.push(text.slice(last, index));
    const [token, bold, label, href] = match;
    if (bold !== undefined) {
      nodes.push(<strong key={index}>{bold}</strong>);
    } else {
      const external = /^https?:/.test(href!);
      const link = {
        href: resolve(href!, base),
        target: external ? "_blank" : undefined,
        rel: external ? "noopener noreferrer" : undefined,
      };
      nodes.push(
        inlineLinks ? (
          <TextLink variant="inline" key={index} {...link}>
            {label}
          </TextLink>
        ) : (
          <a key={index} {...link}>
            {label}
          </a>
        ),
      );
    }
    last = index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

/** A paragraph or list shared by help articles and the mailbox setup guide. */
export function RichTextBlock({ block, base }: { block: TextBlock; base: string }) {
  if ("p" in block) {
    return (
      <p>
        <RichText text={block.p} base={base} />
      </p>
    );
  }
  const items = "ol" in block ? block.ol : block.ul;
  const List = "ol" in block ? "ol" : "ul";
  return (
    <List>
      {items.map((item, index) => (
        <li key={index}>
          <RichText text={item} base={base} />
        </li>
      ))}
    </List>
  );
}
