"use client";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function ContactForm({ enabled, email }: { enabled: boolean; email: string }) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Message could not be saved.");
      setFeedback({ ok: true, message: data.message });
      form.reset();
    } catch (error) {
      setFeedback({
        ok: false,
        message: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }
  if (!enabled)
    return (
      <div className="contact-panel flex flex-col items-start justify-center gap-5 rounded-2xl border border-border bg-card">
        <p className="portfolio-card-title font-medium">A conversation starts with hello.</p>
        <p className="portfolio-card-body text-muted-foreground">
          Tell me about your idea, your team, or what you&apos;re working on. Send me an email and
          let&apos;s take it from there.
        </p>
        <Button asChild className="min-h-12">
          <a href={`mailto:${email}`}>
            Send an email <ArrowUpRight />
          </a>
        </Button>
      </div>
    );
  return (
    <form
      onSubmit={submit}
      className="contact-panel space-y-5 rounded-2xl border border-border bg-card"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Your name</Label>
          <Input
            id="contact-name"
            name="name"
            placeholder="Name"
            autoComplete="name"
            required
            maxLength={100}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email address</Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            maxLength={254}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-subject">What do you have in mind?</Label>
        <Input
          id="contact-subject"
          name="subject"
          placeholder="A project, an opportunity, a hello…"
          required
          maxLength={200}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">Your message</Label>
        <Textarea
          id="contact-message"
          name="message"
          placeholder="Tell me a little about it."
          className="min-h-36"
          required
          maxLength={5000}
        />
      </div>
      <div aria-hidden="true" className="hidden">
        <label htmlFor="contact-website">Leave this empty</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {feedback && (
        <p
          role={feedback.ok ? "status" : "alert"}
          className={feedback.ok ? "text-sm text-emerald-300" : "text-sm text-destructive"}
        >
          {feedback.message}
        </p>
      )}
      <Button type="submit" disabled={busy} className="min-h-12 w-full sm:w-auto">
        {busy ? <LoaderCircle className="animate-spin" /> : <ArrowUpRight />}
        {busy ? "Sending…" : "Send message"}
      </Button>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Your message is stored privately for up to 90 days so I can reply.
      </p>
    </form>
  );
}
