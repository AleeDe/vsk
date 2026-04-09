import React, { useEffect, useState } from 'react';
import { Activity, Boxes, ShoppingCart, Users, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import AdminShell from './AdminShell';
import {
	fetchAdminListings,
	fetchAdminOrders,
	fetchDashboardStats,
	fetchPartnerMonthlySettlements,
	type AdminListing,
	type AdminOrder,
	type DashboardStats,
	type PartnerMonthlySettlement,
} from './adminApi';

const emptyStats: DashboardStats = {
	totalUsers: 0,
	totalPartners: 0,
	totalListings: 0,
	totalOrders: 0,
	totalRevenue: 0,
	activeListings: 0,
	activeFeeRules: 0,
	settlementCount: 0,
	totalNetSales: 0,
	totalPlatformFees: 0,
};

const AdminDashboard: React.FC = () => {
	const [loading, setLoading] = useState(true);
	const [stats, setStats] = useState<DashboardStats>(emptyStats);
	const [latestOrders, setLatestOrders] = useState<AdminOrder[]>([]);
	const [latestListings, setLatestListings] = useState<AdminListing[]>([]);
	const [latestSettlements, setLatestSettlements] = useState<PartnerMonthlySettlement[]>([]);

	useEffect(() => {
		const loadData = async () => {
			try {
				setLoading(true);
				const [statsData, ordersData, listingsData, settlementsData] = await Promise.all([
					fetchDashboardStats(),
					fetchAdminOrders(),
					fetchAdminListings(),
					fetchPartnerMonthlySettlements(),
				]);

				setStats(statsData);
				setLatestOrders(ordersData.slice(0, 6));
				setLatestListings(listingsData.slice(0, 6));
				setLatestSettlements(settlementsData.slice(0, 6));
			} catch (error) {
				console.error(error);
				toast.error('Failed to load admin dashboard.');
			} finally {
				setLoading(false);
			}
		};

		void loadData();
	}, []);

	return (
		<AdminShell
			title="Business Overview"
			subtitle="Track growth, monitor operations, and prioritize high-impact actions."
		>
			<section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-7">
				{[
					{ label: 'Total Users', value: stats.totalUsers, icon: Users, tone: 'bg-sky-50 text-sky-700' },
					{ label: 'Partners', value: stats.totalPartners, icon: Activity, tone: 'bg-teal-50 text-teal-700' },
					{ label: 'Listings', value: stats.totalListings, icon: Boxes, tone: 'bg-indigo-50 text-indigo-700' },
					{ label: 'Orders', value: stats.totalOrders, icon: ShoppingCart, tone: 'bg-amber-50 text-amber-700' },
					{ label: 'Revenue', value: `PKR ${stats.totalRevenue.toLocaleString()}`, icon: Wallet, tone: 'bg-emerald-50 text-emerald-700' },
					{ label: 'Active Fee Tiers', value: stats.activeFeeRules, icon: Activity, tone: 'bg-cyan-50 text-cyan-700' },
					{ label: 'Platform Fees', value: `PKR ${stats.totalPlatformFees.toLocaleString()}`, icon: Wallet, tone: 'bg-rose-50 text-rose-700' },
				].map((card) => (
					<article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
						<div className="flex items-start justify-between gap-3">
							<div>
								<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{card.label}</p>
								<p className="mt-2 text-xl font-bold text-slate-900">{loading ? '...' : card.value}</p>
							</div>
							<div className={`rounded-xl p-2 ${card.tone}`}>
								<card.icon size={16} />
							</div>
						</div>
					</article>
				))}
			</section>

			<section className="grid gap-5 xl:grid-cols-2">
				<article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
					<h2 className="text-lg font-bold text-slate-900">Latest Orders</h2>
					<p className="mt-1 text-sm text-slate-500">Recent transactions and fulfillment signals.</p>

					<div className="mt-4 space-y-2">
						{latestOrders.length === 0 ? (
							<p className="rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-500">No orders available.</p>
						) : (
							latestOrders.map((order) => (
								<div key={order.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5">
									<div>
										<p className="text-sm font-semibold text-slate-800">{order.id}</p>
										<p className="text-xs text-slate-500">{new Date(order.created_at).toLocaleString()}</p>
									</div>
									<span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{order.status}</span>
									<span className="text-sm font-semibold text-slate-900">{order.currency} {Number(order.total).toLocaleString()}</span>
								</div>
							))
						)}
					</div>
				</article>

				<article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
					<h2 className="text-lg font-bold text-slate-900">Newest Listings</h2>
					<p className="mt-1 text-sm text-slate-500">Monitor quality and activation status of fresh inventory.</p>

					<div className="mt-4 space-y-2">
						{latestListings.length === 0 ? (
							<p className="rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-500">No listings available.</p>
						) : (
							latestListings.map((listing) => (
								<div key={listing.id} className="rounded-xl border border-slate-200 px-3 py-2.5">
									<div className="flex items-start justify-between gap-3">
										<div>
											<p className="text-sm font-semibold text-slate-800">{listing.title}</p>
											<p className="text-xs text-slate-500">{listing.category_name ?? 'Uncategorized'} · {listing.type}</p>
										</div>
										<span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{listing.status}</span>
									</div>
								</div>
							))
						)}
					</div>
				</article>
			</section>

			<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
				<h2 className="text-lg font-bold text-slate-900">Latest Settlements</h2>
				<p className="mt-1 text-sm text-slate-500">Recent monthly partner payouts and platform fee outcomes.</p>

				<div className="mt-4 overflow-x-auto">
					<table className="min-w-full text-sm">
						<thead>
							<tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
								<th className="px-2 py-2">Month</th>
								<th className="px-2 py-2">Partner</th>
								<th className="px-2 py-2">Net Sales</th>
								<th className="px-2 py-2">Platform Fee</th>
								<th className="px-2 py-2">Payout</th>
								<th className="px-2 py-2">Status</th>
							</tr>
						</thead>
						<tbody>
							{latestSettlements.map((settlement) => (
								<tr key={settlement.id} className="border-b border-slate-100">
									<td className="px-2 py-3 text-slate-700">{settlement.period_month}</td>
									<td className="px-2 py-3 text-slate-700">{settlement.partner_name ?? settlement.partner_id}</td>
									<td className="px-2 py-3 text-slate-700">PKR {Number(settlement.net_sales).toLocaleString()}</td>
									<td className="px-2 py-3 text-slate-700">PKR {Number(settlement.platform_fee).toLocaleString()}</td>
									<td className="px-2 py-3 text-slate-700">PKR {Number(settlement.partner_payout).toLocaleString()}</td>
									<td className="px-2 py-3">
										<Badge
											variant={
												settlement.status === 'PAID'
													? 'active'
													: settlement.status === 'FINALIZED'
														? 'pending'
														: 'draft'
											}
											size="sm"
											dot
										>
											{settlement.status}
										</Badge>
									</td>
								</tr>
							))}
						</tbody>
					</table>

					{!loading && latestSettlements.length === 0 && (
						<p className="py-6 text-center text-sm text-slate-500">No settlements available.</p>
					)}
				</div>
			</section>

			<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
				<h2 className="text-lg font-bold text-slate-900">Operational Health</h2>
				<div className="mt-4 grid gap-3 sm:grid-cols-5">
					<div className="rounded-xl bg-slate-50 p-4">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Listings Ratio</p>
						<p className="mt-2 text-xl font-bold text-slate-900">
							{stats.totalListings > 0 ? `${Math.round((stats.activeListings / stats.totalListings) * 100)}%` : '0%'}
						</p>
					</div>
					<div className="rounded-xl bg-slate-50 p-4">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Orders Per Partner</p>
						<p className="mt-2 text-xl font-bold text-slate-900">
							{stats.totalPartners > 0 ? (stats.totalOrders / stats.totalPartners).toFixed(1) : '0.0'}
						</p>
					</div>
					<div className="rounded-xl bg-slate-50 p-4">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Revenue Per Order</p>
						<p className="mt-2 text-xl font-bold text-slate-900">
							PKR {stats.totalOrders > 0 ? Math.round(stats.totalRevenue / stats.totalOrders).toLocaleString() : '0'}
						</p>
					</div>
					<div className="rounded-xl bg-slate-50 p-4">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Settlements Tracked</p>
						<p className="mt-2 text-xl font-bold text-slate-900">{stats.settlementCount}</p>
					</div>
					<div className="rounded-xl bg-slate-50 p-4">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Fee Take Rate</p>
						<p className="mt-2 text-xl font-bold text-slate-900">
							{stats.totalNetSales > 0
								? `${((stats.totalPlatformFees / stats.totalNetSales) * 100).toFixed(2)}%`
								: '0.00%'}
						</p>
					</div>
				</div>
			</section>
		</AdminShell>
	);
};

export default AdminDashboard;
