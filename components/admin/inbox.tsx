"use client";
import { useEffect, useState } from "react";
import { Mail, LoaderCircle, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "./confirm-button";

type Message = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
};
export function Inbox() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  async function load(before?: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/messages${before ? `?before=${before}` : ""}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessages((previous) => (before ? [...previous, ...data.messages] : data.messages));
      setCursor(data.nextCursor);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not load messages.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    let active = true;
    fetch("/api/admin/messages")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        if (active) {
          setMessages(data.messages);
          setCursor(data.nextCursor);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, []);
  async function remove(id: string) {
    try {
      const response = await fetch(`/api/admin/messages?id=${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete this message.");
      setMessages((items) => items.filter((m) => m.id !== id));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not delete message.");
    }
  }
  return (
    <section aria-labelledby="inbox-heading">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h2 id="inbox-heading" className="text-2xl font-semibold">
            Your inbox
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Private messages from your portfolio. Automatically removed after 90 days.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => load()}
          disabled={busy}
          aria-label="Refresh messages"
          className="min-h-11"
        >
          <RefreshCw className={busy ? "animate-spin" : ""} />
        </Button>
      </div>
      {error && (
        <p role="alert" className="mb-5 text-sm text-destructive">
          {error}
        </p>
      )}
      {busy && (
        <p role="status" className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />
          Loading messages…
        </p>
      )}
      {!messages.length && !busy && !error && (
        <div className="rounded-xl border border-dashed border-border p-12 text-center">
          <Mail className="mx-auto mb-4 size-8 text-primary" />
          <h3 className="font-medium">No messages yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">New conversations will appear here.</p>
        </div>
      )}
      <div className="space-y-5">
        {messages.map((m) => (
          <article key={m.id} className="rounded-xl border border-border bg-card p-5 sm:p-7">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">{m.subject}</h3>
                <p className="mt-2 break-all text-sm text-muted-foreground">
                  {m.name} · {m.email}
                </p>
                <time className="mt-1 block text-xs text-muted-foreground" dateTime={m.createdAt}>
                  {new Date(m.createdAt).toLocaleString()}
                </time>
              </div>
              <ConfirmButton
                title="Delete this message?"
                description="This permanently removes the message from your inbox."
                onConfirm={() => remove(m.id)}
              >
                <Trash2 className="size-4" />
                Delete
              </ConfirmButton>
            </div>
            <p className="my-6 whitespace-pre-wrap text-sm leading-7 [overflow-wrap:anywhere]">
              {m.message}
            </p>
            <Button asChild variant="outline">
              <a
                href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
              >
                Reply by email
              </a>
            </Button>
          </article>
        ))}
      </div>
      {cursor && (
        <Button variant="outline" onClick={() => load(cursor)} disabled={busy} className="mt-6">
          Load older messages
        </Button>
      )}
    </section>
  );
}
