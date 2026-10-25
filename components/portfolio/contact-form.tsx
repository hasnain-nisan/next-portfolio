"use client";
import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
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
    if (!enabled) {
      const fields = new FormData(form);
      const body = `Hi, my name is ${fields.get("name")}.\nReply to: ${fields.get("email")}\n\n${fields.get("message")}`;
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(String(fields.get("subject")))}&body=${encodeURIComponent(body)}`;
      return;
    }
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
  return (
    <form onSubmit={submit} className="original-contact-form">
      <div className="original-contact-row">
        <div className="space-y-2">
          <Label className="sr-only" htmlFor="contact-name">
            Your name
          </Label>
          <Input
            id="contact-name"
            name="name"
            placeholder="Enter name"
            autoComplete="name"
            required
            maxLength={100}
          />
        </div>
        <div className="space-y-2">
          <Label className="sr-only" htmlFor="contact-email">
            Email address
          </Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            placeholder="Enter email"
            autoComplete="email"
            required
            maxLength={254}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="sr-only" htmlFor="contact-subject">
          What do you have in mind?
        </Label>
        <Input
          id="contact-subject"
          name="subject"
          placeholder="Enter subject"
          required
          maxLength={200}
        />
      </div>
      <div className="space-y-2">
        <Label className="sr-only" htmlFor="contact-message">
          Your message
        </Label>
        <Textarea
          id="contact-message"
          name="message"
          placeholder="Enter message"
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
      <Button type="submit" disabled={busy} className="original-submit" aria-label="Send message">
        {busy && <LoaderCircle className="animate-spin" />}
        {busy ? "Sending…" : "Submit"}
      </Button>
      <p className="sr-only">
        {enabled
          ? "Your message is stored privately for up to 90 days so I can reply."
          : "Opens your email app to send your message."}
      </p>
    </form>
  );
}
