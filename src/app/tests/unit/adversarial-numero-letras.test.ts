import { expect, it } from "vitest";
import { convertirNumeroALetras } from "@/lib/numeroALetras";

it.each([1_000_000_000, 2_147_483_647])(
  "genera texto monetario válido para %i, admitido por el servidor",
  (amount) => {
    const text = convertirNumeroALetras(amount);
    expect(text).not.toMatch(/undefined|NaN/);
    expect(text).toContain("mil");
  },
);
