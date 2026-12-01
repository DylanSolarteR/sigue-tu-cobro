// @vitest-environment jsdom
import type { ReactElement } from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import DownloadPDFButton from "@/components/generatePDF";
import type {
  billing_statement,
  billing_statement_item,
} from "@/types/billing-statement";
const mocks = vi.hoisted(() => ({ items: vi.fn(), pdf: vi.fn() }));
vi.mock("@/actions/billing-statement.api", () => ({
  getBillingStatementDetails: mocks.items,
}));
vi.mock("@react-pdf/renderer", () => ({
  StyleSheet: { create: (styles: unknown) => styles },
  Page: () => null,
  Text: () => null,
  View: () => null,
  Document: () => null,
  pdf: mocks.pdf,
}));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
it("construye un PDF cuyo total coincide con los conceptos tras una edición externa", async () => {
  const actor = { name: "Cliente", docType: "CC" as const, docNumber: "12345" };
  const account = {
    id: "b",
    client_id: "c",
    creditor_id: "a",
    client: actor,
    creditor: actor,
    status: "pending",
    payDate: "2026-01-01",
    extraInfo: "",
    amount: 100,
  };
  mocks.items.mockResolvedValue({
    success: true,
    data: {
      account: { ...account, amount: 200 },
      items: [
        { id: "i", desc: "Servicio actualizado en otra pestaña", amount: 200 },
      ],
    },
  });
  mocks.pdf.mockReturnValue({
    toBlob: async () => {
      throw new Error("Detener después de construir el documento");
    },
  });
  render(<DownloadPDFButton data={account} />);
  fireEvent.click(screen.getByRole("button", { name: "Descargar PDF" }));
  await waitFor(() => expect(mocks.pdf).toHaveBeenCalledTimes(1));
  const document = mocks.pdf.mock.calls[0]![0] as ReactElement<{
    data: billing_statement;
    items: billing_statement_item[];
  }>;
  expect(document.props.data.amount).toBe(
    document.props.items.reduce((sum, item) => sum + item.amount, 0),
  );
});
