"use client";

import React from "react";
import toast, { Toaster } from "react-hot-toast";
import { createBooking } from "../../lib/actions";
import { BookingFormProps } from "../../types";

export function BookingForm({ eventId, currentPrice }: BookingFormProps) {
  const [state, formAction, isPending] = React.useActionState(
    createBooking,
    { error: null, success: false }
  );

  const [quantity, setQuantity] = React.useState<number>(1);
  const totalPrice = quantity * currentPrice;

  React.useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) toast.success("Booking successful!");
  }, [state]);

  return (
    <>
      <Toaster position="top-right" />
      <form action={formAction} className="space-y-4">
        {/* Hidden event ID */}
        <input type="hidden" name="eventId" value={eventId} />

        {/* Email input */}
        <div>
          <label
            htmlFor="userEmail"
            className="block text-sm font-medium text-slate-300 mb-2"
          >
            Email Address
          </label>
          <input
            type="email"
            id="userEmail"
            name="userEmail"
            required
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="your@email.com"
          />
        </div>

        {/* Quantity select */}
        <div>
          <label
            htmlFor="quantity"
            className="block text-sm font-medium text-slate-300 mb-2"
          >
            Number of Tickets
          </label>
          <select
            id="quantity"
            name="quantity"
            required
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
              <option key={num} value={num}>
                {num} ticket{num > 1 ? "s" : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Dynamic price summary */}
        <PriceSummary currentPrice={currentPrice} quantity={quantity} />

        <SubmitButton pending={isPending} />
      </form>
    </>
  );
}

function SubmitButton({ pending }: { pending: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50"
    >
      {pending ? "Booking..." : "Book Tickets"}
    </button>
  );
}

function PriceSummary({
  currentPrice,
  quantity,
}: {
  currentPrice: number;
  quantity: number;
}) {
  const totalPrice = currentPrice * quantity;

  return (
    <div className="bg-slate-700/50 rounded-lg p-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-slate-400">Price per ticket</span>
        <span className="text-slate-300">${currentPrice.toFixed(2)}</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-slate-200 font-medium">
          Total ({quantity} ticket{quantity > 1 ? "s" : ""})
        </span>
        <span className="text-slate-100 font-semibold text-lg">
          ${totalPrice.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
