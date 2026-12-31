import { Link } from '@inertiajs/react';
import { ArrowRight, CalendarDays, Sprout } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import visitBookings from '@/routes/visit-bookings';

const visitIdeas = ['Farm tour', 'Educational visit', 'Livestock visit'];

export default function AgroTourismPreview() {
    return (
        <section
            aria-labelledby="agro-tourism-heading"
            className="scroll-reveal mt-10 md:mt-14"
        >
            <Card className="overflow-hidden border-border bg-sidebar p-0 text-sidebar-foreground shadow-none">
                <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center lg:p-10">
                    <div>
                        <p className="inline-flex items-center gap-2 text-sm font-medium tracking-wide text-sidebar-primary uppercase">
                            <Sprout aria-hidden="true" className="size-4" />
                            Come see the farm
                        </p>
                        <h2
                            id="agro-tourism-heading"
                            className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl"
                        >
                            Experience farm life in person.
                        </h2>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-sidebar-foreground/75 sm:text-base">
                            Plan a visit to learn, explore, and connect with
                            everyday life at the farm.
                        </p>
                        <ul className="mt-5 flex flex-wrap gap-2">
                            {visitIdeas.map((idea) => (
                                <li
                                    key={idea}
                                    className="rounded-full border border-sidebar-border bg-sidebar-accent px-3 py-1.5 text-xs font-medium"
                                >
                                    {idea}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <Button
                        asChild
                        size="lg"
                        className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 md:w-auto"
                    >
                        <Link href={visitBookings.create().url}>
                            <CalendarDays
                                aria-hidden="true"
                                className="size-4"
                            />
                            Book a visit
                            <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                    </Button>
                </div>
            </Card>
        </section>
    );
}
