// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import ItemsManager from "@/components/dashboard/billing-statements/ItemsManager";
const mocks = vi.hoisted(() => ({ list: vi.fn(), update: vi.fn() }));
vi.mock("@/actions/billing-statement.item.api", () => ({
  getPendingItemsByClient: mocks.list,
  updateBillingStatementItem: mocks.update,
  createPendingItem: vi.fn(),
  deleteBillingStatementItem: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
it("conserva el borrador de otro ítem al guardar el primero", async () => {
  const result = {
    success: true,
    data: [
      { id: "i1", desc: "Primero", amount: 100 },
      { id: "i2", desc: "Segundo", amount: 200 },
    ],
  };
  let finish!: (value: typeof result) => void;
  mocks.list.mockResolvedValueOnce(result).mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  mocks.update.mockResolvedValue({ success: true, message: "Guardado" });
  render(
    <ItemsManager
      clients={[
        { id: "c", name: "Cliente", docType: "CC", docNumber: "12345" },
      ]}
    />,
  );
  fireEvent.click(screen.getByRole("combobox", { name: "Cliente" }));
  fireEvent.click(screen.getByRole("option", { name: "Cliente" }));
  fireEvent.click(await screen.findByRole("button", { name: /Primero/ }));
  fireEvent.click(screen.getByRole("button", { name: /Segundo/ }));
  fireEvent.change(
    screen.getByRole("textbox", { name: "Descripción de Primero" }),
    { target: { value: "Primero editado" } },
  );
  fireEvent.change(
    screen.getByRole("textbox", { name: "Descripción de Segundo" }),
    { target: { value: "Borrador sin guardar" } },
  );
  const form = screen
    .getByRole("textbox", { name: "Descripción de Primero" })
    .closest("form")!;
  fireEvent.click(within(form).getByRole("button", { name: "Guardar ítem" }));
  await waitFor(() => expect(mocks.list).toHaveBeenCalledTimes(2));
  finish(result);
  const second = await screen.findByRole("button", { name: /Segundo/ });
  if (second.getAttribute("aria-expanded") === "false") fireEvent.click(second);
  expect(
    screen.getByRole<HTMLInputElement>("textbox", {
      name: "Descripción de Segundo",
    }).value,
  ).toBe("Borrador sin guardar");
});
