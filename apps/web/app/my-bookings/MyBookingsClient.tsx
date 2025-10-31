"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UserBooking } from "../types";

export default function MyBookingsPage() {
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<UserBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function fetchBookings() {
    if (!email) {
      setError("Please enter a valid email address");
      return;
    }

    try {
      setError(null);
      setLoading(true);
      setSubmitted(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}/bookings?userEmail=${encodeURIComponent(email)}`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch user bookings");
      }

      const data = await response.json();
      setBookings(data);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setError("Unable to load bookings. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
          <h1 className="text-3xl font-light tracking-tight text-slate-100">
            My Bookings
          </h1>
          <nav className="flex space-x-6">
            <Link
              href="/"
              className="text-slate-300 hover:text-white transition-colors"
            >
              Home
            </Link>
            <Link
              href="/events"
              className="text-slate-300 hover:text-white transition-colors"
            >
              Events
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-16 space-y-10">
        {/* Email input section */}
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6 shadow-lg">
          <h2 className="text-2xl font-light text-slate-100 mb-4">
            Find Your Bookings
          </h2>
          <p className="text-slate-400 mb-4">
            Enter your email address to view all your event bookings.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={fetchBookings}
              disabled={loading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? "Loading..." : "View Bookings"}
            </button>
          </div>

          {error && (
            <p className="text-red-400 mt-3 text-sm font-medium">{error}</p>
          )}
        </div>

        {/* Bookings Section */}
        {submitted && (
          <>
            {bookings.length === 0 && !loading ? (
              <div className="text-center py-16">
                <div className="text-slate-400 text-lg mb-4">No bookings found</div>
                <p className="text-slate-500 mb-6">
                  We couldn’t find any bookings for <strong>{email}</strong>.
                </p>
                <Link
                  href="/events"
                  className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                >
                  Browse Events
                  <svg
                    className="ml-2 w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {bookings.map(({ booking, event }) => {
                  const eventDate = new Date(event.eventDate);
                  const bookingDate = new Date(booking.bookingTimestamp);
                  const pricePaid = parseFloat(booking.pricePaid);
                  const currentUnitPrice = parseFloat(event.currentPrice);
                  const currentTotalPrice = currentUnitPrice * booking.quantity;
                  const priceDifference = currentTotalPrice - pricePaid;
                  const epsilon = 0.005; // treat near-zero as zero after currency rounding
                  const isZero = Math.abs(priceDifference) < epsilon;
                  const isGoodDeal = priceDifference > 0 && !isZero;

                  return (
                    <div
                      key={booking.id}
                      className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6"
                    >
                      <div className="space-y-4">
                        {/* Event Header */}
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <h3 className="text-xl font-medium text-slate-100">
                              {event.name}
                            </h3>
                            <p className="text-slate-400 text-sm">
                              {event.description}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-slate-400">
                              Booking #{booking.id}
                            </div>
                            <div className="text-xs text-slate-500">
                              {bookingDate.toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Event Details */}
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center text-slate-300 text-sm">
                              <svg
                                className="w-4 h-4 mr-2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                              </svg>
                              {event.venue}
                            </div>
                            <div className="flex items-center text-slate-300 text-sm">
                              <svg
                                className="w-4 h-4 mr-2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                              {eventDate.toLocaleDateString("en-US", {
                                weekday: "long",
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-slate-400 text-sm">Tickets</span>
                              <span className="text-slate-300">
                                {booking.quantity}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-slate-400 text-sm">Email</span>
                              <span className="text-slate-300 text-sm">
                                {booking.userEmail}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Pricing Comparison */}
                        <div className="bg-slate-700/50 rounded-lg p-4">
                          <h4 className="text-slate-200 font-medium mb-3">
                            Pricing Comparison
                          </h4>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-slate-400">Price Paid</span>
                              <span className="text-slate-300">
                                ${pricePaid.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-slate-400">Current Price</span>
                              <span className="text-slate-300">
                                ${currentTotalPrice.toFixed(2)}
                              </span>
                            </div>
                            <div className="border-t border-slate-600 pt-2">
                              <div className="flex justify-between items-center">
                                <span className="text-slate-200 font-medium">
                                  Savings
                                </span>
                                <span
                                  className={`font-semibold ${isZero
                                      ? "text-slate-300"
                                      : isGoodDeal
                                        ? "text-green-400"
                                        : "text-slate-300"
                                    }`}
                                >
                                  {isZero
                                    ? "$0.00"
                                    : `${isGoodDeal ? "+" : "-"}$${Math.abs(priceDifference).toFixed(2)}`}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-green-400 text-sm font-medium">
                              Confirmed
                            </span>
                          </div>
                          <Link
                            href={`/events/${event.id}`}
                            className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
                          >
                            View Event Details →
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
