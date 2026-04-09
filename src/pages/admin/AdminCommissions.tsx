import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import AdminShell from './AdminShell';
import {
	fetchPartnerMonthlySettlements,
	fetchSalesFeeRules,
	type PartnerMonthlySettlement,
	type SalesFeeRule,
} from './adminApi';

const AdminCommissions: React.FC = () => {
	const [loading, setLoading] = useState(true);
	const [rules, setRules] = useState<SalesFeeRule[]>([]);
	const [settlements, setSettlements] = useState<PartnerMonthlySettlement[]>([]);

	const loadData = async () => {
		try {
			setLoading(true);
			const [ruleRows, settlementRows] = await Promise.all([
				fetchSalesFeeRules(),
				fetchPartnerMonthlySettlements(),
			]);

			setRules(ruleRows);
			setSettlements(settlementRows);
		} catch (error) {
			console.error(error);
			toast.error('Failed to load sales fee data.');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		void loadData();
	}, []);

	const metrics = useMemo(() => {
		const activeRules = rules.filter((row) => row.is_active);
		const totalNetSales = settlements.reduce((sum, row) => sum + Number(row.net_sales || 0), 0);
		const totalPlatformFee = settlements.reduce((sum, row) => sum + Number(row.platform_fee || 0), 0);
		return {
			activeRules: activeRules.length,
			settlementCount: settlements.length,
			totalNetSales,
			totalPlatformFee,
		};
	}, [rules, settlements]);

	return (
		<AdminShell
			title="Sales-Based Fees"
			subtitle="Charge partners by monthly net sales tiers and track settlement payouts."
			actions={
				<Button variant="outline" size="sm" onClick={() => void loadData()} leftIcon={<RefreshCcw size={14} />}>
					Refresh
				</Button>
			}
		>
			<section className="grid gap-4 sm:grid-cols-4">
				<article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
					<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Fee Tiers</p>
					<p className="mt-2 text-2xl font-bold text-slate-900">{loading ? '...' : metrics.activeRules}</p>
				</article>
				<article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
					<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Settlement Rows</p>
					<p className="mt-2 text-2xl font-bold text-slate-900">{loading ? '...' : metrics.settlementCount}</p>
				</article>
				<article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
					<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Net Sales Tracked</p>
					<p className="mt-2 text-2xl font-bold text-slate-900">
						{loading ? '...' : `PKR ${metrics.totalNetSales.toLocaleString()}`}
					</p>
				</article>
				<article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
					<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Platform Fees</p>
					<p className="mt-2 text-2xl font-bold text-slate-900">{loading ? '...' : `PKR ${metrics.totalPlatformFee.toLocaleString()}`}</p>
				</article>
			</section>

			<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
				<h2 className="text-lg font-bold text-slate-900">Monthly Sales Fee Tiers</h2>
				<div className="mt-4 space-y-3">
					{rules.map((rule) => (
						<article key={rule.id} className="rounded-2xl border border-slate-200 p-4">
							<div className="flex flex-wrap items-center justify-between gap-3">
								<div>
									<h3 className="text-base font-bold text-slate-900">
										Sales Tier: PKR {Number(rule.min_sales).toLocaleString()} - {rule.max_sales == null ? 'No Cap' : `PKR ${Number(rule.max_sales).toLocaleString()}`}
									</h3>
									<p className="mt-1 text-xs text-slate-500">Effective from {rule.effective_from}</p>
								</div>
								<Badge variant={rule.is_active ? 'active' : 'draft'} size="sm" dot>
									{rule.is_active ? 'Active' : 'Inactive'}
								</Badge>
							</div>
							<div className="mt-3 grid gap-2 sm:grid-cols-2">
								<div className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
									<p className="text-xs text-slate-500">Rate (%)</p>
									<p className="font-semibold text-slate-800">{rule.rate_percent}%</p>
								</div>
								<div className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
									<p className="text-xs text-slate-500">Fixed Fee / Order</p>
									<p className="font-semibold text-slate-800">PKR {Number(rule.fixed_fee_per_order).toLocaleString()}</p>
								</div>
							</div>
						</article>
					))}

					{!loading && rules.length === 0 && (
						<p className="rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-500">No sales fee tiers found.</p>
					)}
				</div>
			</section>

			<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
				<h2 className="text-lg font-bold text-slate-900">Partner Monthly Settlements</h2>
				<div className="mt-4 overflow-x-auto">
					<table className="min-w-full text-sm">
						<thead>
							<tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
								<th className="px-2 py-2">Month</th>
								<th className="px-2 py-2">Partner</th>
								<th className="px-2 py-2">Net Sales</th>
								<th className="px-2 py-2">Fee</th>
								<th className="px-2 py-2">Payout</th>
								<th className="px-2 py-2">Status</th>
							</tr>
						</thead>
						<tbody>
							{settlements.map((row) => (
								<tr key={row.id} className="border-b border-slate-100">
									<td className="px-2 py-3 text-slate-700">{row.period_month}</td>
									<td className="px-2 py-3 text-slate-700">{row.partner_name ?? row.partner_id}</td>
									<td className="px-2 py-3 text-slate-700">PKR {Number(row.net_sales).toLocaleString()}</td>
									<td className="px-2 py-3 text-slate-700">PKR {Number(row.platform_fee).toLocaleString()} ({row.rate_percent}% + PKR {Number(row.fixed_fee_per_order).toLocaleString()}/order)</td>
									<td className="px-2 py-3 text-slate-700">PKR {Number(row.partner_payout).toLocaleString()}</td>
									<td className="px-2 py-3">
										<Badge variant={row.status === 'PAID' ? 'active' : row.status === 'FINALIZED' ? 'pending' : 'draft'} size="sm" dot>
											{row.status}
										</Badge>
									</td>
								</tr>
							))}
						</tbody>
					</table>

					{!loading && settlements.length === 0 && (
						<p className="py-6 text-center text-sm text-slate-500">No monthly settlements found.</p>
					)}
				</div>
			</section>
		</AdminShell>
	);
};

export default AdminCommissions;
