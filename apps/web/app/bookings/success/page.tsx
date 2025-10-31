import { redirect } from "next/navigation";
import type { BookingSuccessPageProps } from "../../types";

export default async function BookingSuccessPage({ searchParams }: BookingSuccessPageProps) {
  const { bookingId, eventId, userEmail, quantity, totalPrice } =
    await searchParams || {};

  if (!bookingId || !eventId || !userEmail || !quantity || !totalPrice) {
    redirect("/events");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-light tracking-tight text-slate-100">
              Booking Confirmation
            </h1>
            <nav className="flex space-x-6">
              <a
                href="/"
                className="text-slate-300 hover:text-white transition-colors"
              >
                Home
              </a>
              <a
                href="/events"
                className="text-slate-300 hover:text-white transition-colors"
              >
                Events
              </a>
              <a
                href="/my-bookings"
                className="text-slate-300 hover:text-white transition-colors"
              >
                My Bookings
              </a>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-8 py-16">
        <div className="text-center space-y-8">
          {/* Success Icon */}
          <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          {/* Success Message */}
          <div className="space-y-4">
            <h2 className="text-3xl font-light text-slate-100 tracking-tight">
              Booking Confirmed!
            </h2>
            <p className="text-lg text-slate-400 leading-relaxed">
              Your tickets have been successfully booked. You'll receive a
              confirmation email shortly.
            </p>
          </div>

          {/* Booking Details */}
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-8 space-y-6">
            <h3 className="text-xl font-medium text-slate-100">
              Booking Details
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Booking ID</span>
                <span className="text-slate-300 font-mono text-sm">
                  {bookingId}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400">Event ID</span>
                <span className="text-slate-300">{eventId}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400">Email</span>
                <span className="text-slate-300">{userEmail}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400">Tickets</span>
                <span className="text-slate-300">{quantity}</span>
              </div>

              <div className="border-t border-slate-700 pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-200 font-medium">Total Paid</span>
                  <span className="text-slate-100 font-semibold text-xl">
                    ${parseFloat(totalPrice).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-6">
            <h4 className="text-blue-400 font-medium mb-2">What's Next?</h4>
            <ul className="text-blue-300 text-sm space-y-1 text-left">
              <li>• Check your email for booking confirmation</li>
              <li>• Arrive at the venue 30 minutes before the event</li>
              <li>• Bring a valid ID and your booking confirmation</li>
              <li>• Contact support if you have any questions</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/my-bookings"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
            >
              View My Bookings
            </a>
            <a
              href="/events"
              className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium py-3 px-6 rounded-lg transition-colors"
            >
              Browse More Events
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
