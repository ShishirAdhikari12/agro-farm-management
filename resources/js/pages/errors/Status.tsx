import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Sprout } from 'lucide-react';
import { Button } from '@/components/ui/button';

type ErrorStatus = 403 | 404 | 500;

type Props = {
    status: ErrorStatus;
    farmName: string;
    logoUrl: string;
    homeHref: string;
    actionHref: string;
    actionLabel: string;
};

const errorContent: Record<
    ErrorStatus,
    { title: string; description: string; label: string }
> = {
    403: {
        title: 'You do not have permission to access this page.',
        description: 'Please return to a page you are allowed to visit.',
        label: 'Access restricted',
    },
    404: {
        title: 'Page not found.',
        description: 'The requested page may have been moved or removed.',
        label: 'A wrong turn on the farm',
    },
    500: {
        title: 'Something went wrong on our server.',
        description: 'Please try again later.',
        label: 'Temporary setback',
    },
};

function FarmIllustration() {
    return (
        <svg
            aria-label="A sunny farm with green fields and a barn"
            className="h-auto w-full max-w-xl"
            role="img"
            viewBox="0 0 640 420"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle cx="488" cy="82" r="42" className="fill-secondary/80" />
            <path
                d="M32 286C104 200 191 206 272 286C354 180 476 190 608 284V392H32V286Z"
                className="fill-primary/10"
            />
            <path
                d="M32 322C130 252 239 264 322 330C418 257 523 270 608 326V392H32V322Z"
                className="fill-primary/20"
            />
            <path
                d="M224 284V178L318 112L412 178V284"
                className="fill-background stroke-primary"
                strokeWidth="9"
                strokeLinejoin="round"
            />
            <path
                d="M204 184L318 104L432 184M281 284V221C281 200.565 297.565 184 318 184C338.435 184 355 200.565 355 221V284"
                className="stroke-primary"
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M70 352C164 314 242 318 314 354M351 361C430 318 513 317 582 344"
                className="stroke-primary/60"
                strokeWidth="7"
                strokeLinecap="round"
            />
            <path
                d="M117 292V246M103 260C105 239 117 228 136 228C136 247 128 260 117 265M117 276C110 259 98 253 82 256C85 272 97 282 117 283"
                className="stroke-primary"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M520 296V250M506 264C508 243 520 232 539 232C539 251 531 264 520 269M520 280C513 263 501 257 485 260C488 276 500 286 520 287"
                className="stroke-primary"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function Status({
    status,
    farmName,
    logoUrl,
    homeHref,
    actionHref,
    actionLabel,
}: Props) {
    const content = errorContent[status];

    return (
        <div className="flex min-h-svh flex-col bg-background">
            <Head title={`${status} ${content.label}`} />

            <header className="mx-auto w-full max-w-6xl px-5 py-5 sm:px-8 sm:py-7">
                <Link
                    href={homeHref}
                    aria-label={`Go to ${farmName} homepage`}
                    className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                    <img
                        src={logoUrl}
                        alt=""
                        className="size-12 rounded-lg object-contain"
                        width="48"
                        height="48"
                    />
                    <span className="max-w-64 text-sm leading-tight font-semibold text-foreground sm:text-base">
                        {farmName}
                    </span>
                </Link>
            </header>

            <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-5 pb-12 sm:px-8 lg:grid-cols-2 lg:gap-14 lg:pb-16">
                <section className="order-2 max-w-xl lg:order-1">
                    <p className="inline-flex items-center gap-2 rounded-full bg-secondary/50 px-3 py-1.5 text-sm font-semibold text-foreground">
                        <Sprout
                            aria-hidden="true"
                            className="size-4 text-primary"
                        />
                        {status} · {content.label}
                    </p>
                    <h1 className="mt-5 text-3xl leading-tight font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                        {content.title}
                    </h1>
                    <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                        {content.description}
                    </p>
                    <Button asChild size="lg" className="mt-7">
                        <Link href={actionHref}>
                            <ArrowLeft aria-hidden="true" />
                            {actionLabel}
                        </Link>
                    </Button>
                </section>

                <div className="order-1 flex justify-center lg:order-2">
                    <FarmIllustration />
                </div>
            </main>
        </div>
    );
}
