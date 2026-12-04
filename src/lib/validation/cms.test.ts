import { describe, expect, it } from "vitest";

import { pageSectionSchema } from "./cms";

const base = (overrides: Record<string, unknown> = {}) => ({
  kind: "hero",
  pageId: "11111111-1111-4111-8111-111111111111",
  sectionKey: "hero",
  title: "Every child can belong.",
  isEnabled: true,
  eyebrow: "",
  altText: "",
  sortOrder: 0,
  ...overrides,
});

describe("pageSectionSchema (homepage sections)", () => {
  it("accepts the reference hero section", () => {
    const result = pageSectionSchema.safeParse(base({
      description: "We help make learning welcoming...",
      lead: "We help make learning welcoming...",
      actions: JSON.stringify([
        { label: "Explore our work ✦", href: "#work", emphasis: "primary" },
        { label: "Be part of it", href: "#involved", emphasis: "outline" },
      ]),
      stickerOne: "Big dreams belong here!",
      stickerTwo: "Everyone is welcome ✨",
      tagline: "We Leave No Child Behind.",
      diversityNote: "Disability is part of human diversity.",
    }));
    expect(result.success).toBe(true);
    if (result.success && result.data.kind === "hero") {
      expect(result.data.actions).toHaveLength(2);
      expect(result.data.stickerOne).toBe("Big dreams belong here!");
    }
  });

  it("accepts the reference stats section", () => {
    const result = pageSectionSchema.safeParse(base({
      kind: "stats",
      sectionKey: "stats",
      eyebrow: "",
      description: "",
      items: JSON.stringify([
        { value: 250, label: "Children reached*" },
        { value: 35, label: "Educators supported*" },
        { value: 18, label: "Community activities*" },
        { value: 12, label: "Partners engaged*" },
      ]),
      footnote: "*Illustrative demo figures.",
    }));
    expect(result.success).toBe(true);
    if (result.success && result.data.kind === "stats") {
      expect(result.data.items).toHaveLength(4);
    }
  });

  it("accepts the reference programs section", () => {
    const result = pageSectionSchema.safeParse(base({
      kind: "programs",
      sectionKey: "programs",
      eyebrow: "",
      heading: "",
      intro: "",
      items: JSON.stringify([
        { icon: "📚", title: "Inclusive Education", body: "Promoting equal access..." },
        { icon: "🤝", title: "Partnerships", body: "Working with government..." },
      ]),
    }));
    expect(result.success).toBe(true);
    if (result.success && result.data.kind === "programs") {
      expect(result.data.items).toHaveLength(2);
    }
  });

  it("accepts the reference contact section", () => {
    const result = pageSectionSchema.safeParse(base({
      kind: "contact",
      sectionKey: "contact",
      eyebrow: "",
      heading: "",
      intro: "",
      emailLabel: "Email",
      emailValue: "hello@isnesi.org",
      emailHref: "https://isnesi.org/contact",
      locationLabel: "Location",
      locationValue: "Cameroon · Add verified office address",
      phoneLabel: "Phone / WhatsApp",
      phoneValue: "+237 [OFFICIAL NUMBER]",
      phoneHref: "https://wa.me/237000000000",
      socialLabel: "Follow along",
      socials: JSON.stringify([
        { platform: "Facebook", url: "#" },
        { platform: "Instagram", url: "#" },
      ]),
    }));
    expect(result.success).toBe(true);
  });

  it("accepts the reduced donate section (copy only)", () => {
    const result = pageSectionSchema.safeParse(base({
      kind: "donate",
      sectionKey: "donate",
      eyebrow: "Support our work",
      heading: "Every contribution helps open a door.",
      intro: "Donations strengthen inclusive learning.",
      paymentNote: "Choose an amount on the giving page.",
      continueLabel: "Continue to donate",
      asideTitle: "Your kindness can make room for possibility.",
      asideBody: "Every gift is recorded with a public reference and receipted.",
    }));
    expect(result.success).toBe(true);
  });

  it("rejects a section with no kind", () => {
    const result = pageSectionSchema.safeParse({ ...base(), kind: undefined as unknown as string });
    expect(result.success).toBe(false);
  });

  it("rejects a hero section without a title", () => {
    const result = pageSectionSchema.safeParse(base({ title: "" }));
    expect(result.success).toBe(false);
  });

  it("rejects stats with an empty items array", () => {
    const result = pageSectionSchema.safeParse(base({
      kind: "stats",
      sectionKey: "stats",
      items: JSON.stringify([]),
    }));
    expect(result.success).toBe(false);
  });

  it("rejects an out-of-range stat percentage via impact bars", () => {
    const result = pageSectionSchema.safeParse(base({
      kind: "impact",
      sectionKey: "impact",
      bars: JSON.stringify([{ label: "X", pct: 110, color: "brand" }]),
    }));
    expect(result.success).toBe(false);
  });
});
