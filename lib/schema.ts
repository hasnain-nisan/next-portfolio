import { z } from "zod";

// User-controlled URLs are links, never fetch destinations on the server.
export const httpsUrl = z
  .string()
  .trim()
  .max(2048)
  .url()
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  }, "Use an HTTPS URL without embedded credentials.");
export const uploadPath = z
  .string()
  .regex(
    /^\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp|gif|avif)$/,
    "Use an uploaded image or an HTTPS URL.",
  );
const imageUrl = z.union([httpsUrl, uploadPath]);
const optionalUrl = z.union([imageUrl, z.literal("")]);
// Links are never images: do not allow /uploads paths here.
const optionalHttpsUrl = z.union([httpsUrl, z.literal("")]);
const text = (max: number) => z.string().trim().min(1).max(max);
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((v) => {
    const d = new Date(v);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
  }, "Use a valid date.");
const technology = z.object({ name: text(80), icon: optionalUrl.optional() }).strict();
export const experienceSchema = z
  .object({
    id,
    company: text(120),
    position: text(120),
    logo: optionalUrl,
    startDate: date,
    endDate: z.union([date, z.literal("")]),
    points: z.array(text(1000)).min(1).max(20),
    technologies: z.array(technology).max(20),
  })
  .strict()
  .refine((v) => !v.endDate || v.endDate >= v.startDate, {
    path: ["endDate"],
    message: "End date must follow start date.",
  });
export const skillSchema = z
  .object({
    id,
    name: text(80),
    icon: optionalUrl,
    expertise: z.number().min(1).max(10),
    category: z.string().trim().max(80).optional(),
    kind: z.enum(["capability", "technology"]).optional(),
    description: z.string().trim().max(500).optional(),
  })
  .strict();
export const projectSchema = z
  .object({
    id,
    name: text(160),
    description: text(5000),
    image: optionalUrl,
    url: httpsUrl,
    technologies: z.array(technology).max(20),
  })
  .strict();
export const portfolioSchema = z
  .object({
    profile: z
      .object({
        name: text(100),
        headline: text(200),
        tags: z.array(text(120)).min(1).max(10),
        image: optionalUrl,
        available: z.boolean(),
      })
      .strict(),
    about: z.object({ title: text(200), description: text(10000), image: optionalUrl }).strict(),
    experiences: z.array(experienceSchema).max(40),
    skills: z.array(skillSchema).max(100),
    projects: z.array(projectSchema).max(40),
    contact: z
      .object({
        email: z.email().max(254),
        phone: z.string().trim().max(40),
        location: text(160),
        github: optionalHttpsUrl,
        linkedin: optionalHttpsUrl,
        facebook: optionalHttpsUrl,
      })
      .strict(),
    seo: z.object({ title: text(100), description: text(300) }).strict(),
  })
  .strict()
  .superRefine((value, ctx) => {
    for (const key of ["experiences", "skills", "projects"] as const) {
      const seen = new Set<string>();
      value[key].forEach((item, i) => {
        if (seen.has(item.id))
          ctx.addIssue({
            code: "custom",
            path: [key, i, "id"],
            message: "IDs must be unique within this section.",
          });
        seen.add(item.id);
      });
    }
  });
export const savePortfolioSchema = z
  .object({ content: portfolioSchema, revision: z.number().int().min(0) })
  .strict();
export const contactSchema = z
  .object({
    name: text(100),
    email: z.email().max(254),
    subject: text(200),
    message: text(5000),
    website: z.string().max(200).optional().default(""),
  })
  .strict();
export type Portfolio = z.infer<typeof portfolioSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Skill = z.infer<typeof skillSchema>;
