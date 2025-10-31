import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-light tracking-tight text-slate-100">
              Dynamic Ticketing Platform
            </h1>
            <nav className="flex space-x-6">
              <Link href="/events" className="text-slate-300 hover:text-white transition-colors">
                Events
              </Link>
              <Link href="/my-bookings" className="text-slate-300 hover:text-white transition-colors">
                My Bookings
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-8 py-16">
        <div className="space-y-12">
          <div className="space-y-4">
            <h2 className="text-4xl font-light text-slate-100 tracking-tight">
              Intelligent Event Pricing
            </h2>
            <p className="text-lg text-slate-400 leading-relaxed max-w-2xl">
              Experience dynamic pricing that adjusts based on demand, time until event, 
              and remaining inventory. Get the best deals when you book early!
            </p>
          </div>

          <div className="grid gap-6 mt-12">
            <div className="group bg-slate-800/40 border border-slate-700/50 rounded-lg p-8 hover:bg-slate-800/60 transition-all duration-300">
              <h3 className="text-xl font-light text-slate-200 mb-3">
                🎯 Smart Pricing Algorithm
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Our pricing engine considers multiple factors: time until event, booking velocity, 
                and remaining inventory to ensure fair and dynamic pricing.
              </p>
            </div>

            <div className="group bg-slate-800/40 border border-slate-700/50 rounded-lg p-8 hover:bg-slate-800/60 transition-all duration-300">
              <h3 className="text-xl font-light text-slate-200 mb-3">
                🔒 Concurrency Protection
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Advanced transaction handling prevents overselling even during high-traffic periods. 
                Your bookings are secure and guaranteed.
              </p>
            </div>

            <div className="group bg-slate-800/40 border border-slate-700/50 rounded-lg p-8 hover:bg-slate-800/60 transition-all duration-300">
              <h3 className="text-xl font-light text-slate-200 mb-3">
                📊 Real-time Analytics
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Track event performance, revenue metrics, and booking patterns with comprehensive 
                analytics and reporting tools.
              </p>
            </div>

            <div className="group bg-slate-800/40 border border-slate-700/50 rounded-lg p-8 hover:bg-slate-800/60 transition-all duration-300">
              <h3 className="text-xl font-light text-slate-200 mb-3">
                ⚡ Modern Architecture
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Built with Next.js 15, Express.js, PostgreSQL, and Drizzle ORM for optimal 
                performance and developer experience.
              </p>
            </div>
          </div>

          <div className="mt-16 text-center">
            <Link 
              href="/events" 
              className="inline-flex items-center px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Browse Events
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}