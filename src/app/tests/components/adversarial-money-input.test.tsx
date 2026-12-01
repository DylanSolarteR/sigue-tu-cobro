// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import MoneyInput from "@/components/dashboard/MoneyInput";

afterEach(cleanup);

it.each(["1.5", "12.50", "1..000"])(
  "rechaza %s sin reinterpretarlo como pesos enteros",
  (input) => {
    const change = vi.fn();
    render(<MoneyInput id="amount" value="" onChange={change} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: input } });
    expect(change).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toBeTruthy();
  },
);

it("permite borrar dígitos de un importe formateado sin bloquear la edición", () => {
  const change = vi.fn();
  render(<MoneyInput id="amount" value="1234" onChange={change} />);
  fireEvent.input(screen.getByRole("textbox"), {
    target: { value: "1.23" },
    inputType: "deleteContentBackward",
  });
  expect(change).toHaveBeenCalledWith("123");
});
