import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCcw, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import AdminShell from './AdminShell';
import {
	fetchAdminListings,
	setListingFeatured,
	updateListingStatus,
	type AdminListing,
} from './adminApi';

const statusOptions = ['draft', 'pending_approval', 'active', 'rejected', 'suspended'];

const statusToBadge = (status: string): 'draft' | 'pending' | 'active' | 'rejected' => {
	if (status === 'active') return 'active';
	if (status === 'pending_approval') return 'pending';
	if (status === 'rejected' || status === 'suspended') return 'rejected';
	return 'draft';
};

const AdminListings: React.FC = () => {
	const [loading, setLoading] = useState(true);
	const [savingId, setSavingId] = useState<string | null>(null);
	const [query, setQuery] = useState('');
	const [typeFilter, setTypeFilter] = useState<'ALL' | AdminListing['type']>('ALL');
	const [statusFilter, setStatusFilter] = useState<'ALL' | string>('ALL');
	const [listings, setListings] = useState<AdminListing[]>([]);

	const loadListings = async () => {
		try {
			setLoading(true);
			const rows = await fetchAdminListings();
			setListings(rows);
		} catch (error) {
			console.error(error);
			toast.error('Failed to load listings.');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		void loadListings();
	}, []);

	const filteredListings = useMemo(() => {
		const q = query.trim().toLowerCase();
		return listings.filter((listing) => {
			if (typeFilter !== 'ALL' && listing.type !== typeFilter) return false;
			if (statusFilter !== 'ALL' && listing.status !== statusFilter) return false;
			if (!q) return true;

			return (
				listing.title.toLowerCase().includes(q) ||
				listing.category_name?.toLowerCase().includes(q) ||
				listing.city?.toLowerCase().includes(q) ||
				listing.vendor_id.toLowerCase().includes(q)
			);
		});
	}, [listings, query, typeFilter, statusFilter]);

	const metrics = useMemo(() => {
		return {
			total: listings.length,
			active: listings.filter((item) => item.status === 'active').length,
			pending: listings.filter((item) => item.status === 'pending_approval').length,
			featured: listings.filter((item) => item.featured).length,
		};
	}, [listings]);

	const handleStatusChange = async (listingId: string, status: string) => {
		try {
			setSavingId(listingId);
			await updateListingStatus(listingId, status);
			toast.success('Listing status updated.');
			await loadListings();
		} catch (error) {
			console.error(error);
			toast.error('Unable to update listing status.');
		} finally {
			setSavingId(null);
		}
	};

	const handleFeaturedToggle = async (listingId: string, featured: boolean) => {
		try {
			setSavingId(listingId);
			await setListingFeatured(listingId, !featured);
			toast.success(`Listing ${featured ? 'removed from' : 'marked as'} featured.`);
			await loadListings();
		} catch (error) {
			console.error(error);
			toast.error('Unable to update featured flag.');
		} finally {
			setSavingId(null);
		}
	};

	return (
		<AdminShell
			title="Listing Moderation"
			subtitle="Review catalog inventory, control listing status, and curate featured content."
			actions={
				<Button variant="outline" size="sm" onClick={() => void loadListings()} leftIcon={<RefreshCcw size={14} />}>
					Refresh
				</Button>
			}
		>
			<section className="grid gap-4 sm:grid-cols-4">
				{[
					{ label: 'Total Listings', value: metrics.total },
					{ label: 'Active', value: metrics.active },
					{ label: 'Pending Approval', value: metrics.pending },
					{ label: 'Featured', value: metrics.featured },
				].map((card) => (
					<article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{card.label}</p>
						<p className="mt-2 text-2xl font-bold text-slate-900">{loading ? '...' : card.value}</p>
					</article>
				))}
			</section>

			<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
				<div className="flex flex-wrap items-center gap-3">
					<div className="relative grow">
						<Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
						<input
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder="Search title, category, city, or vendor id"
							className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-sky-500 focus:outline-none"
						/>
					</div>
					<select
						value={typeFilter}
						onChange={(e) => setTypeFilter(e.target.value as 'ALL' | AdminListing['type'])}
						className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
					>
						<option value="ALL">All Types</option>
						<option value="SERVICE">Service</option>
						<option value="PHYSICAL_PRODUCT">Product</option>
					</select>
					<select
						value={statusFilter}
						onChange={(e) => setStatusFilter(e.target.value)}
						className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
					>
						<option value="ALL">All Statuses</option>
						{statusOptions.map((status) => (
							<option key={status} value={status}>{status}</option>
						))}
					</select>
				</div>

				<div className="mt-4 overflow-x-auto">
					<table className="min-w-full text-sm">
						<thead>
							<tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
								<th className="px-2 py-2">Listing</th>
								<th className="px-2 py-2">Type</th>
								<th className="px-2 py-2">Price</th>
								<th className="px-2 py-2">Status</th>
								<th className="px-2 py-2">Featured</th>
								<th className="px-2 py-2">Actions</th>
							</tr>
						</thead>
						<tbody>
							{filteredListings.map((listing) => (
								<tr key={listing.id} className="border-b border-slate-100 align-top">
									<td className="px-2 py-3">
										<p className="font-semibold text-slate-800">{listing.title}</p>
										<p className="text-xs text-slate-500">{listing.category_name ?? 'Uncategorized'} · {listing.city ?? 'N/A'}</p>
									</td>
									<td className="px-2 py-3">
										<Badge variant={listing.type === 'SERVICE' ? 'default' : 'teal'} size="sm">
											{listing.type === 'SERVICE' ? 'Service' : 'Product'}
										</Badge>
									</td>
									<td className="px-2 py-3 font-semibold text-slate-700">{listing.currency} {Number(listing.price).toLocaleString()}</td>
									<td className="px-2 py-3">
										<Badge variant={statusToBadge(listing.status)} size="sm" dot>
											{listing.status}
										</Badge>
									</td>
									<td className="px-2 py-3">
										<Badge variant={listing.featured ? 'green' : 'gray'} size="sm">
											{listing.featured ? 'Yes' : 'No'}
										</Badge>
									</td>
									<td className="px-2 py-3">
										<div className="flex flex-wrap items-center gap-2">
											<select
												value={listing.status}
												onChange={(e) => void handleStatusChange(listing.id, e.target.value)}
												disabled={savingId === listing.id}
												className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold text-slate-700 focus:border-sky-500 focus:outline-none disabled:opacity-60"
											>
												{statusOptions.map((status) => (
													<option key={status} value={status}>{status}</option>
												))}
											</select>
											<Button
												variant="ghost"
												size="xs"
												disabled={savingId === listing.id}
												onClick={() => void handleFeaturedToggle(listing.id, listing.featured)}
											>
												{listing.featured ? 'Unfeature' : 'Feature'}
											</Button>
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>

					{!loading && filteredListings.length === 0 && (
						<p className="py-8 text-center text-sm text-slate-500">No listings found for current filters.</p>
					)}
				</div>
			</section>
		</AdminShell>
	);
};

export default AdminListings;
