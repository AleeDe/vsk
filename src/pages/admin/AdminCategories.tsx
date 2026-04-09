import React, { useEffect, useMemo, useState } from 'react';
import {
	Backpack,
	BedDouble,
	Coffee,
	FileCheck,
	Package,
	Pencil,
	Plane,
	RefreshCcw,
	Search,
	GripVertical,
	Shirt,
	Stamp,
	Trash2,
	Utensils,
	X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { slugify } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';
import AdminShell from './AdminShell';
import {
	createAdminCategory,
	deleteAdminCategory,
	fetchAdminCategories,
	updateAdminCategory,
	type AdminCategory,
} from './adminApi';

const ICON_LIBRARY = [
	{ key: 'bed-double', label: 'Accommodation', icon: BedDouble },
	{ key: 'utensils', label: 'Food Services', icon: Utensils },
	{ key: 'stamp', label: 'Visa', icon: Stamp },
	{ key: 'file-check', label: 'Documentation', icon: FileCheck },
	{ key: 'backpack', label: 'Accessories', icon: Backpack },
	{ key: 'shirt', label: 'Clothing', icon: Shirt },
	{ key: 'coffee', label: 'Food Products', icon: Coffee },
	{ key: 'package', label: 'Essentials', icon: Package },
	{ key: 'plane', label: 'Travel', icon: Plane },
];

const iconMap = Object.fromEntries(ICON_LIBRARY.map((item) => [item.key, item.icon]));

const getErrorMessage = (error: unknown, fallback: string): string => {
	if (error instanceof Error && error.message) {
		return error.message;
	}

	if (error && typeof error === 'object') {
		const maybeError = error as { message?: string; details?: string; hint?: string; code?: string };
		const parts = [maybeError.message, maybeError.details, maybeError.hint].filter(
			(value): value is string => Boolean(value && value.trim())
		);
		if (parts.length > 0) {
			return parts.join(' | ');
		}
		if (maybeError.code) {
			return `Database error (${maybeError.code}).`;
		}
	}

	return fallback;
};

const AdminCategories: React.FC = () => {
	const role = useAuthStore((state) => state.user?.role);
	const canWrite = role === 'admin';
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [reordering, setReordering] = useState(false);
	const [modalOpen, setModalOpen] = useState(false);
	const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
	const [draggingCategoryId, setDraggingCategoryId] = useState<string | null>(null);
	const [iconSearchQuery, setIconSearchQuery] = useState('');
	const [searchQuery, setSearchQuery] = useState('');
	const [typeFilter, setTypeFilter] = useState<'ALL' | 'SERVICE' | 'PHYSICAL_PRODUCT'>('ALL');
	const [categories, setCategories] = useState<AdminCategory[]>([]);
	const [form, setForm] = useState({
		name: '',
		slug: '',
		type: 'SERVICE' as 'SERVICE' | 'PHYSICAL_PRODUCT',
		description: '',
		icon: 'package',
		sort_order: 0,
		is_active: true,
	});

	const loadData = async () => {
		try {
			setLoading(true);
			const categoryRows = await fetchAdminCategories();
			setCategories(categoryRows);
		} catch (error) {
			console.error(error);
			toast.error(getErrorMessage(error, 'Failed to load categories.'));
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		void loadData();
	}, []);

	const totals = useMemo(() => ({
		all: categories.length,
		active: categories.filter((c) => c.is_active).length,
		service: categories.filter((c) => c.type === 'SERVICE').length,
		product: categories.filter((c) => c.type === 'PHYSICAL_PRODUCT').length,
	}), [categories]);

	const visibleCategories = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		return categories.filter((category) => {
			if (typeFilter !== 'ALL' && category.type !== typeFilter) {
				return false;
			}

			if (!q) {
				return true;
			}

			return category.name.toLowerCase().includes(q) || category.slug.toLowerCase().includes(q);
		});
	}, [categories, searchQuery, typeFilter]);

	const canReorder = searchQuery.trim().length === 0 && typeFilter === 'ALL';

	const filteredIcons = useMemo(() => {
		const q = iconSearchQuery.trim().toLowerCase();
		if (!q) {
			return ICON_LIBRARY;
		}

		return ICON_LIBRARY.filter((item) =>
			item.label.toLowerCase().includes(q) || item.key.toLowerCase().includes(q)
		);
	}, [iconSearchQuery]);

	const openCreateModal = () => {
		if (!canWrite) {
			toast.error('Only admin can modify categories.');
			return;
		}

		setEditingCategoryId(null);
		setForm({
			name: '',
			slug: '',
			type: 'SERVICE',
			description: '',
			icon: 'package',
			sort_order: 0,
			is_active: true,
		});
		setIconSearchQuery('');
		setModalOpen(true);
	};

	const closeModal = () => {
		setModalOpen(false);
		setEditingCategoryId(null);
		setIconSearchQuery('');
	};

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault();

		if (!canWrite) {
			toast.error('Only admin can modify categories.');
			return;
		}

		if (!form.name.trim()) {
			toast.error('Category name is required.');
			return;
		}

		const normalizedSlug = slugify(form.slug || form.name);
		if (!normalizedSlug) {
			toast.error('Valid slug is required.');
			return;
		}

		try {
			setSaving(true);
			if (editingCategoryId) {
				await updateAdminCategory(editingCategoryId, {
					name: form.name.trim(),
					slug: normalizedSlug,
					type: form.type,
					description: form.description.trim() || null,
					icon: form.icon,
					sort_order: form.sort_order,
					is_active: form.is_active,
				});
				toast.success('Category updated.');
			} else {
				await createAdminCategory({
					name: form.name.trim(),
					slug: normalizedSlug,
					type: form.type,
					description: form.description.trim() || null,
					icon: form.icon,
					sort_order: form.sort_order,
				});
				toast.success('Category created.');
			}

			closeModal();
			await loadData();
		} catch (error) {
			console.error(error);
			toast.error(getErrorMessage(error, 'Unable to save category.'));
		} finally {
			setSaving(false);
		}
	};

	const handleEdit = (category: AdminCategory) => {
		if (!canWrite) {
			toast.error('Only admin can modify categories.');
			return;
		}

		setEditingCategoryId(category.id);
		setForm({
			name: category.name,
			slug: category.slug,
			type: category.type,
			description: category.description ?? '',
			icon: category.icon ?? 'package',
			sort_order: category.sort_order ?? 0,
			is_active: category.is_active,
		});
		setIconSearchQuery('');
		setModalOpen(true);
	};

	const handleDelete = async (categoryId: string) => {
		if (!canWrite) {
			toast.error('Only admin can modify categories.');
			return;
		}

		const confirmed = window.confirm('Delete this category? Listings in this category will be detached.');
		if (!confirmed) return;

		try {
			await deleteAdminCategory(categoryId);
			toast.success('Category deleted.');
			await loadData();
		} catch (error) {
			console.error(error);
			toast.error(getErrorMessage(error, 'Unable to delete category.'));
		}
	};

	const handleToggleActive = async (category: AdminCategory) => {
		if (!canWrite) {
			toast.error('Only admin can modify categories.');
			return;
		}

		try {
			await updateAdminCategory(category.id, { is_active: !category.is_active });
			toast.success(`Category ${category.is_active ? 'disabled' : 'enabled'}.`);
			await loadData();
		} catch (error) {
			console.error(error);
			toast.error(getErrorMessage(error, 'Unable to update category status.'));
		}
	};

	const persistSortOrder = async (rows: AdminCategory[]) => {
		if (!canWrite) {
			toast.error('Only admin can modify categories.');
			return;
		}

		try {
			setReordering(true);
			await Promise.all(
				rows.map((row, index) => updateAdminCategory(row.id, { sort_order: index + 1 }))
			);
			toast.success('Category order updated.');
			await loadData();
		} catch (error) {
			console.error(error);
			toast.error(getErrorMessage(error, 'Unable to save category order.'));
		} finally {
			setReordering(false);
		}
	};

	const handleDropOnCategory = async (targetCategoryId: string) => {
		if (!canWrite || !draggingCategoryId || draggingCategoryId === targetCategoryId || !canReorder) {
			setDraggingCategoryId(null);
			return;
		}

		const sourceIndex = categories.findIndex((c) => c.id === draggingCategoryId);
		const targetIndex = categories.findIndex((c) => c.id === targetCategoryId);
		if (sourceIndex < 0 || targetIndex < 0) {
			setDraggingCategoryId(null);
			return;
		}

		const next = [...categories];
		const [moved] = next.splice(sourceIndex, 1);
		next.splice(targetIndex, 0, moved);

		setCategories(next.map((row, index) => ({ ...row, sort_order: index + 1 })));
		setDraggingCategoryId(null);
		await persistSortOrder(next);
	};

	const handleResetOrder = async () => {
		if (!canWrite) {
			toast.error('Only admin can modify categories.');
			return;
		}

		const sorted = [...categories].sort((a, b) => a.name.localeCompare(b.name));
		setCategories(sorted.map((row, index) => ({ ...row, sort_order: index + 1 })));
		await persistSortOrder(sorted);
	};

	return (
		<AdminShell
			title="Category Management"
			subtitle="Create and curate catalog categories used across products and services."
			actions={
				<div className="flex items-center gap-2">
					<Button variant="outline" size="sm" onClick={() => void loadData()} leftIcon={<RefreshCcw size={14} />}>
						Refresh
					</Button>
					<Button
						variant="ghost"
						size="sm"
						disabled={!canWrite || reordering || categories.length === 0}
						onClick={() => void handleResetOrder()}
					>
						Reset Order
					</Button>
					<Button size="sm" disabled={!canWrite} onClick={openCreateModal}>Add Category</Button>
				</div>
			}
		>
			<section className="grid gap-4 sm:grid-cols-4">
				{[
					{ label: 'Total', value: totals.all },
					{ label: 'Active', value: totals.active },
					{ label: 'Service', value: totals.service },
					{ label: 'Product', value: totals.product },
				].map((item) => (
					<article key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{item.label}</p>
						<p className="mt-2 text-2xl font-bold text-slate-900">{loading ? '...' : item.value}</p>
					</article>
				))}
			</section>

			<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
				<h2 className="text-lg font-bold text-slate-900">Categories</h2>
				{!canWrite && (
					<p className="mt-1 text-xs font-semibold text-amber-700">
						Read-only mode: only admin can create, update, delete, or reorder categories.
					</p>
				)}
				<p className="mt-1 text-xs text-slate-500">
					{canReorder
						? 'Drag categories using the handle to reorder them.'
						: 'Clear search/filter to enable drag-and-drop reorder.'}
				</p>
				<div className="mt-4 flex flex-wrap items-center gap-3">
					<div className="relative grow">
						<Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
						<input
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Search by name or slug"
							className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-sky-500 focus:outline-none"
						/>
					</div>
					<select
						value={typeFilter}
						onChange={(e) => setTypeFilter(e.target.value as 'ALL' | 'SERVICE' | 'PHYSICAL_PRODUCT')}
						className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
					>
						<option value="ALL">All Types</option>
						<option value="SERVICE">Service</option>
						<option value="PHYSICAL_PRODUCT">Product</option>
					</select>
					{reordering && <span className="text-xs font-semibold text-sky-600">Saving order...</span>}
				</div>

				<div className="mt-4 overflow-x-auto">
					<table className="min-w-full text-sm">
						<thead>
							<tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
								<th className="px-2 py-2">Move</th>
								<th className="px-2 py-2">Icon</th>
								<th className="px-2 py-2">Name</th>
								<th className="px-2 py-2">Slug</th>
								<th className="px-2 py-2">Type</th>
								<th className="px-2 py-2">Listings</th>
								<th className="px-2 py-2">State</th>
								<th className="px-2 py-2">Actions</th>
							</tr>
						</thead>
						<tbody>
							{visibleCategories.map((category) => {
								const Icon = category.icon ? iconMap[category.icon as keyof typeof iconMap] : undefined;
								return (
									<tr key={category.id} className="border-b border-slate-100">
										<td
											className="px-2 py-3"
											draggable={canWrite && canReorder}
											onDragStart={() => setDraggingCategoryId(category.id)}
											onDragOver={(event) => {
												if (canWrite && canReorder) {
													event.preventDefault();
												}
											}}
											onDrop={() => void handleDropOnCategory(category.id)}
											onDragEnd={() => setDraggingCategoryId(null)}
										>
												<div className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${canWrite && canReorder ? 'cursor-grab bg-slate-100 text-slate-600' : 'bg-slate-50 text-slate-300'}`}>
												<GripVertical size={14} />
											</div>
										</td>
										<td className="px-2 py-3">
											{Icon ? (
												<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
													<Icon size={16} />
												</div>
											) : (
												<div className="h-8 w-8 rounded-lg bg-slate-100" />
											)}
										</td>
										<td className="px-2 py-3 font-semibold text-slate-800">{category.name}</td>
										<td className="px-2 py-3 text-slate-600">{category.slug}</td>
										<td className="px-2 py-3">
											<Badge variant={category.type === 'SERVICE' ? 'default' : 'teal'} size="sm">
												{category.type === 'SERVICE' ? 'Service' : 'Product'}
											</Badge>
										</td>
										<td className="px-2 py-3 text-slate-700">{category.item_count ?? 0}</td>
										<td className="px-2 py-3">
											<Badge variant={category.is_active ? 'active' : 'draft'} size="sm" dot>
												{category.is_active ? 'Active' : 'Inactive'}
											</Badge>
										</td>
										<td className="px-2 py-3">
											<div className="flex flex-wrap gap-2">
												<Button variant="ghost" size="xs" disabled={!canWrite} onClick={() => handleEdit(category)} leftIcon={<Pencil size={12} />}>
													Edit
												</Button>
												<Button variant="ghost" size="xs" disabled={!canWrite} onClick={() => void handleToggleActive(category)}>
													{category.is_active ? 'Disable' : 'Enable'}
												</Button>
												<Button variant="ghost" size="xs" disabled={!canWrite} onClick={() => void handleDelete(category.id)} leftIcon={<Trash2 size={12} />}>
													Delete
												</Button>
											</div>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>

					{!loading && visibleCategories.length === 0 && (
						<p className="py-6 text-center text-sm text-slate-500">No categories found.</p>
					)}
				</div>
			</section>

			{modalOpen && (
				<div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4">
					<div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white shadow-2xl">
						<div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
							<div>
								<p className="text-xs font-semibold uppercase tracking-wider text-sky-600">Category</p>
								<h3 className="text-lg font-bold text-slate-900">{editingCategoryId ? 'Edit Category' : 'Add New Category'}</h3>
							</div>
							<button onClick={closeModal} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close">
								<X size={16} />
							</button>
						</div>

						<form onSubmit={handleSubmit} className="grid gap-3 p-5 lg:grid-cols-2">
							<input
								value={form.name}
								onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
								onBlur={() => {
									if (!form.slug.trim() && form.name.trim()) {
										setForm((prev) => ({ ...prev, slug: slugify(form.name) }));
									}
								}}
								placeholder="Category name"
								className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
							/>
							<input
								value={form.slug}
								onChange={(e) => setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))}
								placeholder="category-slug"
								className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
							/>
							<select
								value={form.type}
								onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as 'SERVICE' | 'PHYSICAL_PRODUCT' }))}
								className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
							>
								<option value="SERVICE">Service</option>
								<option value="PHYSICAL_PRODUCT">Physical Product</option>
							</select>
							<input
								type="number"
								value={form.sort_order}
								onChange={(e) => setForm((prev) => ({ ...prev, sort_order: Number(e.target.value) || 0 }))}
								placeholder="Sort order"
								className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
							/>

							<div className="lg:col-span-2">
								<p className="mb-2 text-sm font-medium text-slate-700">Select Icon (Library)</p>
								<input
									value={iconSearchQuery}
									onChange={(e) => setIconSearchQuery(e.target.value)}
									placeholder="Search icon"
									className="mb-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
								/>
								<div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
									{filteredIcons.map((item) => {
										const Icon = item.icon;
										const active = form.icon === item.key;
										return (
											<button
												type="button"
												key={item.key}
												onClick={() => setForm((prev) => ({ ...prev, icon: item.key }))}
												className={`rounded-xl border px-2 py-2 text-xs transition-colors ${active ? 'border-sky-500 bg-sky-50 text-sky-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
											>
												<div className="mb-1 flex items-center justify-center"><Icon size={16} /></div>
												{item.label}
											</button>
										);
									})}
								</div>
								{filteredIcons.length === 0 && (
									<p className="mt-2 text-xs text-slate-500">No icons match your search.</p>
								)}
							</div>

							<textarea
								value={form.description}
								onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
								rows={2}
								placeholder="Description"
								className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none lg:col-span-2"
							/>

							<label className="inline-flex items-center gap-2 text-sm text-slate-700 lg:col-span-2">
								<input
									type="checkbox"
									checked={form.is_active}
									onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
								/>
								Active
							</label>

							<div className="flex gap-2 lg:col-span-2">
								<Button type="submit" size="sm" loading={saving}>{editingCategoryId ? 'Update Category' : 'Create Category'}</Button>
								<Button type="button" variant="ghost" size="sm" onClick={closeModal}>Cancel</Button>
							</div>
						</form>
					</div>
				</div>
			)}
		</AdminShell>
	);
};

export default AdminCategories;
