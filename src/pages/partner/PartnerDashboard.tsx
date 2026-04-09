import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';

type SettlementRow = {
	id: string;
	period_month: string;
	net_sales: number;
	platform_fee: number;
	partner_payout: number;
	status: 'PENDING' | 'FINALIZED' | 'PAID';
};

type OrderItemRow = {
	order_id: string;
	title: string;
	price: number;
	quantity: number;
	currency: string;
	status: string;
	created_at: string;
};

type ListingRow = {
	id: string;
	status: string;
	title: string;
	created_at: string;
};

const PartnerDashboard: React.FC = () => {
	const user = useAuthStore((state) => state.user);
	const [loading, setLoading] = useState(true);
	const [listings, setListings] = useState<ListingRow[]>([]);
	const [orderItems, setOrderItems] = useState<OrderItemRow[]>([]);
	const [settlements, setSettlements] = useState<SettlementRow[]>([]);
	const [activeFeeTierCount, setActiveFeeTierCount] = useState(0);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const loadData = async () => {
			if (!user?.id) {
				setLoading(false);
				return;
			}

			try {
				setLoading(true);
				setError(null);

				const [listingsResult, orderItemsResult, settlementsResult, feeRulesResult] = await Promise.all([
					supabase
						.from('listings')
						.select('id, status, title, created_at')
						.eq('vendor_id', user.id)
						.order('created_at', { ascending: false }),
					supabase
						.from('order_items')
						.select('order_id, title, price, quantity, currency, status, created_at')
						.eq('vendor_id', user.id)
						.order('created_at', { ascending: false }),
					supabase
						.from('partner_monthly_settlements')
						.select('id, period_month, net_sales, platform_fee, partner_payout, status')
						.eq('partner_id', user.id)
						.order('period_month', { ascending: false })
						.limit(6)
						.then((result) => {
							if (result.error && result.error.code === '42P01') {
								return { data: [] as SettlementRow[], error: null };
							}
							return result;
						}),
					supabase
						.from('sales_fee_rules')
						.select('is_active')
						.eq('is_active', true)
						.then((result) => {
							if (result.error && result.error.code === '42P01') {
								return { data: [] as Array<{ is_active: boolean }>, error: null };
							}
							return result;
						}),
				]);

				if (listingsResult.error) throw listingsResult.error;
				if (orderItemsResult.error) throw orderItemsResult.error;
				if (settlementsResult.error) throw settlementsResult.error;
				if (feeRulesResult.error) throw feeRulesResult.error;

				setListings((listingsResult.data ?? []) as ListingRow[]);
				setOrderItems((orderItemsResult.data ?? []) as OrderItemRow[]);
				setSettlements((settlementsResult.data ?? []) as SettlementRow[]);
				setActiveFeeTierCount((feeRulesResult.data ?? []).length);
			} catch (loadError) {
				console.error(loadError);
				setError(loadError instanceof Error ? loadError.message : 'Failed to load partner dashboard.');
			} finally {
				setLoading(false);
			}
		};

		void loadData();
	}, [user?.id]);

	const metrics = useMemo(() => {
		const activeListings = listings.filter((row) => row.status === 'active').length;
		const grossSalesFromItems = orderItems.reduce(
			(sum, row) => sum + Number(row.price || 0) * Number(row.quantity || 0),
			0,
		);
		const uniqueOrders = new Set(orderItems.map((row) => row.order_id)).size;
		const settledNetSales = settlements.reduce((sum, row) => sum + Number(row.net_sales || 0), 0);
		const settledPlatformFee = settlements.reduce((sum, row) => sum + Number(row.platform_fee || 0), 0);
		const settledPayout = settlements.reduce((sum, row) => sum + Number(row.partner_payout || 0), 0);

		return {
			listingCount: listings.length,
			activeListings,
			orderCount: uniqueOrders,
			grossSalesFromItems,
			settledNetSales,
			settledPlatformFee,
			settledPayout,
		};
	}, [listings, orderItems, settlements]);

	return (
		<div className="min-h-screen bg-slate-50 pb-10 pt-24">
			<div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
				<header className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
					<div className="flex flex-wrap items-start justify-between gap-4">
						<div>
							<p className="text-xs font-semibold uppercase tracking-wider text-sky-600">Partner</p>
							<h1 className="mt-1 text-2xl font-bold text-slate-900">Performance Dashboard</h1>
							<p className="mt-1 text-sm text-slate-500">Track listings, orders, and your monthly settlement payout.</p>
						</div>
						<div className="flex items-center gap-2">
							<Link to="/partner/listings"><Button size="sm" variant="outline">Manage Listings</Button></Link>
							<Link to="/partner/earnings"><Button size="sm">View Earnings</Button></Link>
						</div>
					</div>
					{error && <p className="mt-3 text-sm font-semibold text-rose-600">{error}</p>}
				</header>

				<section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
					{[
						{ label: 'Listings', value: metrics.listingCount },
						{ label: 'Active Listings', value: metrics.activeListings },
						{ label: 'Orders (Items)', value: metrics.orderCount },
						{ label: 'Gross Sales', value: `PKR ${metrics.grossSalesFromItems.toLocaleString()}` },
						{ label: 'Settled Payout', value: `PKR ${metrics.settledPayout.toLocaleString()}` },
						{ label: 'Active Fee Tiers', value: activeFeeTierCount },
					].map((card) => (
						<article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
							<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{card.label}</p>
							<p className="mt-2 text-xl font-bold text-slate-900">{loading ? '...' : card.value}</p>
						</article>
					))}
				</section>

				<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
					<h2 className="text-lg font-bold text-slate-900">Recent Monthly Settlements</h2>
					<p className="mt-1 text-sm text-slate-500">Sales-based payout summary after fee deductions.</p>

					<div className="mt-4 overflow-x-auto">
						<table className="min-w-full text-sm">
							<thead>
								<tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
									<th className="px-2 py-2">Month</th>
									<th className="px-2 py-2">Net Sales</th>
									<th className="px-2 py-2">Platform Fee</th>
									<th className="px-2 py-2">Payout</th>
									<th className="px-2 py-2">Status</th>
								</tr>
							</thead>
							<tbody>
								{settlements.map((row) => (
									<tr key={row.id} className="border-b border-slate-100">
										<td className="px-2 py-3 text-slate-700">{row.period_month}</td>
										<td className="px-2 py-3 text-slate-700">PKR {Number(row.net_sales).toLocaleString()}</td>
										<td className="px-2 py-3 text-slate-700">PKR {Number(row.platform_fee).toLocaleString()}</td>
										<td className="px-2 py-3 text-slate-700">PKR {Number(row.partner_payout).toLocaleString()}</td>
										<td className="px-2 py-3">
											<Badge
												variant={row.status === 'PAID' ? 'active' : row.status === 'FINALIZED' ? 'pending' : 'draft'}
												size="sm"
												dot
											>
												{row.status}
											</Badge>
										</td>
									</tr>
								))}
							</tbody>
						</table>

						{!loading && settlements.length === 0 && (
							<p className="py-6 text-center text-sm text-slate-500">No settlements available for your account.</p>
						)}
					</div>
				</section>

				<section className="grid gap-4 sm:grid-cols-2">
					<article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Settled Net Sales</p>
						<p className="mt-2 text-2xl font-bold text-slate-900">PKR {metrics.settledNetSales.toLocaleString()}</p>
					</article>
					<article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Effective Fee Take Rate</p>
						<p className="mt-2 text-2xl font-bold text-slate-900">
							{metrics.settledNetSales > 0
								? `${((metrics.settledPlatformFee / metrics.settledNetSales) * 100).toFixed(2)}%`
								: '0.00%'}
						</p>
					</article>
				</section>
			</div>
		</div>
	);
};

export default PartnerDashboard;
