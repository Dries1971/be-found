import { describe, expect, it } from "vitest";
import { leadSchema, scoreLead } from "./leads";

const valid = {
  name: "Anna",
  email: "anna@example.com",
  company: "Example BV",
  project: "wholesale",
  platform: "woocommerce",
  budget: "25k-50k",
  timing: "0-3m",
};

describe("leadSchema", () => {
  it("accepts a complete lead and fills optional fields", () => {
    const r = leadSchema.parse(valid);
    expect(r.phone).toBe("");
    expect(r.locale).toBe("en");
  });

  it("requires company and a known project", () => {
    expect(leadSchema.safeParse({ ...valid, company: "" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...valid, project: "app" }).success).toBe(false);
  });

  it("keeps a filled honeypot so the API can drop it silently", () => {
    expect(leadSchema.parse({ ...valid, website: "spam" }).website).toBe("spam");
  });
});

describe("scoreLead", () => {
  it("marks main offer starting soon as hot", () => {
    expect(scoreLead({ project: "wholesale", budget: "unknown", timing: "0-3m" })).toBe("hot");
  });
  it("marks a big budget starting soon as hot", () => {
    expect(scoreLead({ project: "webshop", budget: "50k+", timing: "0-3m" })).toBe("hot");
  });
  it("marks a known budget starting later as warm", () => {
    expect(scoreLead({ project: "webshop", budget: "12k-25k", timing: "later" })).toBe("warm");
  });
  it("marks unknown budget and later start as cold", () => {
    expect(scoreLead({ project: "advice", budget: "unknown", timing: "later" })).toBe("cold");
  });
});
