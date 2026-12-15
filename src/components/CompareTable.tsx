"use client";

import { useId, useState } from "react";
import { NativeSelect } from "~/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { TextLink } from "~/components/ui/text-link";
import type { CompareMark, CompareRow } from "~/content/compare";
import type { Copy, IconName } from "~/i18n/types";
import type { CompareCell, CompareColumn } from "~/lib/compare";
import { cn } from "~/lib/utils";
import { Icon } from "./Icon";

const markIcons: Record<Exclude<CompareMark, "partial">, IconName> = { yes: "check", no: "minus" };

/** A mark and its words. The icon is decoration; the mark is said in words for screen readers, before the cell's text. */
function MarkGlyph({ mark, label }: { mark: CompareMark; label: string }) {
  return (
    <span
      className={cn(
        "mt-0.5 inline-flex size-4.5 shrink-0 items-center justify-center rounded-full",
        mark === "yes" && "bg-foreground text-background",
        // Half filled: the plan shown has part of it, or only a paid plan has it.
        mark === "partial" &&
          "border-[1.5px] border-foreground bg-[linear-gradient(90deg,var(--foreground)_50%,transparent_50%)]",
        mark === "no" && "text-muted-foreground",
      )}
    >
      {mark !== "partial" && <Icon name={markIcons[mark]} className="size-3" />}
      <span className="sr-only">{label}</span>
    </span>
  );
}

function CellBody({ cell, marks }: { cell: CompareCell; marks: Record<CompareMark, string> }) {
  if (!cell.mark) return <span>{cell.text}</span>;
  return (
    <span className="flex items-start gap-2.5 max-sm:flex-col max-sm:gap-1">
      <MarkGlyph mark={cell.mark} label={marks[cell.mark]} />
      <span className={cn(cell.mark === "no" && "text-muted-foreground")}>{cell.text}</span>
    </span>
  );
}

/** Render every service in the HTML. A reader can narrow the table to two services without a new catalog request. */
export function CompareTable({
  columns,
  rows,
  marks,
  heading,
  sourcesLabel,
  copy: c,
}: {
  columns: CompareColumn[];
  rows: { key: CompareRow; label: string }[];
  marks: Record<CompareMark, string>;
  heading: string;
  sourcesLabel: string;
  copy: Pick<Copy["compare"], "selectService" | "allServices" | "legend" | "legendLabel">;
}) {
  const id = useId();
  const [selected, setSelected] = useState("");
  const visible = columns.filter(({ id }) => !selected || id === "ours" || id === selected);
  // The table's cells wrap and sit at the top, like the plan comparison on the pricing page.
  const cell = cn(
    "h-auto px-4 py-3.5 text-left align-top whitespace-normal",
    selected && "max-sm:px-2 max-sm:wrap-anywhere",
  );
  // The row labels stay put while the services scroll sideways, with a background of their own and a hairline on the right.
  const labelCell = selected
    ? "w-1/4 bg-background"
    : "sticky left-0 z-1 w-40 min-w-40 bg-background shadow-[inset_-1px_0_0_var(--border)] max-sm:w-32 max-sm:min-w-32 max-sm:px-3";
  // Abnormal Mail's column is tinted, so the eye can follow it down the table.
  const oursCell = "bg-indigo-soft/60";
  return (
    <>
      <label className="mt-6 flex flex-wrap items-center gap-3 text-sm/body font-medium">
        {c.selectService}
        <NativeSelect
          size="lg"
          className="w-auto max-w-full"
          value={selected}
          aria-controls={id}
          onChange={(event) => setSelected(event.currentTarget.value)}
        >
          <option value="">{c.allServices}</option>
          {columns
            .filter(({ id }) => id !== "ours")
            .map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
        </NativeSelect>
      </label>
      <div className="mt-4 overflow-hidden rounded-tile border border-border bg-card">
        <Table
          id={id}
          className={cn("table-fixed text-sm/body", !selected && "min-w-260")}
          aria-labelledby="compare-table"
        >
          <TableHeader className="bg-transparent">
            <TableRow className="hover:bg-transparent">
              <TableHead scope="col" className={cn(cell, labelCell)}>
                <span className="sr-only">{heading}</span>
              </TableHead>
              {visible.map((column) => (
                <TableHead
                  scope="col"
                  key={column.id}
                  className={cn(cell, !selected && "w-36", column.id === "ours" && oursCell)}
                >
                  <span className="block text-base font-medium text-foreground">{column.name}</span>
                  <span className="mt-0.5 block text-label/body font-normal text-muted-foreground">{column.plan}</span>
                  {column.id !== "ours" && (
                    <TextLink className="mt-1 text-label/body" href={`#compare-sources-${column.id}`}>
                      {sourcesLabel}
                      <span className="sr-only"> · {column.name}</span>
                    </TextLink>
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ key: row, label }) => (
              <TableRow className="hover:bg-transparent" key={row}>
                <TableHead
                  scope="row"
                  className={cn(cell, labelCell, "text-sm/body font-normal text-muted-foreground")}
                >
                  {label}
                </TableHead>
                {visible.map((column) => (
                  <TableCell
                    key={column.id}
                    className={cn(cell, !selected && "wrap-break-word", column.id === "ours" && oursCell)}
                  >
                    <CellBody cell={column.cells[row]} marks={marks} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-5">
        <h3 className="sr-only">{c.legendLabel}</h3>
        <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm/body text-muted-foreground">
          {(["yes", "partial", "no"] as const).map((mark) => (
            <li className="flex items-start gap-2.5" key={mark}>
              <MarkGlyph mark={mark} label={marks[mark]} />
              <span>{c.legend[mark]}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
