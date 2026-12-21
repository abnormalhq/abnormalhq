"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronRightIcon } from "lucide-react";
import { TextLink } from "~/components/ui/text-link";
import { Button } from "~/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "~/components/ui/collapsible";
import { CopyButton } from "~/components/ui/copy-button";
import { Input } from "~/components/ui/input";
import { InputGroup, InputGroupButton, InputGroupInput } from "~/components/ui/input-group";
import { NativeSelect } from "~/components/ui/native-select";
import { PasswordInput } from "~/components/ui/password-input";
import { localePath } from "~/i18n/paths";
import type { Lang } from "~/storefront/i18n";
import { forgetAddress, recallAddress } from "~/storefront/lib/address";
import { generatePassword, normalizeUsername, passwordProblem, usernameProblem } from "~/storefront/lib/onboard";
import {
  createAccountMailbox,
  deleteAccountMailbox,
  getAccountMailboxes,
  setAccountMailboxPassword,
  setAccountMailboxStatus,
  type AccountMailbox,
  type AccountMailboxGroup,
  type AccountMailboxes,
  ShopApiError,
} from "~/storefront/lib/shop";
import { describeShopError } from "~/storefront/lib/shop-error";
import type { ShopText } from "~/storefront/lib/shop-copy.types";
import { useShopCopy } from "./copy/hooks";
import { cn } from "~/lib/utils";
import { inputActionClass } from "./onboard/AccountRow";
import { MailboxNameInput } from "./MailboxNameInput";
import {
  ShopActions,
  ShopAlert,
  ShopButton,
  ShopField,
  ShopMeta,
  ShopMetaRow,
  ShopOrderCode,
  ShopPanel,
  ShopStatus,
  shopAccountItemClass,
  shopHeadingClass,
  shopHeadingRowClass,
  shopInputClass,
  shopTextClass,
} from "./ShopParts";
import { ShopSeats } from "./ShopSeats";
import { planName, sizeLabel } from "~/storefront/lib/plan-text";
import { LoadingState } from "~/components/ui/spinner";

/** The action open on one mailbox: only one at a time on the page. */
type Open = { mailboxId: string; kind: "password" | "delete" } | { orderId: string; kind: "create" } | null;

/** A password just created or reset by the buyer, available in memory until dismissed. */
interface Created {
  reset: boolean;
  orderId: string;
  email: string;
  password: string;
}

/**
 * "My mailboxes": like Spacemail Manager, lists the mailboxes activated with the buyer's own redeem codes per order, and lets them activate new mailboxes, reset mailbox passwords, suspend / resume and delete directly.
 * The rules all live in mail (src/lib/shop/customer-mailboxes.ts): this only shows its answers and re-reads the list after every change.
 * When the subscription is suspended the whole group is read-only; deleting requires typing the full mailbox address.
 */
export function ShopMailboxManager({
  lang,
  refresh = 0,
  onChanged,
}: {
  lang: Lang;
  /** Changes when something outside the manager changed what it lists (one of the buyer's own domains went live): the list is read again. */
  refresh?: number;
  /** A mailbox was created, changed or deleted: what the domain cards offer as destinations is read again. */
  onChanged?: () => void;
}) {
  const { t, intl } = useShopCopy();
  // undefined: still loading; null: unavailable (logged out or old backend), this block is hidden.
  const [data, setData] = useState<(AccountMailboxes & { readId: number }) | null | undefined>(undefined);
  const lastRequest = useRef(0);
  const [reload, setReload] = useState(0);
  const [refreshingSeats, setRefreshingSeats] = useState<ReadonlySet<string>>(() => new Set());
  const listRequest = useRef<AbortController | null>(null);
  // Why the list could not be read; shown with a retry button, apart from the error of a change (error).
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState<Open>(null);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<Created | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const readId = ++lastRequest.current;
    listRequest.current = controller;
    getAccountMailboxes(controller.signal, lang)
      .then((next) => {
        if (controller.signal.aborted) return;
        setData(next && { ...next, readId });
        setRefreshingSeats(new Set());
        setLoadError("");
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        // Old backends without this endpoint (404) hide this block; other failures show the reason and a retry, over the list read before if there is one.
        if (cause instanceof ShopApiError && cause.status === 404) setData(null);
        else setLoadError(describeShopError(cause, lang, { t, intl }));
      });
    return () => controller.abort();
  }, [lang, reload, refresh, t, intl]);

  // A newly created or reset password is shown only once: ask before a reload or closed tab drops it.
  useEffect(() => {
    if (!created) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [created]);

  /** Ask before hiding a one-time password the buyer has not dismissed yet. */
  function releaseCreated(): boolean {
    if (!created) return true;
    if (!window.confirm(t.mailboxCreatedLeave)) return false;
    setCreated(null);
    return true;
  }

  /**
   * Run one change: on success close the form, show the result and re-read the list; on failure keep the form and show the reason.
   * Creating a mailbox replaces the one-time password panel on success, so it does not ask to hide an earlier password again
   * (opening the create form already did).
   */
  async function act(work: () => Promise<string | void>, options?: { replaceCreated?: boolean }): Promise<boolean> {
    if (busy) return false;
    if (!options?.replaceCreated && !releaseCreated()) return false;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const message = await work();
      if (!mounted.current) return false;
      setOpen(null);
      if (message) setNotice(message);
      setReload((value) => value + 1);
      onChanged?.();
      return true;
    } catch (cause) {
      if (mounted.current) setError(describeShopError(cause, lang, { t, intl }));
      return false;
    } finally {
      if (mounted.current) setBusy(false);
    }
  }

  if (data === null) return null;

  return (
    <ShopPanel>
      <div className={shopHeadingRowClass}>
        <h2 className={shopHeadingClass}>{t.mailboxesTitle}</h2>
        {data?.webmail && (
          <ShopButton variant="outline" render={<a href={data.webmail} target="_blank" rel="noreferrer" />}>
            {t.openWebmail}
            <span aria-hidden="true">↗</span>
          </ShopButton>
        )}
      </div>
      <p className={shopTextClass}>{t.mailboxesHint}</p>
      {loadError && (
        <>
          <ShopAlert className="mt-4">{loadError}</ShopAlert>
          <ShopButton
            type="button"
            variant="outline"
            onClick={() => {
              setLoadError("");
              setReload((value) => value + 1);
            }}
          >
            {t.retry}
          </ShopButton>
        </>
      )}
      {error && <ShopAlert className="mt-4">{error}</ShopAlert>}
      {notice && (
        <p className="mt-4 text-sm/[1.7]" role="status">
          {notice}
        </p>
      )}
      {data === undefined ? (
        !loadError && <LoadingState variant="compact">{t.loading}</LoadingState>
      ) : data.groups.length === 0 ? (
        <p className={shopTextClass}>
          {t.mailboxesEmpty}{" "}
          <TextLink variant="inline" render={<Link href={localePath(lang, "/shop/")} />}>
            {t.mailboxesGoShop}
          </TextLink>
        </p>
      ) : (
        <div className="mt-6">
          {data.groups.map((group) => (
            <MailboxGroup
              key={group.orderId}
              lang={lang}
              group={group}
              readId={data.readId}
              open={open}
              busy={busy}
              refreshingSeats={refreshingSeats.has(group.orderId)}
              created={created?.orderId === group.orderId ? created : null}
              onReload={() => {
                // An older response cannot verify this change. A failed read blocks only the groups waiting for it.
                listRequest.current?.abort();
                setRefreshingSeats((orders) => new Set(orders).add(group.orderId));
                setReload((value) => value + 1);
                // A response may already be queued in React when the charge completes.
                return lastRequest.current;
              }}
              onOpen={(next) => {
                if (next !== null && !releaseCreated()) return;
                setOpen(next);
                setError("");
              }}
              onDismissCreated={() => setCreated(null)}
              onCreate={(input) =>
                act(
                  async () => {
                    const result = await createAccountMailbox({ orderId: group.orderId, ...input }, lang);
                    setCreated({ orderId: group.orderId, email: result.email, password: input.password, reset: false });
                  },
                  { replaceCreated: true },
                )
              }
              onPassword={(mailbox, password) =>
                act(async () => {
                  await setAccountMailboxPassword(mailbox.id, password, lang);
                  setCreated({ orderId: group.orderId, email: mailbox.email, password, reset: true });
                })
              }
              onStatus={(mailbox) =>
                act(async () => {
                  const next = mailbox.status === "active" ? "disabled" : "active";
                  await setAccountMailboxStatus(mailbox.id, next, lang);
                  return next === "active"
                    ? intl("mailboxEnabled", { email: mailbox.email })
                    : intl("mailboxDisabled", { email: mailbox.email });
                })
              }
              onDelete={(mailbox, confirm) =>
                act(async () => {
                  await deleteAccountMailbox(mailbox.id, confirm, lang);
                  return intl("mailboxDeleted", { email: mailbox.email });
                })
              }
            />
          ))}
          <MailServers servers={data.servers} />
        </div>
      )}
    </ShopPanel>
  );
}

function MailboxGroup({
  lang,
  group,
  readId,
  open,
  busy,
  refreshingSeats,
  created,
  onReload,
  onOpen,
  onDismissCreated,
  onCreate,
  onPassword,
  onStatus,
  onDelete,
}: {
  lang: Lang;
  group: AccountMailboxGroup;
  readId: number;
  /** Refresh the list and return the last request started before the change. */
  onReload: () => number;
  open: Open;
  busy: boolean;
  refreshingSeats: boolean;
  created: Created | null;
  onOpen: (next: Open) => void;
  onDismissCreated: () => void;
  onCreate: (input: { domain: string; username: string; password: string }) => Promise<boolean>;
  onPassword: (mailbox: AccountMailbox, password: string) => Promise<boolean>;
  onStatus: (mailbox: AccountMailbox) => Promise<boolean>;
  onDelete: (mailbox: AccountMailbox, confirm: string) => Promise<boolean>;
}) {
  const { t, intl } = useShopCopy();
  const canCreate = !group.locked && group.usesLeft > 0 && group.domains.length > 0;
  const creating = open?.kind === "create" && open.orderId === group.orderId;
  return (
    <div className={shopAccountItemClass}>
      <div className={shopHeadingRowClass}>
        <h3 className="text-md/[1.2]">{planName(group.productName)}</h3>
        <ShopStatus active={!group.locked}>
          {group.locked
            ? t.mailboxesLocked
            : intl("mailboxesUsed", { n: group.mailboxes.length, max: group.mailboxLimit })}
        </ShopStatus>
      </div>
      <ShopMeta>
        <ShopMetaRow label={t.codeTitle}>
          <ShopOrderCode>{group.code}</ShopOrderCode> · {t.statuses[group.codeStatus]}
        </ShopMetaRow>
        <ShopMetaRow label={t.mailboxesLeft}>{intl("mailboxesLeftValue", { n: group.usesLeft })}</ShopMetaRow>
      </ShopMeta>
      {group.locked && <p className={shopTextClass}>{t.mailboxesLockedHint}</p>}
      {/* A seat subscription: seats used, adding seats and removing them at renewal. Absent for every other order and on a backend without seat plans. */}
      {group.seats && (
        <ShopSeats
          lang={lang}
          orderId={group.orderId}
          seats={group.seats}
          readId={readId}
          mailboxes={group.mailboxes}
          locked={group.locked}
          disabled={busy || refreshingSeats}
          onChanged={onReload}
        />
      )}
      {group.mailboxes.length > 0 && (
        <ul className="mt-5 grid gap-3">
          {group.mailboxes.map((mailbox) => (
            <MailboxRow
              key={mailbox.id}
              mailbox={mailbox}
              locked={group.locked}
              leaving={group.seats?.removing.includes(mailbox.id) ?? false}
              open={open && "mailboxId" in open && open.mailboxId === mailbox.id ? open.kind : null}
              busy={busy}
              onOpen={(kind) => onOpen(kind ? { mailboxId: mailbox.id, kind } : null)}
              onPassword={(password) => onPassword(mailbox, password)}
              onStatus={() => onStatus(mailbox)}
              onDelete={(confirm) => onDelete(mailbox, confirm)}
            />
          ))}
        </ul>
      )}
      {created && (
        <div className="mt-5 rounded-control border border-border p-4" role="status">
          <p className="text-sm/[1.7]">
            {intl(created.reset ? "mailboxPasswordSaved" : "mailboxCreated", { email: created.email })}
          </p>
          <InputGroup size="lg" className="mt-3 max-w-105">
            <InputGroupInput readOnly value={created.password} aria-label={t.mailboxCreatedPassword} />
            <CopyButton
              size="sm"
              className={cn(inputActionClass, "mr-1")}
              text={created.password}
              label={t.mailboxCopy}
              copiedLabel={t.mailboxCopied}
              failedLabel={t.copyFailedShort}
            >
              {t.mailboxCopy}
            </CopyButton>
          </InputGroup>
          <p className="mt-2 text-label/[1.6] text-muted-foreground">{t.mailboxCreatedOnce}</p>
          <ShopActions>
            <ShopButton type="button" variant="outline" onClick={onDismissCreated}>
              {t.mailboxCreatedDismiss}
            </ShopButton>
          </ShopActions>
        </div>
      )}
      {canCreate &&
        (creating ? (
          <CreateMailboxForm domains={group.domains} busy={busy} onCancel={() => onOpen(null)} onSubmit={onCreate} />
        ) : (
          <ShopActions>
            <ShopButton
              type="button"
              disabled={busy}
              onClick={() => onOpen({ orderId: group.orderId, kind: "create" })}
            >
              {t.mailboxCreate}
            </ShopButton>
          </ShopActions>
        ))}
    </div>
  );
}

function usage(t: ShopText["t"], mailbox: AccountMailbox): string {
  if (mailbox.usageMb === null) return t.mailboxUsageUnknown;
  if (mailbox.quotaMb === null || mailbox.quotaMb === 0) return sizeLabel(mailbox.usageMb);
  return `${sizeLabel(mailbox.usageMb)} / ${sizeLabel(mailbox.quotaMb)}`;
}

function MailboxRow({
  mailbox,
  locked,
  leaving,
  open,
  busy,
  onOpen,
  onPassword,
  onStatus,
  onDelete,
}: {
  mailbox: AccountMailbox;
  locked: boolean;
  /** Chosen to go with a seat removal scheduled for the next renewal. */
  leaving: boolean;
  open: "password" | "delete" | null;
  busy: boolean;
  onOpen: (kind: "password" | "delete" | null) => void;
  onPassword: (password: string) => Promise<boolean>;
  onStatus: () => Promise<boolean>;
  onDelete: (confirm: string) => Promise<boolean>;
}) {
  const { t, intl } = useShopCopy();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [problem, setProblem] = useState("");
  const passwordInput = useRef<HTMLInputElement>(null);
  const id = `mailbox-${mailbox.id}`;

  function close() {
    setPassword("");
    setConfirm("");
    setProblem("");
    setShow(false);
    onOpen(null);
  }

  return (
    <li className="rounded-control border border-border px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-sm/normal wrap-anywhere">{mailbox.email}</p>
          <p className="mt-0.5 text-label/[1.6] text-muted-foreground">
            {mailbox.status === "active" ? t.mailboxActive : t.mailboxInactive} · {usage(t, mailbox)}
            {leaving && ` · ${t.mailboxLeaving}`}
          </p>
        </div>
        {!locked && open === null && (
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={intl("mailboxActions", { email: mailbox.email })}
          >
            <Button size="sm" variant="outline" type="button" disabled={busy} onClick={() => onOpen("password")}>
              {t.mailboxResetPassword}
            </Button>
            <Button size="sm" variant="outline" type="button" disabled={busy} onClick={() => void onStatus()}>
              {mailbox.status === "active" ? t.mailboxDisable : t.mailboxEnable}
            </Button>
            <Button size="sm" variant="outline" type="button" disabled={busy} onClick={() => onOpen("delete")}>
              {t.mailboxDelete}
            </Button>
          </div>
        )}
      </div>
      {open === "password" && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (passwordProblem(password)) {
              setProblem(t.mailboxPasswordRule);
              // Focus goes back to the field, which reads out its error.
              passwordInput.current?.focus();
              return;
            }
            setProblem("");
            void onPassword(password).then((ok) => ok && close());
          }}
        >
          <ShopField
            htmlFor={`${id}-password`}
            label={t.mailboxNewPassword}
            hint={problem || t.mailboxPasswordRule}
            hintId={`${id}-password-hint`}
            invalid={problem !== ""}
          >
            <PasswordInput
              size="lg"
              className="max-w-105"
              toggle="text"
              showLabel={t.mailboxShow}
              hideLabel={t.mailboxHide}
              visible={show}
              onVisibleChange={setShow}
              actions={
                <InputGroupButton
                  className={inputActionClass}
                  onClick={() => {
                    setPassword(generatePassword());
                    setShow(true);
                  }}
                >
                  {t.mailboxGenerate}
                </InputGroupButton>
              }
              ref={passwordInput}
              id={`${id}-password`}
              autoComplete="new-password"
              required
              maxLength={128}
              aria-invalid={problem ? true : undefined}
              aria-describedby={`${id}-password-hint`}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={busy}
            />
          </ShopField>
          <p className="text-label/[1.6] text-muted-foreground">{t.mailboxPasswordEffect}</p>
          <ShopActions>
            <ShopButton type="submit" disabled={busy}>
              {busy ? t.passwordSaving : t.mailboxSavePassword}
            </ShopButton>
            <ShopButton variant="outline" type="button" disabled={busy} onClick={close}>
              {t.passwordCancel}
            </ShopButton>
          </ShopActions>
        </form>
      )}
      {open === "delete" && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void onDelete(confirm).then((ok) => ok && close());
          }}
        >
          <p className="mt-4 text-sm/[1.7] text-destructive">
            {intl("mailboxDeleteWarning", { email: mailbox.email })}
          </p>
          <ShopField htmlFor={`${id}-confirm`} label={intl("mailboxDeleteConfirm", { email: mailbox.email })}>
            <Input
              className={cn(shopInputClass, "max-w-105 font-mono")}
              id={`${id}-confirm`}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              disabled={busy}
            />
          </ShopField>
          <ShopActions>
            <ShopButton
              type="submit"
              variant="destructive"
              disabled={busy || confirm.trim().toLowerCase() !== mailbox.email}
            >
              {busy ? t.mailboxDeleting : t.mailboxDeleteButton}
            </ShopButton>
            <ShopButton variant="outline" type="button" disabled={busy} onClick={close}>
              {t.passwordCancel}
            </ShopButton>
          </ShopActions>
        </form>
      )}
    </li>
  );
}

function CreateMailboxForm({
  domains,
  busy,
  onCancel,
  onSubmit,
}: {
  domains: string[];
  busy: boolean;
  onCancel: () => void;
  onSubmit: (input: { domain: string; username: string; password: string }) => Promise<boolean>;
}) {
  const { t } = useShopCopy();
  // The address picked in the address check before buying, when this order can create it (src/storefront/lib/address.ts).
  // The form only opens on a click, in the browser, so reading the tab's storage here cannot differ from a prerender.
  const [carried] = useState(() => {
    const address = recallAddress();
    return address && domains.includes(address.domain) ? address : null;
  });
  const [domain, setDomain] = useState(carried?.domain ?? domains[0] ?? "");
  const [username, setUsername] = useState(carried?.username ?? "");
  const [password, setPassword] = useState(() => generatePassword());
  const [show, setShow] = useState(true);
  const [problem, setProblem] = useState<{ field: "username" | "password"; message: string } | null>(null);
  const usernameInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);

  return (
    <form
      className="mt-5"
      onSubmit={(event) => {
        event.preventDefault();
        const name = normalizeUsername(username);
        // Focus goes back to the field at fault, which reads out its error.
        if (usernameProblem(name)) {
          setProblem({ field: "username", message: t.mailboxUsernameRule });
          usernameInput.current?.focus();
          return;
        }
        if (passwordProblem(password)) {
          setProblem({ field: "password", message: t.mailboxPasswordRule });
          passwordInput.current?.focus();
          return;
        }
        setProblem(null);
        // Once the carried address exists as a mailbox it has done its job.
        void onSubmit({ domain, username: name, password }).then((created) => {
          if (created && carried && name === carried.username && domain === carried.domain) forgetAddress();
        });
      }}
    >
      {domains.length > 1 && (
        <ShopField htmlFor="mailbox-create-domain" label={t.mailboxDomain}>
          <NativeSelect
            className={cn(shopInputClass, "max-w-105 cursor-pointer")}
            id="mailbox-create-domain"
            value={domain}
            onChange={(event) => setDomain(event.currentTarget.value)}
            disabled={busy}
          >
            {domains.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </NativeSelect>
        </ShopField>
      )}
      <ShopField
        htmlFor="mailbox-create-username"
        label={t.mailboxUsername}
        hint={problem?.field === "username" ? problem.message : t.mailboxUsernameRule}
        hintId="mailbox-create-username-hint"
        invalid={problem?.field === "username"}
      >
        <MailboxNameInput
          domain={domain}
          groupClassName="max-w-105"
          ref={usernameInput}
          id="mailbox-create-username"
          autoComplete="off"
          required
          maxLength={64}
          aria-invalid={problem?.field === "username" ? true : undefined}
          aria-describedby="mailbox-create-username-hint"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          disabled={busy}
        />
      </ShopField>
      <ShopField
        htmlFor="mailbox-create-password"
        label={t.mailboxPassword}
        hint={problem?.field === "password" ? problem.message : t.mailboxPasswordRule}
        hintId="mailbox-create-password-hint"
        invalid={problem?.field === "password"}
      >
        <PasswordInput
          size="lg"
          className="max-w-105"
          toggle="text"
          showLabel={t.mailboxShow}
          hideLabel={t.mailboxHide}
          visible={show}
          onVisibleChange={setShow}
          actions={
            <InputGroupButton className={inputActionClass} onClick={() => setPassword(generatePassword())}>
              {t.mailboxGenerate}
            </InputGroupButton>
          }
          ref={passwordInput}
          id="mailbox-create-password"
          autoComplete="new-password"
          required
          maxLength={128}
          aria-invalid={problem?.field === "password" ? true : undefined}
          aria-describedby="mailbox-create-password-hint"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={busy}
        />
      </ShopField>
      <ShopActions>
        <ShopButton type="submit" disabled={busy}>
          {busy ? t.mailboxCreating : t.mailboxCreateSubmit}
        </ShopButton>
        <ShopButton variant="outline" type="button" disabled={busy} onClick={onCancel}>
          {t.passwordCancel}
        </ShopButton>
      </ShopActions>
    </form>
  );
}

/** Incoming and outgoing servers to enter in a mail client: listed per domain, collapsed at the end. */
function MailServers({ servers }: { servers: AccountMailboxes["servers"] }) {
  const { t, intl } = useShopCopy();
  const entries = Object.entries(servers).filter(([, value]) => value.imap || value.smtp);
  if (entries.length === 0) return null;
  const security = (value: string) => (value === "tls" ? "SSL/TLS" : value === "starttls" ? "STARTTLS" : value);
  return (
    <Collapsible className="group/servers mt-6 border-t border-border pt-5">
      <CollapsibleTrigger className="inline-flex cursor-pointer items-center gap-1.5 text-sm/[1.7]">
        <ChevronRightIcon
          className="size-3.5 transition-transform duration-150 group-data-open/servers:rotate-90"
          aria-hidden="true"
        />
        {t.mailServersTitle}
      </CollapsibleTrigger>
      <CollapsibleContent>
        {entries.map(([domain, { imap, smtp }]) => (
          <ShopMeta key={domain}>
            <ShopMetaRow label={domain}>
              {imap && (
                <span className="block">
                  {intl("mailServerLine", {
                    kind: "IMAP",
                    host: imap.host,
                    port: imap.port,
                    security: security(imap.security),
                  })}
                </span>
              )}
              {smtp && (
                <span className="block">
                  {intl("mailServerLine", {
                    kind: "SMTP",
                    host: smtp.host,
                    port: smtp.port,
                    security: security(smtp.security),
                  })}
                </span>
              )}
            </ShopMetaRow>
          </ShopMeta>
        ))}
        <p className={shopTextClass}>{t.mailServersHint}</p>
      </CollapsibleContent>
    </Collapsible>
  );
}
