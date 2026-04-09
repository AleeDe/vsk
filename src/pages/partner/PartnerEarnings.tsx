import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';

type SettlementRow = {
	id: string;
	period_month: string;
	gross_sales: number;
	refunds: number;
	net_sales: number;
	order_count: number;
	rate_percent: number;
	fixed_fee_per_order: number;
	platform_fee: number;
	partner_payout: number;
	status: 'PENDING' | 'FINALIZED' | 'PAID';
	created_at: string;
};

type FeeRuleRow = {
	id: string;
	min_sales: number;
	max_sales: number | null;
	rate_percent: number;
	fixed_fee_per_order: number;
	is_active: boolean;
	effective_from: string;
};

const PartnerEarnings: React.FC = () => {
	const user = useAuthStore((state) => state.user);
	const [loading, setLoading] = useState(true);
	const [monthFilter, setMonthFilter] = useState<'ALL' | string>('ALL');
	const [statusFilter, setStatusFilter] = useState<'ALL' | SettlementRow['status']>('ALL');
	const [settlements, setSettlements] = useState<SettlementRow[]>([]);
	const [feeRules, setFeeRules] = useState<FeeRuleRow[]>([]);

	const loadData = async () => {
		if (!user?.id) {
			setLoading(false);
			return;
		}

		try {
			setLoading(true);
			const [settlementsResult, rulesResult] = await Promise.all([
				supabase
					.from('partner_monthly_settlements')
					.select('id, period_month, gross_sales, refunds, net_sales, order_count, rate_percent, fixed_fee_per_order, platform_fee, partner_payout, status, created_at')
					.eq('partner_id', user.id)
					.order('period_month', { ascending: false })
					.then((result) => {
						if (result.error && result.error.code === '42P01') {
							return { data: [] as SettlementRow[], error: null };
						}
						return result;
					}),
				supabase
					.from('sales_fee_rules')
					.select('id, min_sales, max_sales, rate_percent, fixed_fee_per_order, is_active, effective_from')
					.eq('is_active', true)
					.order('min_sales', { ascending: true })
					.then((result) => {
						if (result.error && result.error.code === '42P01') {
							return { data: [] as FeeRuleRow[], error: null };
						}
						return result;
					}),
			]);

			if (settlementsResult.error) throw settlementsResult.error;
			if (rulesResult.error) throw rulesResult.error;

			setSettlements((settlementsResult.data ?? []) as SettlementRow[]);
			setFeeRules((rulesResult.data ?? []) as FeeRuleRow[]);
		} catch (error) {
			console.error(error);
			toast.error(error instanceof Error ? error.message : 'Failed to load earnings.');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		void loadData();
	}, [user?.id]);

	const monthOptions = useMemo(
		() => Array.from(new Set(settlements.map((row) => row.period_month))).sort((a, b) => b.localeCompare(a)),
		[settlements],
	);

	const filteredSettlements = useMemo(
		() => settlements.filter((row) => (monthFilter === 'ALL' || row.period_month === monthFilter) && (statusFilter === 'ALL' || row.status === statusFilter)),
		[settlements, monthFilter, statusFilter],
	);

	const metrics = useMemo(() => {
		const totalNetSales = filteredSettlements.reduce((sum, row) => sum + Number(row.net_sales || 0), 0);
		const totalPlatformFees = filteredSettlements.reduce((sum, row) => sum + Number(row.platform_fee || 0), 0);
		const totalPayout = filteredSettlements.reduce((sum, row) => sum + Number(row.partner_payout || 0), 0);
		const totalOrders = filteredSettlements.reduce((sum, row) => sum + Number(row.order_count || 0), 0);

		return {
			settlementCount: filteredSettlements.length,
			totalNetSales,
			totalPlatformFees,
			totalPayout,
			totalOrders,
			takeRate: totalNetSales > 0 ? (totalPlatformFees / totalNetSales) * 100 : 0,
		};
	}, [filteredSettlements]);

	return (
		<div className="min-h-screen bg-slate-50 pb-10 pt-24">
			<div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
				<header className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
					<div className="flex flex-wrap items-start justify-between gap-4">
						<div>
							<p className="text-xs font-semibold uppercase tracking-wider text-sky-600">Partner</p>
							<h1 className="mt-1 text-2xl font-bold text-slate-900">Earnings & Settlements</h1>
							<p className="mt-1 text-sm text-slate-500">Review your monthly net sales, fees, and payout outcomes.</p>
						</div>
						<Button variant="outline" size="sm" onClick={() => void loadData()} leftIcon={<RefreshCcw size={14} />}>
							Refresh
						</Button>
					</div>
				</header>

				<section className="grid gap-4 sm:grid-cols-5">
					{[
						{ label: 'Settlements', value: metrics.settlementCount },
						{ label: 'Net Sales', value: `PKR ${metrics.totalNetSales.toLocaleString()}` },
						{ label: 'Platform Fees', value: `PKR ${metrics.totalPlatformFees.toLocaleString()}` },
						{ label: 'Your Payout', value: `PKR ${metrics.totalPayout.toLocaleString()}` },
						{ label: 'Take Rate', value: `${metrics.takeRate.toFixed(2)}%` },
					].map((card) => (
						<article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
							<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{card.label}</p>
							<p className="mt-2 text-2xl font-bold text-slate-900">{loading ? '...' : card.value}</p>
						</article>
					))}
				</section>

				<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
					<div className="flex flex-wrap items-center gap-3">
						<select
							value={monthFilter}
							onChange={(event) => setMonthFilter(event.target.value)}
							className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
						>
							<option value="ALL">All Months</option>
							{monthOptions.map((month) => (
								<option key={month} value={month}>{month}</option>
							))}
						</select>
						<select
							value={statusFilter}
							onChange={(event) => setStatusFilter(event.target.value as 'ALL' | SettlementRow['status'])}
							className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
						>
							<option value="ALL">All Statuses</option>
							<option value="PENDING">PENDING</option>
							<option value="FINALIZED">FINALIZED</option>
							<option value="PAID">PAID</option>
						</select>
					</div>

					<div className="mt-4 overflow-x-auto">
						<table className="min-w-full text-sm">
							<thead>
								<tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
									<th className="px-2 py-2">Month</th>
									<th className="px-2 py-2">Gross</th>
									<th className="px-2 py-2">Refunds</th>
									<th className="px-2 py-2">Net</th>
									<th className="px-2 py-2">Orders</th>
									<th className="px-2 py-2">Rate</th>
									<th className="px-2 py-2">Fee</th>
									<th className="px-2 py-2">Payout</th>
									<th className="px-2 py-2">Status</th>
								</tr>
							</thead>
							<tbody>
								{filteredSettlements.map((row) => (
									<tr key={row.id} className="border-b border-slate-100">
										<td className="px-2 py-3 text-slate-700">{row.period_month}</td>
										<td className="px-2 py-3 text-slate-700">PKR {Number(row.gross_sales).toLocaleString()}</td>
										<td className="px-2 py-3 text-slate-700">PKR {Number(row.refunds).toLocaleString()}</td>
										<td className="px-2 py-3 text-slate-700">PKR {Number(row.net_sales).toLocaleString()}</td>
										<td className="px-2 py-3 text-slate-700">{row.order_count}</td>
										<td className="px-2 py-3 text-slate-700">{row.rate_percent}% + PKR {Number(row.fixed_fee_per_order).toLocaleString()}/order</td>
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

						{!loading && filteredSettlements.length === 0 && (
							<p className="py-8 text-center text-sm text-slate-500">No settlements found for selected filters.</p>
						)}
					</div>
				</section>

				<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
					<h2 className="text-lg font-bold text-slate-900">Active Sales Fee Tiers</h2>
					<div className="mt-4 space-y-2">
						{feeRules.map((rule) => (
							<div key={rule.id} className="rounded-xl border border-slate-200 p-3">
								<p className="text-sm font-semibold text-slate-800">
									PKR {Number(rule.min_sales).toLocaleString()} to {rule.max_sales == null ? 'No Cap' : `PKR ${Number(rule.max_sales).toLocaleString()}`}
								</p>
								<p className="text-xs text-slate-500">{rule.rate_percent}% + PKR {Number(rule.fixed_fee_per_order).toLocaleString()} per order · Effective {rule.effective_from}</p>
							</div>
						))}

						{!loading && feeRules.length === 0 && (
							<p className="rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-500">No active fee tiers published yet.</p>
						)}
					</div>
				</section>
			</div>
		</div>
	);
};

export default PartnerEarnings;
