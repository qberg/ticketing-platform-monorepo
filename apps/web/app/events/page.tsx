import Link from 'next/link';
import { Event } from "../types";

async function getEvents(): Promise<Event[]> {
  try {
    const response = await fetch(`${process.env.API_URL || 'http://localhost:3001'}/events`, {
      cache: 'no-store', // Always fetch fresh data
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch events');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching events:', error);
    return [];
  }
}

export default async function EventsPage() {
  const events = await getEvents();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-light tracking-tight text-slate-100">
              Events
            </h1>
            <nav className="flex space-x-6 items-center">
              <Link href="/" className="text-slate-300 hover:text-white transition-colors">
                Home
              </Link>
              <Link href="/my-bookings" className="text-slate-300 hover:text-white transition-colors">
                My Bookings
              </Link>
              <Link href="/events/create" className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm font-medium">
                Create Event
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-16">
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl font-light text-slate-100 tracking-tight">
              Upcoming Events
            </h2>
            <p className="text-lg text-slate-400 leading-relaxed">
              Discover events with dynamic pricing that adjusts based on demand and availability.
            </p>
          </div>

          {events.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-slate-400 text-lg">No events available at the moment.</div>
              <p className="text-slate-500 mt-2">Check back later for new events!</p>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => {
                const eventDate = new Date(event.eventDate);
                const isPriceIncreased = event.currentPrice > event.basePrice;
                const priceIncreasePercent = ((event.currentPrice - event.basePrice) / event.basePrice) * 100;

                return (
                  <div key={event.id} className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6 hover:bg-slate-800/60 transition-all duration-300">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-medium text-slate-100 mb-2">{event.name}</h3>
                        <p className="text-slate-400 text-sm line-clamp-2">{event.description}</p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center text-slate-300 text-sm">
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {event.venue}
                        </div>
                        <div className="flex items-center text-slate-300 text-sm">
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {eventDate.toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 text-sm">Current Price</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-xl font-semibold text-slate-100">
                              ${event.currentPrice.toFixed(2)}
                            </span>
                            {isPriceIncreased && (
                              <span className="text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded">
                                +{priceIncreasePercent.toFixed(0)}%
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 text-sm">Tickets Remaining</span>
                          <span className="text-slate-300 font-medium">
                            {event.remainingTickets} / {event.totalCapacity}
                          </span>
                        </div>

                        <div className="w-full bg-slate-700 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                            style={{ 
                              width: `${(event.remainingTickets / event.totalCapacity) * 100}%` 
                            }}
                          ></div>
                        </div>
                      </div>

                      <div className="pt-4">
                        <Link 
                          href={`/events/${event.id}`}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors text-center block"
                        >
                          View Details & Book
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
