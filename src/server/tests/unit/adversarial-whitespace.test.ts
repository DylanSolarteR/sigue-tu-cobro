import { expect, it, vi } from "vitest";
vi.mock("@/server/api/trpc", async () => {
  const { initTRPC } = await import("@trpc/server");
  const t = initTRPC.create();
  return { createTRPCRouter: t.router, privateProcedure: t.procedure };
});
import { actorRouter } from "../../api/routers/actor";
it("rechaza identidad vacía tras normalizar espacios antes de insertar", async () => {
  const insert = vi.fn(() => ({
    values: () => ({ $returningId: async () => [{ id: "new" }] }),
  }));
  const caller = actorRouter.createCaller({
    user: { userId: "owner" },
    db: { insert },
  } as unknown as Parameters<typeof actorRouter.createCaller>[0]);
  await expect(
    caller.mutations.client.create({
      name: "   ",
      docNumber: "     ",
      docType: "CC",
      type: "client",
    }),
  ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  expect(insert).not.toHaveBeenCalled();
});
