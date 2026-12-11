import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Archive, Check, ChevronDown, ChevronUp, RefreshCw, Reply, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteMessage,
  loadMessages,
  setMessageStatus,
  type ContactMessage,
} from "@/lib/admin-data";
import { TechLabel } from "@/components/store/Brand";

type Filter = "all" | "new" | "read" | "archived";
type Tone = "primary" | "neutral" | "muted" | "danger";

const filters: Filter[] = ["all", "new", "read", "archived"];

const statusTone: Record<ContactMessage["status"], string> = {
  new: "border-cyan/50 bg-cyan/10 text-cyan",
  read: "border-slate-300 bg-slate-100 text-slate-800",
  archived: "border-slate-300 text-slate-500",
};

const CLAMP_CHARS = 280;

const actionClass =
  "inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition";

const toneClass: Record<Tone, string> = {
  primary: "border-cyan/40 bg-cyan/10 text-cyan hover:bg-cyan/15",
  neutral: "border-slate-300 bg-white text-slate-700 hover:border-cyan/50 hover:text-cyan",
  muted: "border-slate-300 bg-white text-slate-500 hover:border-slate-400",
  danger: "border-signal/50 bg-signal/5 text-signal hover:bg-signal/10",
};

const filterClass = (active: boolean) =>
  `inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition ${
    active
      ? "border-cyan/40 bg-cyan/10 text-cyan"
      : "border-transparent text-slate-500 hover:border-slate-200 hover:text-slate-900"
  }`;

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

function errorText(error: unknown) {
  return error instanceof Error && error.message ? error.message : "Something went wrong.";
}

function ActionButton({
  tone,
  onClick,
  children,
}: {
  tone: Tone;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} className={`${actionClass} ${toneClass[tone]}`}>
      {children}
    </button>
  );
}

type RowProps = {
  message: ContactMessage;
  onStatus: (status: ContactMessage["status"]) => Promise<void>;
  onDelete: () => Promise<void>;
};

function MessageRow({ message, onStatus, onDelete }: RowProps) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const long = message.message.length > CLAMP_CHARS || message.message.split("\n").length > 4;
  const body =
    long && !open ? `${message.message.slice(0, CLAMP_CHARS).trimEnd()}…` : message.message;
  const replyHref = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;

  function act(action: () => Promise<void>) {
    setConfirming(false);
    void action();
  }

  return (
    <article className="border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
            {formatDate(message.created_at)}
          </span>
          <h3 className="mt-2 font-display text-xl leading-tight">{message.name}</h3>
          <p className="mt-1 text-[12.5px] text-slate-600">
            <a href={`mailto:${message.email}`} className="hover:text-cyan hover:underline">
              {message.email}
            </a>
            {message.phone ? ` · ${message.phone}` : ""}
          </p>
          <p className="mt-1.5 text-[13px] leading-snug text-slate-700">{message.subject}</p>
        </div>
        <span
          className={`border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${statusTone[message.status]}`}
        >
          {message.status}
        </span>
      </div>

      <p className="mt-3 whitespace-pre-line border-l border-slate-200 pl-3 text-[12.5px] leading-relaxed text-slate-600">
        {body}
      </p>

      {long && (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="mt-2 inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-cyan transition hover:text-cyan/70"
        >
          {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          {open ? "Show less" : "Show more"}
        </button>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <a href={replyHref} className={`${actionClass} ${toneClass.neutral}`}>
          <Reply className="h-3 w-3" /> Reply
        </a>
        {message.status !== "read" && (
          <ActionButton tone="primary" onClick={() => act(() => onStatus("read"))}>
            <Check className="h-3 w-3" /> Mark read
          </ActionButton>
        )}
        {message.status !== "archived" && (
          <ActionButton tone="neutral" onClick={() => act(() => onStatus("archived"))}>
            <Archive className="h-3 w-3" /> Archive
          </ActionButton>
        )}
        <ActionButton
          tone={confirming ? "danger" : "muted"}
          onClick={() => (confirming ? act(onDelete) : setConfirming(true))}
        >
          <Trash2 className="h-3 w-3" /> {confirming ? "Confirm delete" : "Delete"}
        </ActionButton>
        {confirming && (
          <ActionButton tone="muted" onClick={() => setConfirming(false)}>
            Cancel
          </ActionButton>
        )}
      </div>
    </article>
  );
}

export function Messages() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setMessages(await loadMessages());
      setError(null);
    } catch (loadError) {
      setError(errorText(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo<Record<Filter, number>>(() => {
    const count = (status: Filter) => messages.filter((row) => row.status === status).length;
    return {
      all: messages.length,
      new: count("new"),
      read: count("read"),
      archived: count("archived"),
    };
  }, [messages]);

  const visible = messages.filter((row) => filter === "all" || row.status === filter);

  async function updateStatus(message: ContactMessage, status: ContactMessage["status"]) {
    const previous = messages;
    setMessages((rows) => rows.map((row) => (row.id === message.id ? { ...row, status } : row)));
    try {
      await setMessageStatus(message.id, status);
      toast.success(status === "read" ? "Message marked as read." : "Message archived.");
    } catch (updateError) {
      setMessages(previous);
      toast.error(errorText(updateError));
    }
  }

  async function remove(message: ContactMessage) {
    const previous = messages;
    setMessages((rows) => rows.filter((row) => row.id !== message.id));
    try {
      await deleteMessage(message.id);
      toast.success("Message deleted.");
    } catch (deleteError) {
      setMessages(previous);
      toast.error(errorText(deleteError));
    }
  }

  return (
    <div className="mt-6 border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <TechLabel>Messages</TechLabel>
          <p className="mt-2 max-w-xl text-sm text-slate-500">
            Enquiries from the contact form. Reply by email, then mark read or archived.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="btn-ghost inline-flex items-center gap-2"
          aria-label="Refresh messages"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-600">
          {counts.all} total
        </span>
        <span className="border border-cyan/50 bg-cyan/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan">
          {counts.new} unread
        </span>
        <span className="border border-slate-300 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
          {counts.archived} archived
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1 border-b border-slate-200 pb-2">
        {filters.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            aria-pressed={filter === option}
            className={filterClass(filter === option)}
          >
            {option} <span className="text-slate-400">{counts[option]}</span>
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-4 border border-signal/40 bg-signal/5 px-3 py-2 text-[12.5px] text-signal">
          Could not load messages: {error}
        </p>
      )}

      {!error && visible.length === 0 && (
        <p className="mt-5 border border-slate-200 bg-slate-50 px-4 py-6 text-center text-[13px] text-slate-500">
          {loading
            ? "Loading messages…"
            : counts.all === 0
              ? "No messages yet. Enquiries from the contact form appear here."
              : "No messages in this view."}
        </p>
      )}

      <div className="mt-4 space-y-3">
        {visible.map((message) => (
          <MessageRow
            key={message.id}
            message={message}
            onStatus={(status) => updateStatus(message, status)}
            onDelete={() => remove(message)}
          />
        ))}
      </div>
    </div>
  );
}
