import { render, screen, fireEvent } from "@testing-library/react";
import MyBookingsClient from "./MyBookingsClient";

describe("MyBookingsClient", () => {
  it("renders email input and button", () => {
    render(<MyBookingsClient />);
    expect(screen.getByPlaceholderText(/your@email.com/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /view bookings/i })
    ).toBeInTheDocument();
  });

  it("shows a No bookings found message if submitted but no results", () => {
    render(<MyBookingsClient />);
    fireEvent.change(screen.getByPlaceholderText(/your@email.com/i), {
      target: { value: "test@example.com" },
    });
    const btn = screen.getByRole("button", { name: /view bookings/i });
    fireEvent.click(btn);
    expect(screen.getByText(/no bookings found/i)).toBeInTheDocument();
  });
});
