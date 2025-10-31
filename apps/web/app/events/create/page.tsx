import Link from "next/link";
import { CreateEventForm } from "./CreateEventForm";

export default function CreateEventPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-light tracking-tight text-slate-100">
              Create Event
            </h1>
            <nav className="flex space-x-6">
              <Link
                href="/events"
                className="text-slate-300 hover:text-white transition-colors"
              >
                Back to Events
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-8 py-12">
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6">
          <CreateEventForm />
        </div>
      </main>
    </div>
  );
}
