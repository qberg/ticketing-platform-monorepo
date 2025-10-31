"use server";

import { redirect } from "next/navigation";
import { CreateEventState } from "../types";

export async function createBooking(
  prevState: CreateEventState,
  formData: FormData
) {
  if (!(formData instanceof FormData)) {
    throw new TypeError("Expected FormData, got " + typeof formData);
  }

  const eventId = parseInt(formData.get("eventId") as string);
  const userEmail = formData.get("userEmail") as string;
  const quantity = parseInt(formData.get("quantity") as string);

  if (!userEmail || !quantity || quantity <= 0) {
    throw new Error("Invalid booking data");
  }

  const response = await fetch(
    `${process.env.API_URL || "http://localhost:3001"}/bookings`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        eventId,
        userEmail,
        quantity,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();

    if (response.status === 409) {
      return {
        error: error.error || "Booking failed. Please try again.",
        success: false,
      };
    }
    return {
      error: error.message || "Booking failed. Please try again.",
      success: false,
    };
  }

  const booking = await response.json();

  // Redirect to success page with booking details
  const searchParams = new URLSearchParams({
    bookingId: booking.booking.id.toString(),
    eventId: eventId.toString(),
    userEmail: userEmail,
    quantity: quantity.toString(),
    totalPrice: booking.totalPrice.toString(),
  });
  redirect(`/bookings/success?${searchParams.toString()}`);
}



export async function createEvent(
  prevState: CreateEventState,
  formData: FormData
) {
  const name = formData.get("name") as string;
  const description = (formData.get("description") as string) || "";
  const venue = formData.get("venue") as string;
  const eventDateLocal = formData.get("eventDate") as string; // from datetime-local
  const totalCapacity = parseInt(formData.get("totalCapacity") as string);
  const basePrice = parseFloat(formData.get("basePrice") as string);
  const priceFloor = formData.get("priceFloor")
    ? parseFloat(formData.get("priceFloor") as string)
    : undefined;
  const priceCeiling = formData.get("priceCeiling")
    ? parseFloat(formData.get("priceCeiling") as string)
    : undefined;

  if (!name || !venue || !eventDateLocal || !totalCapacity || !basePrice) {
    return {
      error: "Please fill in all required fields",
      success: false,
    } as CreateEventState;
  }

  // Build pricingRules from form fields to match @repo/database PricingRules interface
  const timeEnabled = formData.get("timeEnabled") === "on";
  const demandEnabled = formData.get("demandEnabled") === "on";
  const inventoryEnabled = formData.get("inventoryEnabled") === "on";

  const timeWeight =
    parseFloat((formData.get("timeWeight") as string) || "0.4") || 0;
  const demandWeight =
    parseFloat((formData.get("demandWeight") as string) || "0.3") || 0;
  const inventoryWeight =
    parseFloat((formData.get("inventoryWeight") as string) || "0.3") || 0;

  const rulesTime = [] as Array<{
    daysBeforeEvent: number;
    priceMultiplier: number;
  }>;
  const t1d = parseInt((formData.get("timeRule1Days") as string) || "");
  const t1m = parseFloat((formData.get("timeRule1Multiplier") as string) || "");
  if (!Number.isNaN(t1d) && !Number.isNaN(t1m))
    rulesTime.push({ daysBeforeEvent: t1d, priceMultiplier: t1m });
  const t2d = parseInt((formData.get("timeRule2Days") as string) || "");
  const t2m = parseFloat((formData.get("timeRule2Multiplier") as string) || "");
  if (!Number.isNaN(t2d) && !Number.isNaN(t2m))
    rulesTime.push({ daysBeforeEvent: t2d, priceMultiplier: t2m });
  const t3d = parseInt((formData.get("timeRule3Days") as string) || "");
  const t3m = parseFloat((formData.get("timeRule3Multiplier") as string) || "");
  if (!Number.isNaN(t3d) && !Number.isNaN(t3m))
    rulesTime.push({ daysBeforeEvent: t3d, priceMultiplier: t3m });

  const rulesDemand = [] as Array<{
    bookingsInLastHours: number;
    priceMultiplier: number;
  }>;
  const d1b = parseInt((formData.get("demandRule1Bookings") as string) || "");
  const d1m = parseFloat(
    (formData.get("demandRule1Multiplier") as string) || ""
  );
  if (!Number.isNaN(d1b) && !Number.isNaN(d1m))
    rulesDemand.push({ bookingsInLastHours: d1b, priceMultiplier: d1m });

  const rulesInventory = [] as Array<{
    remainingPercentage: number;
    priceMultiplier: number;
  }>;
  const i1r = parseFloat(
    (formData.get("inventoryRule1RemainingPercentage") as string) || ""
  );
  const i1m = parseFloat(
    (formData.get("inventoryRule1Multiplier") as string) || ""
  );
  if (!Number.isNaN(i1r) && !Number.isNaN(i1m))
    rulesInventory.push({ remainingPercentage: i1r, priceMultiplier: i1m });

  const pricingRules = {
    timeBased: { enabled: timeEnabled, weight: timeWeight, rules: rulesTime },
    demandBased: {
      enabled: demandEnabled,
      weight: demandWeight,
      rules: rulesDemand,
    },
    inventoryBased: {
      enabled: inventoryEnabled,
      weight: inventoryWeight,
      rules: rulesInventory,
    },
  };

  const response = await fetch(
    `${process.env.API_URL || "http://localhost:3001"}/events`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.ADMIN_API_KEY || "admin-key"}`,
      },
      body: JSON.stringify({
        name,
        description,
        venue,
        // convert local datetime to ISO string expected by API
        eventDate: new Date(eventDateLocal).toISOString(),
        totalCapacity,
        basePrice,
        priceFloor,
        priceCeiling,
        pricingRules,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    return {
      error: error.error || error.message || "Failed to create event",
      success: false,
    } as CreateEventState;
  }

  const created = await response.json();
  redirect(`/events/${created.id}`);
}
