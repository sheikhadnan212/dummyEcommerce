import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QuantityPicker } from "@/components/QuantityPicker/QuantityPicker";

describe("QuantityPicker", () => {
  it("renders the value", () => {
    render(<QuantityPicker value={3} min={1} max={10} onChange={() => {}} />);
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("disables minus when at min", () => {
    render(<QuantityPicker value={1} min={1} max={10} onChange={() => {}} />);
    expect(screen.getByLabelText("Decrease quantity")).toBeDisabled();
  });

  it("disables plus when at max (quantity cap)", () => {
    render(<QuantityPicker value={10} min={1} max={10} onChange={() => {}} />);
    expect(screen.getByLabelText("Increase quantity")).toBeDisabled();
  });

  it("calls onChange with next value", () => {
    const onChange = vi.fn();
    render(<QuantityPicker value={2} min={1} max={10} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Increase quantity"));
    expect(onChange).toHaveBeenCalledWith(3);
    fireEvent.click(screen.getByLabelText("Decrease quantity"));
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it("never goes below min or above max via repeated clicks", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <QuantityPicker value={1} min={1} max={3} onChange={onChange} />,
    );
    const plus = screen.getByLabelText("Increase quantity");
    fireEvent.click(plus);
    expect(onChange).toHaveBeenLastCalledWith(2);
    rerender(<QuantityPicker value={3} min={1} max={3} onChange={onChange} />);
    expect(screen.getByLabelText("Increase quantity")).toBeDisabled();
  });
});
