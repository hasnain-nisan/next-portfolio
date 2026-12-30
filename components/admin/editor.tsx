"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  CircleUserRound,
  BriefcaseBusiness,
  Code2,
  FolderKanban,
  Mail,
  Search,
  Save,
  LogOut,
  Plus,
  Trash2,
  LoaderCircle,
  FileText,
  ShieldCheck,
  Menu,
  X,
  Upload,
  Share2,
} from "lucide-react";
import { portfolioSchema, type Portfolio } from "@/lib/schema";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ConfirmButton } from "./confirm-button";
import { Inbox } from "./inbox";
import { AdminThemeToggle } from "./theme-toggle";

type Initial = { content: Portfolio; revision: number; updatedAt: string | null };
type Path = (string | number)[];
const sections = [
  {
    id: "profile",
    label: "Profile",
    icon: CircleUserRound,
    description: "Your introduction and first impression.",
  },
  {
    id: "about",
    label: "About",
    icon: FileText,
    description: "Tell the story behind your work.",
  },
  {
    id: "experiences",
    label: "Experience",
    icon: BriefcaseBusiness,
    description: "Your roles, responsibilities, and milestones.",
  },
  {
    id: "skills",
    label: "Skills",
    icon: Code2,
    description: "Organize capabilities and technologies into expertise categories.",
  },
  {
    id: "projects",
    label: "Projects",
    icon: FolderKanban,
    description: "Showcase work you are proud of.",
  },
  {
    id: "contact",
    label: "Contact",
    icon: Mail,
    description: "Help the right people find you.",
  },
  {
    id: "social",
    label: "Social links",
    icon: Share2,
    description: "Links to your profiles shown on the portfolio.",
  },
  {
    id: "seo",
    label: "Search & sharing",
    icon: Search,
    description: "How your portfolio appears in search and social previews.",
  },
  {
    id: "inbox",
    label: "Messages",
    icon: Mail,
    description: "Conversations from your portfolio.",
  },
  {
    id: "security",
    label: "Account",
    icon: ShieldCheck,
    description: "Keep your private workspace secure.",
  },
] as const;
type Section = (typeof sections)[number]["id"];

function Field({
  path,
  label,
  value,
  onChange,
  multiline = false,
  type = "text",
  help,
  maxLength,
  upload = false,
}: {
  path: string;
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  multiline?: boolean;
  type?: string;
  help?: string;
  maxLength?: number;
  upload?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  async function uploadFile(file: File) {
    setUploadError("");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/uploads", { method: "POST", body });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to upload image.");
      onChange(String(data.url));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Unable to upload image.");
    } finally {
      setUploading(false);
    }
  }
  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={path}>{label}</Label>
      {multiline ? (
        <Textarea
          id={path}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-32"
          maxLength={maxLength}
          aria-describedby={help ? `${path}-help` : undefined}
        />
      ) : (
        <>
          <Input
            id={path}
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            maxLength={maxLength}
            min={type === "number" ? 1 : undefined}
            max={type === "number" ? 10 : undefined}
            step={type === "number" ? "any" : undefined}
            aria-describedby={help ? `${path}-help` : undefined}
          />
          {upload && (
            <div className="flex flex-wrap items-center gap-3">
              <label
                className={`inline-flex min-h-10 items-center gap-2 rounded-md border border-input bg-background px-3 text-sm transition-colors hover:bg-muted ${uploading ? "cursor-wait opacity-60" : "cursor-pointer"}`}
              >
                {uploading ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <Upload className="size-4" />
                )}
                {uploading ? "Uploading…" : "Upload image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  className="sr-only"
                  disabled={uploading}
                  aria-label={`Upload ${label}`}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void uploadFile(file);
                  }}
                />
              </label>
              {typeof value === "string" && value.startsWith("/uploads/") && (
                <span className="text-xs text-muted-foreground">Uploaded file selected</span>
              )}
            </div>
          )}
          {uploadError && (
            <p role="alert" className="text-xs leading-5 text-destructive">
              {uploadError}
            </p>
          )}
        </>
      )}
      {help && (
        <p id={`${path}-help`} className="text-xs leading-5 text-muted-foreground">
          {help}
        </p>
      )}
    </div>
  );
}

export function AdminEditor({ initial, email }: { initial: Initial; email: string }) {
  const router = useRouter();
  const [content, setContent] = useState(initial.content);
  const [baseline, setBaseline] = useState(JSON.stringify(initial.content));
  const [revision, setRevision] = useState(initial.revision);
  const [updatedAt, setUpdatedAt] = useState(initial.updatedAt);
  const [active, setActive] = useState<Section>("profile");
  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [issues, setIssues] = useState<{ path: string; message: string }[]>([]);
  const dirty = JSON.stringify(content) !== baseline || revision === 0;
  useEffect(() => {
    function warn(event: BeforeUnloadEvent) {
      if (dirty) {
        event.preventDefault();
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);
  function selectSection(id: Section) {
    setActive(id);
    setNotice(null);
    setMenuOpen(false);
    if (id !== active) window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }
  function edit(path: Path, value: unknown) {
    setContent((previous) => {
      const next = structuredClone(previous);
      let target = next as unknown as Record<string, unknown>;
      for (const key of path.slice(0, -1)) target = target[key] as Record<string, unknown>;
      target[path.at(-1)!] = value;
      return next;
    });
    setNotice(null);
  }
  function valueAt(path: Path): unknown {
    return path.reduce<unknown>((value, key) => (value as Record<string, unknown>)[key], content);
  }
  function field(
    path: Path,
    label: string,
    options: {
      multiline?: boolean;
      type?: string;
      help?: string;
      maxLength?: number;
      upload?: boolean;
    } = {},
  ) {
    return (
      <Field
        path={path.join(".")}
        label={label}
        value={(valueAt(path) ?? "") as string | number}
        onChange={(value) => edit(path, options.type === "number" ? Number(value) : value)}
        {...options}
      />
    );
  }
  function lines(path: Path, label: string, technologies = false) {
    const values = valueAt(path) as string[] | { name: string; icon?: string }[];
    return (
      <Field
        path={path.join(".")}
        label={label}
        value={values
          .map((v) =>
            typeof v === "string" ? v : v.name + (v.icon !== undefined ? ` | ${v.icon}` : ""),
          )
          .join("\n")}
        multiline
        onChange={(value) =>
          edit(
            path,
            value === "" && technologies
              ? []
              : value.split("\n").map((v) => {
                  if (!technologies) return v;
                  const separator = v.indexOf("|");
                  return separator < 0
                    ? { name: v }
                    : {
                        name: v.slice(0, separator).trimEnd(),
                        icon: v.slice(separator + 1).trimStart(),
                      };
                }),
          )
        }
        help={
          technologies
            ? "One technology per line. Add an optional icon as Name | https://example.com/icon.png. Remove empty lines before publishing."
            : "One item per line. Remove empty lines before publishing."
        }
      />
    );
  }
  function move(key: "experiences" | "skills" | "projects", index: number, offset: number) {
    const array = [...content[key]];
    [array[index], array[index + offset]] = [array[index + offset], array[index]];
    edit([key], array);
  }
  async function save() {
    setNotice(null);
    setIssues([]);
    const checked = portfolioSchema.safeParse(content);
    if (!checked.success) {
      const found = checked.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      }));
      setIssues(found);
      const [first, second] = checked.error.issues[0].path;
      const socialKeys = ["github", "linkedin", "facebook"];
      const section = (
        first === "contact" && socialKeys.includes(String(second)) ? "social" : String(first)
      ) as Section;
      setActive(section);
      setNotice({ ok: false, text: "Please correct the content fields below before publishing." });
      setTimeout(() => document.getElementById(found[0].path)?.focus(), 0);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: checked.data, revision }),
      });
      const data = await response.json();
      if (response.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }
      if (!response.ok) {
        if (data.issues) setIssues(data.issues);
        throw new Error(data.error);
      }
      setContent(data.content);
      setBaseline(JSON.stringify(data.content));
      setRevision(data.revision);
      setUpdatedAt(data.updatedAt);
      setNotice({ ok: true, text: "Published. Your portfolio now reflects these changes." });
    } catch (error) {
      setNotice({
        ok: false,
        text: error instanceof Error ? error.message : "Unable to save changes.",
      });
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    const result = await authClient.signOut();
    if (result.error) setNotice({ ok: false, text: "Unable to sign out. Try again." });
    else {
      router.replace("/admin/login");
      router.refresh();
    }
  }
  const section = sections.find((s) => s.id === active)!;
  function actions(key: "experiences" | "skills" | "projects", index: number) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="size-11"
          disabled={index === 0 || busy}
          onClick={() => move(key, index, -1)}
          aria-label="Move item up"
        >
          <ArrowUp />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-11"
          disabled={index === content[key].length - 1 || busy}
          onClick={() => move(key, index, 1)}
          aria-label="Move item down"
        >
          <ArrowDown />
        </Button>
        <ConfirmButton
          title="Remove this item?"
          description="This removes the item from your editor. Publish changes to update the portfolio."
          onConfirm={() =>
            edit(
              [key],
              content[key].filter((_, i) => i !== index),
            )
          }
          disabled={busy}
        >
          <Trash2 className="size-4" />
          Remove
        </ConfirmButton>
      </div>
    );
  }
  return (
    <div className="min-h-svh bg-background">
      {menuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside
        id="admin-sidebar"
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-card shadow-xl transition-transform duration-200 lg:translate-x-0 lg:shadow-none ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
          <button
            type="button"
            onClick={() => selectSection("profile")}
            className="flex min-w-0 items-center gap-3 text-left"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/30 font-mono text-sm text-primary">
              N.
            </span>
            <span className="truncate text-sm font-semibold">Portfolio studio</span>
          </button>
          <Button
            variant="ghost"
            size="icon"
            className="size-11 lg:hidden"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X />
          </Button>
        </div>
        <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 py-3">
          <div className="space-y-0.5">
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => selectSection(s.id)}
                aria-current={active === s.id ? "page" : undefined}
                className={`flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-left text-[0.8125rem] leading-5 transition-colors ${active === s.id ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                <s.icon className="size-4 shrink-0" />
                {s.label}
              </button>
            ))}
          </div>
        </nav>
        <div className="flex items-center gap-2 border-t border-border p-2">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
              {email.slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.8125rem] font-medium leading-5">Admin</span>
              <span className="block truncate text-xs leading-4 text-muted-foreground" title={email}>
                {email}
              </span>
            </span>
          </div>
          {dirty ? (
            <ConfirmButton
              iconOnly
              ariaLabel="Log out"
              title="Log out without publishing?"
              description="Your unpublished changes will be lost."
              onConfirm={logout}
            >
              <LogOut />
            </ConfirmButton>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11 shrink-0 text-destructive"
              aria-label="Log out"
              onClick={logout}
            >
              <LogOut />
            </Button>
          )}
        </div>
      </aside>
      <div className="flex min-h-svh flex-col lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="size-11 lg:hidden"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-controls="admin-sidebar"
                aria-expanded={menuOpen}
              >
                <Menu />
              </Button>
              <span className="text-sm font-medium">{section.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <AdminThemeToggle />
              <Button asChild variant="outline" className="min-h-11">
                <a href="/" target="_blank" rel="noopener noreferrer">
                  <span className="hidden sm:inline">View site</span>
                  <span className="sm:hidden">Site</span>
                  <ArrowUpRight />
                </a>
              </Button>
              <Button onClick={save} disabled={busy || !dirty} className="min-h-11">
                {busy ? <LoaderCircle className="animate-spin" /> : <Save />}
                <span className="hidden min-[380px]:inline">
                  {busy ? "Publishing…" : "Publish changes"}
                </span>
                <span className="min-[380px]:hidden">Save</span>
              </Button>
            </div>
          </div>
        </header>
        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="section-eyebrow">Your workspace</p>
                <h2 className="studio-title mt-3 font-semibold">{section.label}</h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {section.description}
                </p>
              </div>
              <Badge
                variant="outline"
                className={dirty ? "border-primary/40 text-primary" : "text-muted-foreground"}
              >
                {dirty ? "Unpublished changes" : "All changes published"}
              </Badge>
            </div>
            {notice && (
              <div
                role={notice.ok ? "status" : "alert"}
                className={`mb-6 rounded-xl border p-4 text-sm leading-6 ${notice.ok ? "border-emerald-500/40 text-emerald-700 dark:text-emerald-300" : "border-destructive/40 text-destructive"}`}
              >
                {notice.ok && <Check className="mr-2 inline size-4" />}
                {notice.text}
              </div>
            )}
            {issues.length > 0 && (
              <ul
                aria-label="Validation errors"
                className="mb-6 list-inside list-disc space-y-1 rounded-xl border border-destructive/40 p-4 text-sm text-destructive"
              >
                {issues.map((issue, i) => (
                  <li key={i}>
                    {issue.path}: {issue.message}
                  </li>
                ))}
              </ul>
            )}
            <fieldset disabled={busy} className="min-w-0 space-y-6">
              {active === "profile" && (
                <div className="space-y-6 rounded-xl border border-border bg-card p-5 sm:p-8">
                  {field(["profile", "name"], "Full name", { maxLength: 100 })}
                  {field(["profile", "headline"], "Main headline", { maxLength: 200 })}
                  {lines(["profile", "tags"], "Roles and taglines")}
                  {field(["profile", "image"], "Profile image URL", {
                    type: "url",
                    upload: true,
                    help: "Upload an image (JPG, PNG, WebP, GIF, AVIF up to 5 MB) or paste an HTTPS URL. Leave blank to use a placeholder.",
                  })}
                  <div className="flex items-center gap-3">
                    <Switch
                      id="profile-available"
                      checked={content.profile.available}
                      onCheckedChange={(v) => edit(["profile", "available"], v)}
                    />
                    <Label htmlFor="profile-available">Available for opportunities</Label>
                  </div>
                </div>
              )}
              {active === "about" && (
                <div className="space-y-6 rounded-xl border border-border bg-card p-5 sm:p-8">
                  {field(["about", "title"], "About heading", { maxLength: 200 })}
                  {field(["about", "description"], "Your story", {
                    multiline: true,
                    maxLength: 10000,
                    help: "Use new lines to separate paragraphs. Text is displayed safely without HTML.",
                  })}
                  {field(["about", "image"], "Portrait image URL", {
                    type: "url",
                    upload: true,
                    help: "Upload an image or paste an HTTPS URL.",
                  })}
                </div>
              )}
              {active === "experiences" && (
                <>
                  <div className="space-y-6">
                    {content.experiences.map((e, i) => (
                      <section
                        key={e.id}
                        className="space-y-6 rounded-xl border border-border bg-card p-5 sm:p-8"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h3 className="font-medium">{e.company || "New experience"}</h3>
                          {actions("experiences", i)}
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2">
                          {field(["experiences", i, "company"], "Company")}
                          {field(["experiences", i, "position"], "Position")}
                          {field(["experiences", i, "startDate"], "Start date", { type: "date" })}
                          {field(["experiences", i, "endDate"], "End date", {
                            type: "date",
                            help: "Leave blank for a current role.",
                          })}
                        </div>
                        {field(["experiences", i, "logo"], "Company logo URL", {
                          type: "url",
                          upload: true,
                        })}
                        {lines(["experiences", i, "points"], "Responsibilities and achievements")}
                        {lines(["experiences", i, "technologies"], "Technologies", true)}
                      </section>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    disabled={content.experiences.length >= 40}
                    onClick={() =>
                      edit(
                        ["experiences"],
                        [
                          ...content.experiences,
                          {
                            id: crypto.randomUUID(),
                            company: "",
                            position: "",
                            logo: "",
                            startDate: "",
                            endDate: "",
                            points: [""],
                            technologies: [],
                          },
                        ],
                      )
                    }
                  >
                    <Plus />
                    Add experience
                  </Button>
                </>
              )}
              {active === "skills" && (
                <>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {content.skills.map((s, i) => (
                      <section
                        key={s.id}
                        className="min-w-0 space-y-5 rounded-xl border border-border bg-card p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-medium">{s.name || "New skill"}</h3>
                          {actions("skills", i)}
                        </div>
                        {field(["skills", i, "name"], "Skill name")}
                        {field(["skills", i, "category"], "Category", {
                          maxLength: 80,
                          help: "Use the same category name to group skills into one card.",
                        })}
                        <div className="space-y-2">
                          <Label htmlFor={`skill-kind-${i}`}>Skill type</Label>
                          <select
                            id={`skill-kind-${i}`}
                            className="w-full rounded-md border border-input bg-background p-2"
                            value={s.kind || "technology"}
                            onChange={(event) => edit(["skills", i, "kind"], event.target.value)}
                          >
                            <option value="capability">Capability</option>
                            <option value="technology">Technology</option>
                          </select>
                        </div>
                        {field(["skills", i, "description"], "Capability description", {
                          multiline: true,
                          maxLength: 500,
                          help: "Shown when visitors expand a capability.",
                        })}
                        {field(["skills", i, "icon"], "Icon URL (optional)", {
                          type: "url",
                          upload: true,
                        })}
                        {field(["skills", i, "expertise"], "Proficiency (1–10)", {
                          type: "number",
                        })}
                      </section>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    disabled={content.skills.length >= 100}
                    onClick={() =>
                      edit(
                        ["skills"],
                        [
                          ...content.skills,
                          {
                            id: crypto.randomUUID(),
                            name: "",
                            icon: "",
                            expertise: 5,
                            category: "",
                            kind: "capability",
                            description: "",
                          },
                        ],
                      )
                    }
                  >
                    <Plus />
                    Add skill
                  </Button>
                </>
              )}
              {active === "projects" && (
                <>
                  <div className="space-y-6">
                    {content.projects.map((p, i) => (
                      <section
                        key={p.id}
                        className="space-y-6 rounded-xl border border-border bg-card p-5 sm:p-8"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h3 className="font-medium">{p.name || "New project"}</h3>
                          {actions("projects", i)}
                        </div>
                        {field(["projects", i, "name"], "Project name")}
                        {field(["projects", i, "description"], "Description", {
                          multiline: true,
                          maxLength: 5000,
                        })}
                        {field(["projects", i, "image"], "Preview image URL", {
                          type: "url",
                          upload: true,
                        })}
                        {field(["projects", i, "url"], "Live project URL", { type: "url" })}
                        {lines(["projects", i, "technologies"], "Technologies", true)}
                      </section>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    disabled={content.projects.length >= 40}
                    onClick={() =>
                      edit(
                        ["projects"],
                        [
                          ...content.projects,
                          {
                            id: crypto.randomUUID(),
                            name: "",
                            description: "",
                            image: "",
                            url: "",
                            technologies: [],
                          },
                        ],
                      )
                    }
                  >
                    <Plus />
                    Add project
                  </Button>
                </>
              )}
              {active === "contact" && (
                <div className="space-y-6 rounded-xl border border-border bg-card p-5 sm:p-8">
                  {field(["contact", "email"], "Public email", {
                    type: "email",
                    help: "This is displayed on your portfolio. It does not change your admin login.",
                  })}
                  {field(["contact", "phone"], "Phone number", { type: "tel" })}
                  {field(["contact", "location"], "Location")}
                </div>
              )}
              {active === "social" && (
                <div className="space-y-6 rounded-xl border border-border bg-card p-5 sm:p-8">
                  {field(["contact", "github"], "GitHub URL", {
                    type: "url",
                    help: "Full HTTPS link, for example https://github.com/your-name. Uploaded /uploads paths are not allowed here.",
                  })}
                  {field(["contact", "linkedin"], "LinkedIn URL", {
                    type: "url",
                    help: "Full HTTPS link. Uploaded /uploads paths are not allowed here.",
                  })}
                  {field(["contact", "facebook"], "Facebook URL", {
                    type: "url",
                    help: "Full HTTPS link. Uploaded /uploads paths are not allowed here.",
                  })}
                </div>
              )}
              {active === "seo" && (
                <div className="space-y-6 rounded-xl border border-border bg-card p-5 sm:p-8">
                  {field(["seo", "title"], "Page title", { maxLength: 100 })}
                  {field(["seo", "description"], "Search description", {
                    multiline: true,
                    maxLength: 300,
                  })}
                  <p className="text-sm text-muted-foreground">
                    Your profile image is also used for the social sharing preview.
                  </p>
                </div>
              )}
            </fieldset>
            {active === "inbox" && <Inbox />}
            {active === "security" && <Account email={email} onLogout={logout} dirty={dirty} />}
            <div className="mt-10 border-t border-border pt-5 text-xs leading-6 text-muted-foreground">
              <p>
                Revision {revision}
                {updatedAt
                  ? ` · Last published ${new Date(updatedAt).toLocaleString()}`
                  : " · Publish to save the initial portfolio to SQLite."}
              </p>
              <p>
                Images use HTTPS links or uploaded files stored in /uploads. Publish updates the
                live site; an open portfolio tab may need a refresh.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function Account({
  email,
  onLogout,
  dirty,
}: {
  email: string;
  onLogout: () => void;
  dirty: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function change(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("newPassword") !== data.get("confirmPassword")) {
      setMessage("New passwords must match.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const result = await authClient.changePassword({
        currentPassword: String(data.get("currentPassword")),
        newPassword: String(data.get("newPassword")),
        revokeOtherSessions: true,
      });
      if (result.error)
        throw new Error("Could not change password. Check your current password or sign in again.");
      setMessage("Password updated. Other sessions have been revoked.");
      form.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to update password.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-7 rounded-xl border border-border bg-card p-5 sm:p-8">
      <div>
        <h3 className="text-lg font-medium">Private admin access</h3>
        <p className="mt-2 break-all text-sm text-muted-foreground">{email}</p>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Public signup is disabled. Password changes require your current password and revoke your
          other sessions.
        </p>
      </div>
      <form onSubmit={change} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="currentPassword">Current password</Label>
          <Input
            id="currentPassword"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="newPassword">New password</Label>
            <Input
              id="newPassword"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm new password</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Use a unique password of at least 8 characters.
        </p>
        {message && (
          <p role="status" className="text-sm">
            {message}
          </p>
        )}
        <Button disabled={busy || dirty} type="submit">
          {busy && <LoaderCircle className="animate-spin" />}Update password
        </Button>
        {dirty && (
          <p className="text-xs text-primary">
            Publish your content changes before updating your password.
          </p>
        )}
      </form>
      <Button variant="outline" onClick={onLogout} disabled={dirty}>
        <LogOut />
        Sign out
      </Button>
    </section>
  );
}
