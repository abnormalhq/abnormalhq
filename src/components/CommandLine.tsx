import { CodeBlock } from "~/components/ui/code-block";
import { CopyButton } from "~/components/ui/copy-button";
import { highlightShell } from "~/lib/highlight";
import { cn } from "~/lib/utils";

/**
 * An install command (Homebrew, apt) on the download page and in the documentation: the registry's CodeBlock, named by
 * its label, with a CopyButton in the corner. The button has no `text`: it copies the <code> beside it, so the command is
 * in the page once. The block scrolls sideways and takes keyboard focus; the prerendered HTML already carries the command
 * and the button, and only the button is a client component. A command is colored as shell on the server; words are not.
 */
export function CommandLine({
  label,
  code,
  copy,
  copied,
  failed,
  wrap,
}: {
  label: string;
  code: string;
  copy: string;
  copied: string;
  /** Said when the browser refuses the clipboard, so the button never does nothing silently. */
  failed: string;
  /** Words rather than a command, such as a prompt: long lines wrap. */
  wrap?: boolean;
}) {
  return (
    <CodeBlock
      className={cn("mt-5", wrap && "[&_pre]:whitespace-pre-wrap [&_pre]:wrap-anywhere")}
      title={label}
      language={wrap ? "text" : "sh"}
      action={<CopyButton label={copy} copiedLabel={copied} failedLabel={failed} />}
    >
      {wrap
        ? code
        : highlightShell(code).map(({ text, className }, index) =>
            className ? (
              <span className={className} key={index}>
                {text}
              </span>
            ) : (
              text
            ),
          )}
    </CodeBlock>
  );
}
