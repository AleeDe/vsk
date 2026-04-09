import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCcw, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';

type PartnerOrderItem = {
	id: string;
	order_id: string;
	title: string;
	type: 'SERVICE' | 'PHYSICAL_PRODUCT';
	quantity: number;
	price: number;
	currency: string;
	status: string;
	created_at: string;
};

const statusBadge = (status: string): 'active' | 'pending' | 'rejected' | 'draft' => {
	if (status === 'completed' || status === 'confirmed' || status === 'paid') return 'active';
	if (status === 'pending' || status === 'awaiting_confirmation' || status === 'pending_payment') return 'pending';
	if (status === 'cancelled' || status === 'failed' || status === 'rejected' || status === 'refunded') return 'rejected';
	return 'draft';
};

const PartnerOrders: React.FC = () => {
	const user = useAuthStore((state) => state.user);
	const [loading, setLoading] = useState(true);
	const [query, setQuery] = useState('');
	const [statusFilter, setStatusFilter] = useState<'ALL' | string>('ALL');
	const [items, setItems] = useState<PartnerOrderItem[]>([]);

	const loadData = async () => {
		if (!user?.id) {
			setItems([]);
			setLoading(false);
			return;
		}

		try {
			setLoading(true);
			const { data, error } = await supabase
				.from('order_items')
				.select('id, order_id, title, type, quantity, price, currency, status, created_at')
				.eq('vendor_id', user.id)
				.order('created_at', { ascending: false });

			if (error) throw error;
			setItems((data ?? []) as PartnerOrderItem[]);
		} catch (error) {
			console.error(error);
			toast.error('Failed to load partner orders.');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		void loadData();
	}, [user?.id]);

	const filteredItems = useMemo(() => {
		const q = query.trim().toLowerCase();
		return items.filter((item) => {
			if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
			if (!q) return true;
			return item.order_id.toLowerCase().includes(q) || item.title.toLowerCase().includes(q) || item.status.toLowerCase().includes(q);
		});
	}, [items, query, statusFilter]);

	const statusOptions = useMemo(
		() => Array.from(new Set(items.map((item) => item.status))).sort((a, b) => a.localeCompare(b)),
		[items],
	);

	const metrics = useMemo(() => {
		const totalItems = items.length;
		const totalOrders = new Set(items.map((item) => item.order_id)).size;
		const pendingItems = items.filter((item) => statusBadge(item.status) === 'pending').length;
		const completedItems = items.filter((item) => statusBadge(item.status) === 'active').length;
		const grossSales = items.reduce(
			(sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
			0,
		);

		return {
			totalItems,
			totalOrders,
			pendingItems,
			completedItems,
			grossSales,
		};
	}, [items]);

	return (
		<div className="min-h-screen bg-slate-50 pb-10 pt-24">
			<div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
				<header className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
					<div className="flex flex-wrap items-start justify-between gap-4">
						<div>
							<p className="text-xs font-semibold uppercase tracking-wider text-sky-600">Partner</p>
							<h1 className="mt-1 text-2xl font-bold text-slate-900">Order Items</h1>
							<p className="mt-1 text-sm text-slate-500">Track your order fulfillment and revenue flow by item.</p>
						</div>
						<Button variant="outline" size="sm" onClick={() => void loadData()} leftIcon={<RefreshCcw size={14} />}>
							Refresh
						</Button>
					</div>
				</header>

				<section className="grid gap-4 sm:grid-cols-5">
					{[
						{ label: 'Total Items', value: metrics.totalItems },
						{ label: 'Unique Orders', value: metrics.totalOrders },
						{ label: 'Pending Items', value: metrics.pendingItems },
						{ label: 'Completed Items', value: metrics.completedItems },
						{ label: 'Gross Sales', value: `PKR ${metrics.grossSales.toLocaleString()}` },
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
								onChange={(event) => setQuery(event.target.value)}
								placeholder="Search by order id, title, or status"
								className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-sky-500 focus:outline-none"
							/>
						</div>
						<select
							value={statusFilter}
							onChange={(event) => setStatusFilter(event.target.value)}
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
									<th className="px-2 py-2">Order</th>
									<th className="px-2 py-2">Item</th>
									<th className="px-2 py-2">Type</th>
									<th className="px-2 py-2">Qty</th>
									<th className="px-2 py-2">Price</th>
									<th className="px-2 py-2">Total</th>
									<th className="px-2 py-2">Status</th>
									<th className="px-2 py-2">Date</th>
								</tr>
							</thead>
							<tbody>
								{filteredItems.map((item) => (
									<tr key={item.id} className="border-b border-slate-100">
										<td className="px-2 py-3 font-mono text-xs text-slate-600">{item.order_id}</td>
										<td className="px-2 py-3 font-semibold text-slate-800">{item.title}</td>
										<td className="px-2 py-3">
											<Badge variant={item.type === 'SERVICE' ? 'default' : 'teal'} size="sm">
												{item.type === 'SERVICE' ? 'Service' : 'Product'}
											</Badge>
										</td>
										<td className="px-2 py-3 text-slate-700">{item.quantity}</td>
										<td className="px-2 py-3 text-slate-700">{item.currency} {Number(item.price).toLocaleString()}</td>
										<td className="px-2 py-3 text-slate-700">{item.currency} {(Number(item.price) * Number(item.quantity)).toLocaleString()}</td>
										<td className="px-2 py-3">
											<Badge variant={statusBadge(item.status)} size="sm" dot>
												{item.status}
											</Badge>
										</td>
										<td className="px-2 py-3 text-slate-600">{new Date(item.created_at).toLocaleDateString()}</td>
									</tr>
								))}
							</tbody>
						</table>

						{!loading && filteredItems.length === 0 && (
							<p className="py-8 text-center text-sm text-slate-500">No order items found.</p>
						)}
					</div>
				</section>
			</div>
		</div>
	);
};

export default PartnerOrders;
