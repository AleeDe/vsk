import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCcw, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import AdminShell from './AdminShell';
import { fetchAdminProfiles, updateProfileRole, type AdminProfile } from './adminApi';

const roleBadgeVariant: Record<AdminProfile['role'], 'default' | 'teal' | 'red'> = {
	CUSTOMER: 'default',
	PARTNER: 'teal',
	ADMIN: 'red',
};

const AdminPartners: React.FC = () => {
	const [loading, setLoading] = useState(true);
	const [savingUserId, setSavingUserId] = useState<string | null>(null);
	const [query, setQuery] = useState('');
	const [roleFilter, setRoleFilter] = useState<'ALL' | AdminProfile['role']>('ALL');
	const [profiles, setProfiles] = useState<AdminProfile[]>([]);

	const loadProfiles = async () => {
		try {
			setLoading(true);
			const rows = await fetchAdminProfiles();
			setProfiles(rows);
		} catch (error) {
			console.error(error);
			toast.error('Failed to load users.');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		void loadProfiles();
	}, []);

	const filteredProfiles = useMemo(() => {
		const q = query.trim().toLowerCase();
		return profiles.filter((profile) => {
			if (roleFilter !== 'ALL' && profile.role !== roleFilter) {
				return false;
			}

			if (!q) {
				return true;
			}

			return (
				profile.full_name?.toLowerCase().includes(q) ||
				profile.phone?.toLowerCase().includes(q) ||
				profile.id.toLowerCase().includes(q)
			);
		});
	}, [profiles, query, roleFilter]);

	const totals = useMemo(() => {
		return {
			all: profiles.length,
			customers: profiles.filter((p) => p.role === 'CUSTOMER').length,
			partners: profiles.filter((p) => p.role === 'PARTNER').length,
			admins: profiles.filter((p) => p.role === 'ADMIN').length,
		};
	}, [profiles]);

	const handleRoleChange = async (profileId: string, role: AdminProfile['role']) => {
		try {
			setSavingUserId(profileId);
			await updateProfileRole(profileId, role);
			toast.success('Role updated successfully.');
			await loadProfiles();
		} catch (error) {
			console.error(error);
			toast.error('Unable to update role.');
		} finally {
			setSavingUserId(null);
		}
	};

	return (
		<AdminShell
			title="Users & Partners"
			subtitle="Manage roles, review member growth, and keep partner onboarding under control."
			actions={
				<Button variant="outline" size="sm" onClick={() => void loadProfiles()} leftIcon={<RefreshCcw size={14} />}>
					Refresh
				</Button>
			}
		>
			<section className="grid gap-4 sm:grid-cols-4">
				{[
					{ label: 'All Users', value: totals.all },
					{ label: 'Customers', value: totals.customers },
					{ label: 'Partners', value: totals.partners },
					{ label: 'Admins', value: totals.admins },
				].map((item) => (
					<article key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{item.label}</p>
						<p className="mt-2 text-2xl font-bold text-slate-900">{loading ? '...' : item.value}</p>
					</article>
				))}
			</section>

			<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
				<div className="flex flex-wrap items-center gap-3">
					<div className="relative grow">
						<Users size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
						<input
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder="Search by name, phone, or id"
							className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-sky-500 focus:outline-none"
						/>
					</div>
					<select
						value={roleFilter}
						onChange={(e) => setRoleFilter(e.target.value as 'ALL' | AdminProfile['role'])}
						className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
					>
						<option value="ALL">All Roles</option>
						<option value="CUSTOMER">Customer</option>
						<option value="PARTNER">Partner</option>
						<option value="ADMIN">Admin</option>
					</select>
				</div>

				<div className="mt-4 overflow-x-auto">
					<table className="min-w-full text-sm">
						<thead>
							<tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
								<th className="px-2 py-2">Member</th>
								<th className="px-2 py-2">Phone</th>
								<th className="px-2 py-2">Role</th>
								<th className="px-2 py-2">Joined</th>
								<th className="px-2 py-2">Set Role</th>
							</tr>
						</thead>
						<tbody>
							{filteredProfiles.map((profile) => (
								<tr key={profile.id} className="border-b border-slate-100">
									<td className="px-2 py-3">
										<p className="font-semibold text-slate-800">{profile.full_name ?? 'Unnamed user'}</p>
										<p className="text-xs text-slate-500">{profile.id}</p>
									</td>
									<td className="px-2 py-3 text-slate-600">{profile.phone ?? 'N/A'}</td>
									<td className="px-2 py-3">
										<Badge variant={roleBadgeVariant[profile.role]} size="sm">
											{profile.role.toLowerCase()}
										</Badge>
									</td>
									<td className="px-2 py-3 text-slate-600">{new Date(profile.created_at).toLocaleDateString()}</td>
									<td className="px-2 py-3">
										<select
											value={profile.role}
											onChange={(e) => void handleRoleChange(profile.id, e.target.value as AdminProfile['role'])}
											disabled={savingUserId === profile.id}
											className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold text-slate-700 focus:border-sky-500 focus:outline-none disabled:opacity-60"
										>
											<option value="CUSTOMER">Customer</option>
											<option value="PARTNER">Partner</option>
											<option value="ADMIN">Admin</option>
										</select>
									</td>
								</tr>
							))}
						</tbody>
					</table>

					{!loading && filteredProfiles.length === 0 && (
						<p className="py-8 text-center text-sm text-slate-500">No matching users found.</p>
					)}
				</div>
			</section>
		</AdminShell>
	);
};

export default AdminPartners;
