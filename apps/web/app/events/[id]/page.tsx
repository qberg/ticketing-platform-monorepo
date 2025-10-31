import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "./BookingForm";
import { Event, EventDetailPageProps } from "../../types";

async function getEvent(id: number): Promise<Event | null> {
  try {
    const response = await fetch(
      `${process.env.API_URL || "http://localhost:3001"}/events/${id}`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error("Failed to fetch event");
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching event:", error);
    return null;
  }
}



export default async function EventDetailPage({
  params,
}: EventDetailPageProps) {
  const searchparams = await params;
  const eventId = parseInt(searchparams.id);

  if (isNaN(eventId)) {
    notFound();
  }

  const event = await getEvent(eventId);

  if (!event) {
    notFound();
  }

  const eventDate = new Date(event.eventDate);
  const isPriceIncreased = event.currentPrice > event.basePrice;
  const priceIncreasePercent =
    ((event.currentPrice - event.basePrice) / event.basePrice) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-light tracking-tight text-slate-100">
              Event Details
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
              <Link
                href="/my-bookings"
                className="text-slate-300 hover:text-white transition-colors"
              >
                My Bookings
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-16">
        <div className="space-y-8">
          {/* Event Header */}
          <div className="space-y-6">
            <div>
              <h2 className="text-4xl font-light text-slate-100 tracking-tight mb-4">
                {event.name}
              </h2>
              <p className="text-lg text-slate-400 leading-relaxed">
                {event.description}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center text-slate-300">
                  <svg
                    className="w-5 h-5 mr-3"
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
                  <span className="font-medium">{event.venue}</span>
                </div>
                <div className="flex items-center text-slate-300">
                  <svg
                    className="w-5 h-5 mr-3"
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
                  <span className="font-medium">
                    {eventDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Current Price</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-semibold text-slate-100">
                      ${Number(event.currentPrice).toFixed(2)}
                    </span>
                    {isPriceIncreased && (
                      <span className="text-sm bg-red-500/20 text-red-400 px-2 py-1 rounded">
                        +{priceIncreasePercent.toFixed(0)}%
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Base Price</span>
                  <span className="text-slate-300">
                    ${Number(event.basePrice).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Tickets Remaining</span>
                  <span className="text-slate-300 font-medium">
                    {event.remainingTickets} / {event.totalCapacity}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Availability Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Availability</span>
              <span className="text-slate-300 text-sm">
                {((event.remainingTickets / event.totalCapacity) * 100).toFixed(
                  1
                )}
                % remaining
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-3">
              <div
                className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                style={{
                  width: `${(event.remainingTickets / event.totalCapacity) * 100}%`,
                }}
              ></div>
            </div>
          </div>

          {/* Booking Form */}
          {event.remainingTickets > 0 ? (
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6">
              <h3 className="text-xl font-medium text-slate-100 mb-4">
                Book Tickets
              </h3>
              <BookingForm
                eventId={event.id}
                currentPrice={event.currentPrice}
              />
            </div>
          ) : (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-6 text-center">
              <h3 className="text-xl font-medium text-red-400 mb-2">
                Sold Out
              </h3>
              <p className="text-red-300">
                This event is fully booked. Check back for cancellations!
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
