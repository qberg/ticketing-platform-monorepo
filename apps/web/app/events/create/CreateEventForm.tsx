"use client";

import React from "react";
import toast, { Toaster } from "react-hot-toast";
import { createEvent } from "../../lib/actions";

export function CreateEventForm() {
  const [state, formAction, isPending] = React.useActionState(createEvent, {
    error: null,
    success: false,
  });

  const timeBaseWeight = Number(process.env.NEXT_PUBLIC_TIME_WEIGHT ?? 1);
  const demandBaseWeight = Number(process.env.NEXT_PUBLIC_DEMAND_WEIGHT ?? 0.3);
  const inventoryBaseWeight = Number(
    process.env.NEXT_PUBLIC_INVENTORY_WEIGHT ?? 0.3
  );

  React.useEffect(() => {
    if (state?.error) toast.error(state.error);
  }, [state]);

  return (
    <>
      <Toaster position="top-right" />
      <form action={formAction} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-slate-300 mb-2"
            >
              Name
            </label>
            <input
              id="name"
              name="name"
              required
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label
              htmlFor="venue"
              className="block text-sm font-medium text-slate-300 mb-2"
            >
              Venue
            </label>
            <input
              id="venue"
              name="venue"
              required
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label
              htmlFor="eventDate"
              className="block text-sm font-medium text-slate-300 mb-2"
            >
              Event Date
            </label>
            <input
              id="eventDate"
              name="eventDate"
              type="datetime-local"
              required
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label
              htmlFor="totalCapacity"
              className="block text-sm font-medium text-slate-300 mb-2"
            >
              Total Capacity
            </label>
            <input
              id="totalCapacity"
              name="totalCapacity"
              type="number"
              min={1}
              required
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label
              htmlFor="basePrice"
              className="block text-sm font-medium text-slate-300 mb-2"
            >
              Base Price
            </label>
            <input
              id="basePrice"
              name="basePrice"
              type="number"
              step="0.01"
              min={0}
              required
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label
              htmlFor="priceFloor"
              className="block text-sm font-medium text-slate-300 mb-2"
            >
              Price Floor (optional)
            </label>
            <input
              id="priceFloor"
              name="priceFloor"
              type="number"
              step="0.01"
              min={0}
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label
              htmlFor="priceCeiling"
              className="block text-sm font-medium text-slate-300 mb-2"
            >
              Price Ceiling (optional)
            </label>
            <input
              id="priceCeiling"
              name="priceCeiling"
              type="number"
              step="0.01"
              min={0}
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-slate-300 mb-2"
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Time-based rule config */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-slate-200 font-medium">Time-based Rules</h3>
            <label className="text-sm text-slate-300">
              <input
                type="checkbox"
                name="timeEnabled"
                className="mr-2"
                defaultChecked
              />
              Enable
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Weight
              </label>
              <input
                name="timeWeight"
                type="number"
                step="0.01"
                min={0}
                max={1}
                defaultValue={timeBaseWeight}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Rule 1: Days before
              </label>
              <input
                name="timeRule1Days"
                type="number"
                min={0}
                defaultValue={30}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Rule 1: Multiplier
              </label>
              <input
                name="timeRule1Multiplier"
                type="number"
                step="0.01"
                min={0}
                defaultValue={1.0}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Rule 2: Days before
              </label>
              <input
                name="timeRule2Days"
                type="number"
                min={0}
                defaultValue={7}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Rule 2: Multiplier
              </label>
              <input
                name="timeRule2Multiplier"
                type="number"
                step="0.01"
                min={0}
                defaultValue={1.2}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Rule 3: Days before
              </label>
              <input
                name="timeRule3Days"
                type="number"
                min={0}
                defaultValue={1}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Rule 3: Multiplier
              </label>
              <input
                name="timeRule3Multiplier"
                type="number"
                step="0.01"
                min={0}
                defaultValue={1.5}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Demand-based rule config */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-slate-200 font-medium">Demand-based Rules</h3>
            <label className="text-sm text-slate-300">
              <input
                type="checkbox"
                name="demandEnabled"
                className="mr-2"
                defaultChecked
              />{" "}
              Enable
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Weight
              </label>
              <input
                name="demandWeight"
                type="number"
                step="0.01"
                min={0}
                max={1}
                defaultValue={demandBaseWeight}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Rule 1: Bookings in last hours
              </label>
              <input
                name="demandRule1Bookings"
                type="number"
                min={0}
                defaultValue={10}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Rule 1: Multiplier
              </label>
              <input
                name="demandRule1Multiplier"
                type="number"
                step="0.01"
                min={0}
                defaultValue={1.15}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Inventory-based rule config */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-slate-200 font-medium">
              Inventory-based Rules
            </h3>
            <label className="text-sm text-slate-300">
              <input
                type="checkbox"
                name="inventoryEnabled"
                className="mr-2"
                defaultChecked
              />{" "}
              Enable
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Weight
              </label>
              <input
                name="inventoryWeight"
                type="number"
                step="0.01"
                min={0}
                max={1}
                defaultValue={inventoryBaseWeight}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Rule 1: Remaining % threshold
              </label>
              <input
                name="inventoryRule1RemainingPercentage"
                type="number"
                step="0.01"
                min={0}
                max={100}
                defaultValue={20}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Rule 1: Multiplier
              </label>
              <input
                name="inventoryRule1Multiplier"
                type="number"
                step="0.01"
                min={0}
                defaultValue={1.25}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
          >
            {isPending ? "Creating..." : "Create Event"}
          </button>
        </div>
      </form>
    </>
  );
}
