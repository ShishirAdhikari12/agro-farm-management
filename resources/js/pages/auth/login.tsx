import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    demoCredentials: {
        email: string;
        password: string;
    };
};

export default function Login({
    status,
    canResetPassword,
    demoCredentials,
}: Props) {
    return (
        <>
            <Head title="Log in" />

            <Card className="gap-0 rounded-2xl border-border/70 bg-card shadow-lg shadow-primary/5">
                <CardContent className="space-y-6 p-6 sm:p-8">
                    <div className="space-y-2">
                        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                            Staff portal
                        </p>
                        <h2 className="text-2xl font-semibold tracking-tight">
                            Welcome back
                        </h2>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                            Sign in with your email and password to manage the
                            farm.
                        </p>
                    </div>

                    {status && (
                        <div className="rounded-md bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
                            {status}
                        </div>
                    )}

                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
                        <p className="font-semibold text-foreground">
                            Try the read-only demo
                        </p>
                        <p className="mt-1 text-muted-foreground">
                            You can explore the portal, but demo accounts cannot
                            upload images or save changes.
                        </p>
                        <dl className="mt-3 grid gap-1">
                            <div>
                                <dt className="inline font-medium">Email: </dt>
                                <dd className="inline">
                                    {demoCredentials.email}
                                </dd>
                            </div>
                            <div>
                                <dt className="inline font-medium">
                                    Password:{' '}
                                </dt>
                                <dd className="inline">
                                    {demoCredentials.password}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <Form
                        {...store.form()}
                        resetOnSuccess={['password']}
                        className="flex flex-col gap-6"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-5">
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">
                                            Email address
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            name="email"
                                            required
                                            autoFocus
                                            tabIndex={1}
                                            autoComplete="email"
                                            placeholder="you@example.com"
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="grid gap-2">
                                        <div className="flex items-center">
                                            <Label htmlFor="password">
                                                Password
                                            </Label>
                                            {canResetPassword && (
                                                <TextLink
                                                    href={request()}
                                                    className="ml-auto text-sm"
                                                    tabIndex={5}
                                                >
                                                    Forgot password?
                                                </TextLink>
                                            )}
                                        </div>
                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            required
                                            tabIndex={2}
                                            autoComplete="current-password"
                                            placeholder="Enter your password"
                                        />
                                        <InputError message={errors.password} />
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <Checkbox
                                            id="remember"
                                            name="remember"
                                            tabIndex={3}
                                        />
                                        <Label htmlFor="remember">
                                            Remember me
                                        </Label>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="mt-1 w-full"
                                        tabIndex={4}
                                        disabled={processing}
                                        data-test="login-button"
                                    >
                                        {processing && <Spinner />}
                                        Sign in to dashboard
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </CardContent>
            </Card>

            <p className="text-center text-xs text-muted-foreground">
                Staff, editors, and read-only demo access
            </p>
        </>
    );
}

Login.layout = {
    title: 'Farm management portal',
    description: 'Secure access for farm staff.',
};
