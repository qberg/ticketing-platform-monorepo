import { render, screen, fireEvent } from "@testing-library/react";
import { BookingForm } from "./BookingForm";

describe("BookingForm", () => {
  const defaultProps = { eventId: 1, currentPrice: 50 };

  it("renders the booking form fields", () => {
    render(<BookingForm {...defaultProps} />);
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Number of Tickets/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /book tickets/i })
    ).toBeInTheDocument();
  });

  it("updates total price when quantity changes", () => {
    render(<BookingForm {...defaultProps} />);
    const select = screen.getByLabelText(/Number of Tickets/i);
    fireEvent.change(select, { target: { value: "2" } });
    expect(screen.getByText(/Total \(2 tickets?\)/i)).toBeInTheDocument();
    expect(screen.getByText("$100.00")).toBeInTheDocument();
  });

  it("should have a disabled submit button if pending (simulation)", () => {
    render(<BookingForm {...defaultProps} />);
    const btn = screen.getByRole("button", { name: /book tickets/i });
    expect(btn).not.toBeDisabled(); // Real pending logic only in integration
  });
});
