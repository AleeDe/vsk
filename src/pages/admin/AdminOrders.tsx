import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCcw, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import AdminShell from './AdminShell';
import {
	fetchAdminOrderItems,
	fetchAdminOrders,
	type AdminOrder,
	type AdminOrderItem,
} from './adminApi';

const badgeForStatus = (status: string): 'active' | 'pending' | 'rejected' | 'draft' => {
	if (status === 'completed' || status === 'confirmed' || status === 'paid') return 'active';
	if (status === 'pending_payment' || status === 'awaiting_confirmation' || status === 'pending') return 'pending';
	if (status === 'cancelled' || status === 'failed' || status === 'refunded') return 'rejected';
	return 'draft';
};

const AdminOrders: React.FC = () => {
	const [loading, setLoading] = useState(true);
	const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
	const [query, setQuery] = useState('');
	const [orders, setOrders] = useState<AdminOrder[]>([]);
	const [orderItems, setOrderItems] = useState<AdminOrderItem[]>([]);

	const loadData = async () => {
		try {
			setLoading(true);
			const [orderRows, itemRows] = await Promise.all([
				fetchAdminOrders(),
				fetchAdminOrderItems(),
			]);

			setOrders(orderRows);
			setOrderItems(itemRows);
			if (!selectedOrderId && orderRows.length > 0) {
				setSelectedOrderId(orderRows[0].id);
			}
		} catch (error) {
			console.error(error);
			toast.error('Failed to load orders.');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		void loadData();
	}, []);

	const filteredOrders = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) return orders;

		return orders.filter((order) =>
			order.id.toLowerCase().includes(q) ||
			order.customer_id.toLowerCase().includes(q) ||
			order.status.toLowerCase().includes(q)
		);
	}, [orders, query]);

	const selectedOrderItems = useMemo(() => {
		if (!selectedOrderId) return [];
		return orderItems.filter((item) => item.order_id === selectedOrderId);
	}, [orderItems, selectedOrderId]);

	const metrics = useMemo(() => {
		const totalRevenue = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
		return {
			totalOrders: orders.length,
			pending: orders.filter((order) => order.status === 'pending_payment' || order.status === 'awaiting_confirmation').length,
			completed: orders.filter((order) => order.status === 'completed').length,
			revenue: totalRevenue,
		};
	}, [orders]);

	return (
		<AdminShell
			title="Orders & Items"
			subtitle="Track transactions end-to-end with item-level order and fulfillment detail."
			actions={
				<Button variant="outline" size="sm" onClick={() => void loadData()} leftIcon={<RefreshCcw size={14} />}>
					Refresh
				</Button>
			}
		>
			<section className="grid gap-4 sm:grid-cols-4">
				{[
					{ label: 'Total Orders', value: metrics.totalOrders },
					{ label: 'Pending', value: metrics.pending },
					{ label: 'Completed', value: metrics.completed },
					{ label: 'Revenue', value: `PKR ${metrics.revenue.toLocaleString()}` },
				].map((card) => (
					<article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{card.label}</p>
						<p className="mt-2 text-2xl font-bold text-slate-900">{loading ? '...' : card.value}</p>
					</article>
				))}
			</section>

			<section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
				<article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
					<div className="relative">
						<Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
						<input
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder="Search order id, customer id, or status"
							className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-sky-500 focus:outline-none"
						/>
					</div>

					<div className="mt-4 max-h-[460px] space-y-2 overflow-y-auto pr-1">
						{filteredOrders.map((order) => {
							const active = order.id === selectedOrderId;
							return (
								<button
									key={order.id}
									type="button"
									onClick={() => setSelectedOrderId(order.id)}
									className={`w-full rounded-2xl border p-3 text-left transition-colors ${
										active
											? 'border-sky-300 bg-sky-50'
											: 'border-slate-200 hover:bg-slate-50'
									}`}
								>
									<div className="flex flex-wrap items-center justify-between gap-2">
										<p className="text-sm font-semibold text-slate-800">{order.id}</p>
										<Badge variant={badgeForStatus(order.status)} size="sm" dot>
											{order.status}
										</Badge>
									</div>
									<p className="mt-1 text-xs text-slate-500">Customer: {order.customer_id}</p>
									<div className="mt-2 flex items-center justify-between text-xs text-slate-600">
										<span>{new Date(order.created_at).toLocaleString()}</span>
										<span className="font-semibold text-slate-800">{order.currency} {Number(order.total).toLocaleString()}</span>
									</div>
								</button>
							);
						})}

						{!loading && filteredOrders.length === 0 && (
							<p className="rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-500">No orders found.</p>
						)}
					</div>
				</article>

				<article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
					<h2 className="text-lg font-bold text-slate-900">Order Item Breakdown</h2>
					<p className="mt-1 text-sm text-slate-500">Item-level pricing, quantity, and status details.</p>

					<div className="mt-4 space-y-2">
						{selectedOrderItems.map((item) => (
							<div key={item.id} className="rounded-2xl border border-slate-200 p-3">
								<div className="flex items-start justify-between gap-3">
									<div>
										<p className="text-sm font-semibold text-slate-800">{item.title}</p>
										<p className="text-xs text-slate-500">{item.type} · Qty {item.quantity}</p>
									</div>
									<Badge variant={badgeForStatus(item.status)} size="sm">
										{item.status}
									</Badge>
								</div>

								<div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-600">
									<p>Price: <span className="font-semibold text-slate-800">{item.currency} {Number(item.price).toLocaleString()}</span></p>
									<p>Vendor: <span className="font-semibold text-slate-800">{item.vendor_id}</span></p>
								</div>
							</div>
						))}

						{!loading && selectedOrderItems.length === 0 && (
							<p className="rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-500">No order items available for selected order.</p>
						)}
					</div>
				</article>
			</section>
		</AdminShell>
	);
};

export default AdminOrders;
