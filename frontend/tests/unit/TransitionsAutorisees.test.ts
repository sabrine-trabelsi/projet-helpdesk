import { describe, it, expect } from "vitest";
import { TRANSITIONS_AUTORISEES } from "@/mocks/store";

describe("Transitions d'état autorisées (Machine à états)", () => {
  it("un ticket OUVERT ne peut transiter que vers EN_COURS", () => {
    expect(TRANSITIONS_AUTORISEES.OUVERT).toEqual(["EN_COURS"]);
    expect(TRANSITIONS_AUTORISEES.OUVERT.includes("RESOLU")).toBe(false);
    expect(TRANSITIONS_AUTORISEES.OUVERT.includes("CLOS")).toBe(false);
  });

  it("un ticket EN_COURS ne peut transiter que vers RESOLU", () => {
    expect(TRANSITIONS_AUTORISEES.EN_COURS).toEqual(["RESOLU"]);
    expect(TRANSITIONS_AUTORISEES.EN_COURS.includes("OUVERT")).toBe(false);
  });

  it("un ticket RESOLU ne peut transiter que vers CLOS", () => {
    expect(TRANSITIONS_AUTORISEES.RESOLU).toEqual(["CLOS"]);
    expect(TRANSITIONS_AUTORISEES.RESOLU.includes("EN_COURS")).toBe(false);
  });

  it("un ticket CLOS est un état terminal sans transition sortante", () => {
    expect(TRANSITIONS_AUTORISEES.CLOS).toEqual([]);
  });
});
