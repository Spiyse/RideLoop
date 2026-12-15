export default function Rides({ bikes = [] }) {
    return (
        <main className="min-h-screen bg-zinc-950 px-6 py-12 text-white">
            <div className="mx-auto max-w-5xl">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-400">
                    RideLoop
                </p>
                <h1 className="mt-3 text-4xl font-bold">Find your next ride</h1>
                <p className="mt-2 text-zinc-400">
                    Bikes and pickup points from the database.
                </p>

                {bikes.length === 0 ? (
                    <p className="mt-8 rounded-xl border border-white/10 p-6 text-zinc-300">
                        No bikes found. Add bikes to the database and refresh this page.
                    </p>
                ) : (
                    <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {bikes.map((bike) => {
                            const status = (bike.status || '').toLowerCase().replace(/[^a-z]/g, '');
                            const isAvailable = status === 'aktivs';
                            const isMaintenance = status === 'apkope';
                            const statusClass = isAvailable
                                ? 'bg-emerald-400/10 text-emerald-300'
                                : isMaintenance
                                    ? 'bg-amber-400/10 text-amber-300'
                                    : 'bg-white/10 text-zinc-300';

                            return (
                                <article
                                    key={bike.id}
                                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <h2 className="text-xl font-semibold">{bike.code}</h2>
                                            <p className="mt-1 text-sm text-zinc-400">{bike.city}</p>
                                        </div>
                                        <span className={'rounded-full px-3 py-1 text-xs ' + statusClass}>
                                            {(bike.status || 'Unknown').trim()}
                                        </span>
                                    </div>

                                    <p className="mt-6 font-medium">{bike.station}</p>
                                    {bike.address && (
                                        <p className="mt-1 text-sm text-zinc-400">{bike.address}</p>
                                    )}
                                </article>
                            );
                        })}
                    </section>
                )}
            </div>
        </main>
    );
}
