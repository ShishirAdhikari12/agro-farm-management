import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import userRoutes from '@/routes/admin/users';

type ManagedRole = 'staff' | 'editor';

type ManagedUser = {
    id: number;
    name: string;
    email: string;
    role: ManagedRole;
    disabled: boolean;
    updated_at: string | null;
};

type RoleOption = {
    value: ManagedRole;
    label: string;
};

type Props = {
    users: Paginated<ManagedUser>;
    filters: { search: string };
    roles: RoleOption[];
};

function ManagedUserRow({
    user,
    roles,
}: {
    user: ManagedUser;
    roles: RoleOption[];
}) {
    const form = useForm({
        name: user.name,
        email: user.email,
        role: user.role,
        password: '',
        password_confirmation: '',
    });

    function save(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(userRoutes.update({ user: user.id }).url, {
            preserveScroll: true,
            onSuccess: () => {
                form.setData('password', '');
                form.setData('password_confirmation', '');
            },
        });
    }

    function toggleDisabled() {
        if (user.disabled) {
            router.patch(userRoutes.enable({ user: user.id }).url);

            return;
        }

        if (window.confirm(`Disable ${user.name}'s account?`)) {
            router.patch(userRoutes.disable({ user: user.id }).url);
        }
    }

    function deleteUser() {
        if (
            window.confirm(
                `Permanently delete ${user.name}'s account? This cannot be undone.`,
            )
        ) {
            router.delete(userRoutes.destroy({ user: user.id }).url);
        }
    }

    return (
        <TableRow>
            <TableCell colSpan={5} className="p-0">
                <form
                    onSubmit={save}
                    className="grid gap-4 border-b p-4 last:border-b-0 sm:grid-cols-[1fr_1.2fr_10rem_1fr_1fr_auto] sm:items-end"
                >
                    <div className="grid gap-2">
                        <Label htmlFor={`name-${user.id}`}>Name</Label>
                        <Input
                            id={`name-${user.id}`}
                            value={form.data.name}
                            onChange={(event) =>
                                form.setData('name', event.target.value)
                            }
                            required
                        />
                        <InputError message={form.errors.name} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor={`email-${user.id}`}>Email</Label>
                        <Input
                            id={`email-${user.id}`}
                            type="email"
                            value={form.data.email}
                            onChange={(event) =>
                                form.setData('email', event.target.value)
                            }
                            required
                        />
                        <InputError message={form.errors.email} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor={`role-${user.id}`}>Role</Label>
                        <Select
                            value={form.data.role}
                            onValueChange={(value) =>
                                form.setData(
                                    'role',
                                    value === 'editor' ? 'editor' : 'staff',
                                )
                            }
                        >
                            <SelectTrigger id={`role-${user.id}`}>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {roles.map((role) => (
                                    <SelectItem
                                        key={role.value}
                                        value={role.value}
                                    >
                                        {role.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={form.errors.role} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor={`password-${user.id}`}>
                            New password
                        </Label>
                        <Input
                            id={`password-${user.id}`}
                            type="password"
                            autoComplete="new-password"
                            value={form.data.password}
                            onChange={(event) =>
                                form.setData('password', event.target.value)
                            }
                            placeholder="Leave blank to keep"
                        />
                        <InputError message={form.errors.password} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor={`password-confirmation-${user.id}`}>
                            Confirm new password
                        </Label>
                        <Input
                            id={`password-confirmation-${user.id}`}
                            type="password"
                            autoComplete="new-password"
                            value={form.data.password_confirmation}
                            onChange={(event) =>
                                form.setData(
                                    'password_confirmation',
                                    event.target.value,
                                )
                            }
                        />
                    </div>
                    <div className="flex flex-wrap gap-2 sm:justify-end">
                        <Button type="submit" disabled={form.processing}>
                            Save
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={toggleDisabled}
                        >
                            {user.disabled ? 'Enable' : 'Disable'}
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={deleteUser}
                        >
                            Delete
                        </Button>
                    </div>
                    {form.errors.password_confirmation && (
                        <InputError
                            message={form.errors.password_confirmation}
                        />
                    )}
                </form>
            </TableCell>
        </TableRow>
    );
}

export default function Index({ users, filters, roles }: Props) {
    const [search, setSearch] = useState(filters.search);
    const createForm = useForm({
        name: '',
        email: '',
        role: 'staff' as ManagedRole,
        password: '',
        password_confirmation: '',
    });

    function searchUsers(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(
            userRoutes.index().url,
            { search },
            {
                preserveState: true,
                replace: true,
            },
        );
    }

    function createUser(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        createForm.post(userRoutes.store().url, {
            onSuccess: () => createForm.reset(),
        });
    }

    return (
        <>
            <Head title="Staff accounts" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="Staff accounts"
                    description="Create and manage staff and editor access."
                />

                <Card className="border-border bg-popover shadow-none">
                    <CardHeader>
                        <CardTitle>Create account</CardTitle>
                        <CardDescription>
                            New accounts are verified and can sign in
                            immediately.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={createUser}
                            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="new-name">Name</Label>
                                <Input
                                    id="new-name"
                                    value={createForm.data.name}
                                    onChange={(event) =>
                                        createForm.setData(
                                            'name',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={createForm.errors.name} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="new-email">Email</Label>
                                <Input
                                    id="new-email"
                                    type="email"
                                    value={createForm.data.email}
                                    onChange={(event) =>
                                        createForm.setData(
                                            'email',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={createForm.errors.email} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="new-role">Role</Label>
                                <Select
                                    value={createForm.data.role}
                                    onValueChange={(value) =>
                                        createForm.setData(
                                            'role',
                                            value === 'editor'
                                                ? 'editor'
                                                : 'staff',
                                        )
                                    }
                                >
                                    <SelectTrigger id="new-role">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {roles.map((role) => (
                                            <SelectItem
                                                key={role.value}
                                                value={role.value}
                                            >
                                                {role.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={createForm.errors.role} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="new-password">Password</Label>
                                <Input
                                    id="new-password"
                                    type="password"
                                    autoComplete="new-password"
                                    value={createForm.data.password}
                                    onChange={(event) =>
                                        createForm.setData(
                                            'password',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={createForm.errors.password}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="new-password-confirmation">
                                    Confirm password
                                </Label>
                                <Input
                                    id="new-password-confirmation"
                                    type="password"
                                    autoComplete="new-password"
                                    value={
                                        createForm.data.password_confirmation
                                    }
                                    onChange={(event) =>
                                        createForm.setData(
                                            'password_confirmation',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={
                                        createForm.errors.password_confirmation
                                    }
                                />
                            </div>
                            <div className="sm:col-span-2 lg:col-span-5">
                                <Button
                                    type="submit"
                                    disabled={createForm.processing}
                                >
                                    Create account
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card className="border-border bg-popover shadow-none">
                    <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle>Accounts</CardTitle>
                            <CardDescription>
                                {users.total} staff and editor accounts
                            </CardDescription>
                        </div>
                        <form
                            onSubmit={searchUsers}
                            className="w-full sm:max-w-xs"
                        >
                            <Input
                                aria-label="Search staff accounts"
                                placeholder="Search name or email..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                        </form>
                    </CardHeader>
                    <CardContent className="space-y-4 px-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead colSpan={5}>
                                            Edit details and roles. Disabled
                                            accounts cannot sign in.
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {users.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="h-28 text-center text-muted-foreground"
                                            >
                                                No accounts found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        users.data.map((user) => (
                                            <ManagedUserRow
                                                key={user.id}
                                                user={user}
                                                roles={roles}
                                            />
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                        <PaginationLinks
                            links={users.links}
                            summary={`Showing ${users.from ?? 0}–${users.to ?? 0} of ${users.total}`}
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Staff accounts', href: userRoutes.index() }],
};
