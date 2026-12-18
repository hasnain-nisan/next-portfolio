"use client";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, LoaderCircle, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function ContactSectionForm({ enabled, email }: { enabled: boolean; email: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const stacked = window.matchMedia("(max-width: 899px)");
    const closeOnDesktop = () => {
      if (!stacked.matches) setOpen(false);
    };
    stacked.addEventListener("change", closeOnDesktop);
    return () => stacked.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <>
      <div className="original-contact-inline">
        <ContactForm enabled={enabled} email={email} />
      </div>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <Button className="original-contact-trigger">
            Send message <ArrowRight aria-hidden="true" />
          </Button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="original-contact-overlay" />
          <Dialog.Content
            className="original-contact-modal"
            onInteractOutside={(event) => event.preventDefault()}
          >
            <div className="original-contact-modal-header">
              <Dialog.Title>Send a message</Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" aria-label="Close contact form">
                  <X aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>
            <Dialog.Description className="sr-only">
              Enter your details and message to get in touch.
            </Dialog.Description>
            <ContactForm enabled={enabled} email={email} modal />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function ContactForm({
  enabled,
  email,
  modal = false,
}: {
  enabled: boolean;
  email: string;
  modal?: boolean;
}) {
  const prefix = modal ? "modal-contact" : "contact";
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
    <form
      onSubmit={submit}
      className="original-contact-form"
      aria-label="Send a message"
    >
      {!modal && <h4>Send a message</h4>}
      <div className="original-contact-row">
        <div className="original-contact-field">
          <Label className="sr-only" htmlFor={`${prefix}-name`}>Your name</Label>
          <Input
            id={`${prefix}-name`}
            name="name"
            placeholder="Enter name"
            autoComplete="name"
            required
            maxLength={100}
          />
        </div>
        <div className="original-contact-field">
          <Label className="sr-only" htmlFor={`${prefix}-email`}>Email address</Label>
          <Input
            id={`${prefix}-email`}
            name="email"
            type="email"
            placeholder="Enter email"
            autoComplete="email"
            required
            maxLength={254}
          />
        </div>
      </div>
      <div className="original-contact-field">
        <Label className="sr-only" htmlFor={`${prefix}-subject`}>Subject</Label>
        <Input
          id={`${prefix}-subject`}
          name="subject"
          placeholder="Enter subject"
          required
          maxLength={200}
        />
      </div>
      <div className="original-contact-field">
        <Label className="sr-only" htmlFor={`${prefix}-message`}>Your message</Label>
        <Textarea
          id={`${prefix}-message`}
          name="message"
          placeholder="Enter message"
          className="min-h-36"
          required
          maxLength={5000}
        />
      </div>
      <div aria-hidden="true" className="hidden">
        <label htmlFor={`${prefix}-website`}>Leave this empty</label>
        <input id={`${prefix}-website`} name="website" tabIndex={-1} autoComplete="off" />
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
        {busy ? "Sending…" : "Send message"}
        {!busy && <ArrowRight aria-hidden="true" />}
      </Button>
      {enabled && (
        <p className="original-contact-note">
          Your message is stored privately for up to 90 days so I can reply.
        </p>
      )}
    </form>
  );
}
