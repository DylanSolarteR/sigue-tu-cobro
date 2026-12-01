import { beforeEach, expect, it, vi } from "vitest";
const snapshot = vi.hoisted(() => vi.fn());
vi.mock("@/trpc/server", () => ({
  api: { billing_statement: { queries: { getDetails: snapshot } } },
}));
import { getBillingStatementDetails } from "@/actions/billing-statement.api";
beforeEach(() => {
  vi.resetAllMocks();
});
it("valida antes de leer", async () => {
  expect((await getBillingStatementDetails("")).success).toBe(false);
  expect(snapshot).not.toHaveBeenCalled();
});
it("devuelve cuenta y conceptos de la misma lectura", async () => {
  snapshot.mockResolvedValue({
    account: { id: "b1", amount: 100 },
    items: [{ id: "i1", amount: 100 }],
  });
  expect(await getBillingStatementDetails("b1")).toMatchObject({
    success: true,
    data: { account: { id: "b1" }, items: [{ id: "i1" }] },
  });
  expect(snapshot).toHaveBeenCalledWith({ id: "b1" });
});
it("no filtra detalles internos ante fallo", async () => {
  snapshot.mockRejectedValue(new Error("PRIVATE_ERROR"));
  const result = await getBillingStatementDetails("b1");
  expect(result.success).toBe(false);
  expect(result.message).not.toContain("PRIVATE_ERROR");
});
