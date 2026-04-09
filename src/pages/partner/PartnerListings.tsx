import React, { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, RefreshCcw, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { uploadMultipleImagesToCloudinary } from '../../lib/cloudinary';
import { supabase } from '../../lib/supabase';
import { slugify } from '../../lib/utils';

type PartnerListing = {
	id: string;
	title: string;
	slug: string;
	description: string;
	short_description: string | null;
	type: 'SERVICE' | 'PHYSICAL_PRODUCT';
	category_uuid: string | null;
	price: number;
	currency: string;
	images: string[];
	status: string;
	featured: boolean;
	stock: number | null;
	cash_on_delivery: boolean | null;
	city: string | null;
	country: string | null;
	created_at: string;
	category: { name: string; slug: string } | Array<{ name: string; slug: string }> | null;
};

type CategoryOption = {
	id: string;
	name: string;
	slug: string;
	type: 'SERVICE' | 'PHYSICAL_PRODUCT';
	is_active: boolean;
};

type ListingFormState = {
	title: string;
	slug: string;
	description: string;
	short_description: string;
	type: 'SERVICE' | 'PHYSICAL_PRODUCT';
	category_uuid: string;
	price: number;
	currency: string;
	stock: number;
	city: string;
	country: string;
	status: string;
	cash_on_delivery: boolean;
	existingImages: string[];
	newImageFiles: File[];
};

const statusOptions = ['draft', 'pending_approval', 'active', 'suspended'];

const statusToBadge = (status: string): 'draft' | 'pending' | 'active' | 'rejected' => {
	if (status === 'active') return 'active';
	if (status === 'pending_approval') return 'pending';
	if (status === 'rejected' || status === 'suspended') return 'rejected';
	return 'draft';
};

const getErrorMessage = (error: unknown, fallback: string): string => {
	if (error instanceof Error && error.message) return error.message;
	if (error && typeof error === 'object') {
		const maybe = error as { message?: string; details?: string; hint?: string; code?: string };
		const parts = [maybe.message, maybe.details, maybe.hint].filter(
			(value): value is string => Boolean(value && value.trim()),
		);
		if (parts.length) return parts.join(' | ');
		if (maybe.code) return `Database error (${maybe.code})`;
	}
	return fallback;
};

const defaultFormState = (): ListingFormState => ({
	title: '',
	slug: '',
	description: '',
	short_description: '',
	type: 'SERVICE',
	category_uuid: '',
	price: 0,
	currency: 'PKR',
	stock: 0,
	city: '',
	country: 'Pakistan',
	status: 'draft',
	cash_on_delivery: false,
	existingImages: [],
	newImageFiles: [],
});

const PartnerListings: React.FC = () => {
	const user = useAuthStore((state) => state.user);
	const [loading, setLoading] = useState(true);
	const [savingId, setSavingId] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [modalOpen, setModalOpen] = useState(false);
	const [editingListingId, setEditingListingId] = useState<string | null>(null);
	const [query, setQuery] = useState('');
	const [typeFilter, setTypeFilter] = useState<'ALL' | PartnerListing['type']>('ALL');
	const [statusFilter, setStatusFilter] = useState<'ALL' | string>('ALL');
	const [listings, setListings] = useState<PartnerListing[]>([]);
	const [categories, setCategories] = useState<CategoryOption[]>([]);
	const [form, setForm] = useState<ListingFormState>(defaultFormState());

	const loadListings = async () => {
		if (!user?.id) {
			setListings([]);
			setLoading(false);
			return;
		}

		try {
			setLoading(true);
			const { data, error } = await supabase
				.from('listings')
				.select('id, title, slug, description, short_description, type, category_uuid, price, currency, images, status, featured, stock, cash_on_delivery, city, country, created_at, category:categories!listings_category_uuid_fkey(name, slug)')
				.eq('vendor_id', user.id)
				.order('created_at', { ascending: false });

			if (error) throw error;
			setListings((data ?? []) as PartnerListing[]);
		} catch (error) {
			console.error(error);
			toast.error('Failed to load your listings.');
		} finally {
			setLoading(false);
		}
	};

	const loadCategories = async () => {
		try {
			const { data, error } = await supabase
				.from('categories')
				.select('id, name, slug, type, is_active')
				.eq('is_active', true)
				.order('sort_order', { ascending: true })
				.order('name', { ascending: true });

			if (error) throw error;
			setCategories((data ?? []) as CategoryOption[]);
		} catch (error) {
			console.error(error);
			toast.error(getErrorMessage(error, 'Failed to load categories.'));
		}
	};

	useEffect(() => {
		void loadListings();
		void loadCategories();
	}, [user?.id]);

	const filteredCategoryOptions = useMemo(
		() => categories.filter((category) => category.type === form.type),
		[categories, form.type],
	);

	const filteredListings = useMemo(() => {
		const q = query.trim().toLowerCase();
		return listings.filter((listing) => {
			if (typeFilter !== 'ALL' && listing.type !== typeFilter) return false;
			if (statusFilter !== 'ALL' && listing.status !== statusFilter) return false;
			if (!q) return true;

			const category = Array.isArray(listing.category) ? listing.category[0] : listing.category;
			return (
				listing.title.toLowerCase().includes(q) ||
				category?.name?.toLowerCase().includes(q) ||
				listing.city?.toLowerCase().includes(q)
			);
		});
	}, [listings, query, typeFilter, statusFilter]);

	const metrics = useMemo(() => ({
		total: listings.length,
		active: listings.filter((item) => item.status === 'active').length,
		pending: listings.filter((item) => item.status === 'pending_approval').length,
		featured: listings.filter((item) => item.featured).length,
	}), [listings]);

	const handleStatusChange = async (listingId: string, status: string) => {
		try {
			setSavingId(listingId);
			const { error } = await supabase
				.from('listings')
				.update({ status })
				.eq('id', listingId)
				.eq('vendor_id', user?.id ?? '');

			if (error) throw error;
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
			const { error } = await supabase
				.from('listings')
				.update({ featured: !featured })
				.eq('id', listingId)
				.eq('vendor_id', user?.id ?? '');

			if (error) throw error;
			toast.success(`Listing ${featured ? 'removed from' : 'marked as'} featured.`);
			await loadListings();
		} catch (error) {
			console.error(error);
			toast.error('Unable to update featured flag.');
		} finally {
			setSavingId(null);
		}
	};

	const openCreateModal = () => {
		setEditingListingId(null);
		setForm(defaultFormState());
		setModalOpen(true);
	};

	const openEditModal = (listing: PartnerListing) => {
		setEditingListingId(listing.id);
		setForm({
			title: listing.title,
			slug: listing.slug,
			description: listing.description,
			short_description: listing.short_description ?? '',
			type: listing.type,
			category_uuid: listing.category_uuid ?? '',
			price: Number(listing.price) || 0,
			currency: listing.currency || 'PKR',
			stock: listing.stock ?? 0,
			city: listing.city ?? '',
			country: listing.country ?? 'Pakistan',
			status: listing.status,
			cash_on_delivery: Boolean(listing.cash_on_delivery),
			existingImages: listing.images ?? [],
			newImageFiles: [],
		});
		setModalOpen(true);
	};

	const closeModal = () => {
		setModalOpen(false);
		setEditingListingId(null);
		setForm(defaultFormState());
	};

	const handleRemoveExistingImage = (url: string) => {
		setForm((prev) => ({
			...prev,
			existingImages: prev.existingImages.filter((item) => item !== url),
		}));
	};

	const handleRemoveNewImage = (fileName: string) => {
		setForm((prev) => ({
			...prev,
			newImageFiles: prev.newImageFiles.filter((file) => file.name !== fileName),
		}));
	};

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault();

		if (!user?.id) {
			toast.error('You must be logged in as a partner.');
			return;
		}

		if (!form.title.trim() || !form.description.trim()) {
			toast.error('Title and description are required.');
			return;
		}

		if (!form.category_uuid) {
			toast.error('Category is required.');
			return;
		}

		try {
			setSubmitting(true);

			const uploadedImageUrls =
				form.newImageFiles.length > 0
					? await uploadMultipleImagesToCloudinary(form.newImageFiles)
					: [];

			const imageUrls = [...form.existingImages, ...uploadedImageUrls];
			const normalizedSlug = slugify(form.slug || form.title);

			const payload = {
				vendor_id: user.id,
				title: form.title.trim(),
				slug: normalizedSlug,
				description: form.description.trim(),
				short_description: form.short_description.trim() || null,
				type: form.type,
				category_uuid: form.category_uuid,
				price: form.price,
				currency: form.currency.trim() || 'PKR',
				images: imageUrls,
				status: form.status,
				stock: form.type === 'PHYSICAL_PRODUCT' ? Math.max(0, form.stock) : null,
				cash_on_delivery: form.type === 'PHYSICAL_PRODUCT' ? form.cash_on_delivery : null,
				city: form.city.trim() || null,
				country: form.country.trim() || null,
			};

			if (editingListingId) {
				const { error } = await supabase
					.from('listings')
					.update(payload)
					.eq('id', editingListingId)
					.eq('vendor_id', user.id);
				if (error) throw error;
				toast.success('Listing updated.');
			} else {
				const { error } = await supabase.from('listings').insert(payload);
				if (error) throw error;
				toast.success('Listing created.');
			}

			closeModal();
			await loadListings();
		} catch (error) {
			console.error(error);
			toast.error(getErrorMessage(error, 'Unable to save listing.'));
		} finally {
			setSubmitting(false);
		}
	};

	const handleDelete = async (listingId: string) => {
		const confirmed = window.confirm('Delete this listing? This action cannot be undone.');
		if (!confirmed) return;

		try {
			setSavingId(listingId);
			const { error } = await supabase
				.from('listings')
				.delete()
				.eq('id', listingId)
				.eq('vendor_id', user?.id ?? '');

			if (error) throw error;
			toast.success('Listing deleted.');
			await loadListings();
		} catch (error) {
			console.error(error);
			toast.error(getErrorMessage(error, 'Unable to delete listing.'));
		} finally {
			setSavingId(null);
		}
	};

	return (
		<div className="min-h-screen bg-slate-50 pb-10 pt-24">
			<div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
				<header className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
					<div className="flex flex-wrap items-start justify-between gap-4">
						<div>
							<p className="text-xs font-semibold uppercase tracking-wider text-sky-600">Partner</p>
							<h1 className="mt-1 text-2xl font-bold text-slate-900">My Listings</h1>
							<p className="mt-1 text-sm text-slate-500">Manage your catalog, monitor status, and keep your inventory fresh.</p>
						</div>
						<div className="flex items-center gap-2">
							<Button size="sm" onClick={openCreateModal} leftIcon={<Plus size={14} />}>Add Listing</Button>
							<Button variant="outline" size="sm" onClick={() => void loadListings()} leftIcon={<RefreshCcw size={14} />}>
								Refresh
							</Button>
						</div>
					</div>
				</header>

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
								placeholder="Search by title, category, or city"
								className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-sky-500 focus:outline-none"
							/>
						</div>
						<select
							value={typeFilter}
							onChange={(e) => setTypeFilter(e.target.value as 'ALL' | PartnerListing['type'])}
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
									<th className="px-2 py-2">Images</th>
									<th className="px-2 py-2">Type</th>
									<th className="px-2 py-2">Price</th>
									<th className="px-2 py-2">Stock</th>
									<th className="px-2 py-2">Status</th>
									<th className="px-2 py-2">Featured</th>
									<th className="px-2 py-2">Actions</th>
								</tr>
							</thead>
							<tbody>
								{filteredListings.map((listing) => {
									const category = Array.isArray(listing.category) ? listing.category[0] : listing.category;
									return (
										<tr key={listing.id} className="border-b border-slate-100 align-top">
											<td className="px-2 py-3">
												<p className="font-semibold text-slate-800">{listing.title}</p>
												<p className="text-[11px] text-slate-400">/{listing.slug}</p>
												<p className="text-xs text-slate-500">{category?.name ?? 'Uncategorized'} · {listing.city ?? 'N/A'}</p>
											</td>
											<td className="px-2 py-3">
												{listing.images?.[0] ? (
													<img src={listing.images[0]} alt={listing.title} className="h-12 w-12 rounded-lg border border-slate-200 object-cover" />
												) : (
													<div className="flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 text-xs text-slate-400">N/A</div>
												)}
											</td>
											<td className="px-2 py-3">
												<Badge variant={listing.type === 'SERVICE' ? 'default' : 'teal'} size="sm">
													{listing.type === 'SERVICE' ? 'Service' : 'Product'}
												</Badge>
											</td>
											<td className="px-2 py-3 font-semibold text-slate-700">{listing.currency} {Number(listing.price).toLocaleString()}</td>
											<td className="px-2 py-3 text-slate-700">{listing.stock == null ? 'N/A' : listing.stock}</td>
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
														onClick={() => openEditModal(listing)}
														leftIcon={<Pencil size={12} />}
													>
														Edit
													</Button>
													<Button
														variant="ghost"
														size="xs"
														disabled={savingId === listing.id}
														onClick={() => void handleFeaturedToggle(listing.id, listing.featured)}
													>
														{listing.featured ? 'Unfeature' : 'Feature'}
													</Button>
													<Button
														variant="ghost"
														size="xs"
														disabled={savingId === listing.id}
														onClick={() => void handleDelete(listing.id)}
														leftIcon={<Trash2 size={12} />}
													>
														Delete
													</Button>
												</div>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>

						{!loading && filteredListings.length === 0 && (
							<p className="py-8 text-center text-sm text-slate-500">No listings found for current filters.</p>
						)}
					</div>
				</section>

				{modalOpen && (
					<div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4">
						<div className="w-full max-w-4xl rounded-3xl border border-slate-200 bg-white shadow-2xl">
							<div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
								<div>
									<p className="text-xs font-semibold uppercase tracking-wider text-sky-600">Partner Listing</p>
									<h3 className="text-lg font-bold text-slate-900">{editingListingId ? 'Edit Listing' : 'Create Listing'}</h3>
								</div>
								<button onClick={closeModal} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close">
									<X size={16} />
								</button>
							</div>

							<form onSubmit={handleSubmit} className="grid gap-3 p-5 lg:grid-cols-2">
								<input
									value={form.title}
									onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
									onBlur={() => {
										if (!form.slug.trim() && form.title.trim()) {
											setForm((prev) => ({ ...prev, slug: slugify(form.title) }));
										}
									}}
									placeholder="Listing title"
									className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
								/>
								<input
									value={form.slug}
									onChange={(event) => setForm((prev) => ({ ...prev, slug: slugify(event.target.value) }))}
									placeholder="listing-slug"
									className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
								/>
								<select
									value={form.type}
									onChange={(event) => {
										const nextType = event.target.value as 'SERVICE' | 'PHYSICAL_PRODUCT';
										setForm((prev) => ({
											...prev,
											type: nextType,
											category_uuid: '',
										}));
									}}
									className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
								>
									<option value="SERVICE">Service</option>
									<option value="PHYSICAL_PRODUCT">Physical Product</option>
								</select>
								<select
									value={form.category_uuid}
									onChange={(event) => setForm((prev) => ({ ...prev, category_uuid: event.target.value }))}
									className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
								>
									<option value="">Select category</option>
									{filteredCategoryOptions.map((category) => (
										<option key={category.id} value={category.id}>{category.name}</option>
									))}
								</select>
								<input
									type="number"
									step="0.01"
									min={0}
									value={form.price}
									onChange={(event) => setForm((prev) => ({ ...prev, price: Number(event.target.value) || 0 }))}
									placeholder="Price"
									className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
								/>
								<input
									value={form.currency}
									onChange={(event) => setForm((prev) => ({ ...prev, currency: event.target.value.toUpperCase() }))}
									placeholder="Currency"
									className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
								/>
								<select
									value={form.status}
									onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
									className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
								>
									{statusOptions.map((status) => (
										<option key={status} value={status}>{status}</option>
									))}
								</select>
								<input
									value={form.city}
									onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
									placeholder="City"
									className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
								/>
								<input
									value={form.country}
									onChange={(event) => setForm((prev) => ({ ...prev, country: event.target.value }))}
									placeholder="Country"
									className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
								/>

								{form.type === 'PHYSICAL_PRODUCT' && (
									<>
										<input
											type="number"
											min={0}
											value={form.stock}
											onChange={(event) => setForm((prev) => ({ ...prev, stock: Number(event.target.value) || 0 }))}
											placeholder="Stock"
											className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
										/>
										<label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-700">
											<input
												type="checkbox"
												checked={form.cash_on_delivery}
												onChange={(event) => setForm((prev) => ({ ...prev, cash_on_delivery: event.target.checked }))}
											/>
											Cash on delivery
										</label>
									</>
								)}

								<textarea
									value={form.short_description}
									onChange={(event) => setForm((prev) => ({ ...prev, short_description: event.target.value }))}
									rows={2}
									placeholder="Short description"
									className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none lg:col-span-2"
								/>
								<textarea
									value={form.description}
									onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
									rows={4}
									placeholder="Full description"
									className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none lg:col-span-2"
								/>

								<div className="rounded-xl border border-slate-200 bg-slate-50 p-3 lg:col-span-2">
									<p className="text-sm font-semibold text-slate-800">Images (multiple)</p>
									<p className="mt-1 text-xs text-slate-500">New files upload to Cloudinary and URL values are stored in listing images.</p>
									<input
										type="file"
										accept="image/*"
										multiple
										onChange={(event) => {
											const files = Array.from(event.target.files ?? []);
											setForm((prev) => ({
												...prev,
												newImageFiles: [...prev.newImageFiles, ...files],
											}));
											event.currentTarget.value = '';
										}}
										className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
									/>

									<div className="mt-3 grid gap-2 sm:grid-cols-3">
										{form.existingImages.map((url) => (
											<div key={url} className="relative overflow-hidden rounded-lg border border-slate-200 bg-white">
												<img src={url} alt="Existing" className="h-24 w-full object-cover" />
												<button
													type="button"
													onClick={() => handleRemoveExistingImage(url)}
													className="absolute right-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white"
												>
													Remove
												</button>
											</div>
										))}
										{form.newImageFiles.map((file) => (
											<div key={file.name} className="relative rounded-lg border border-dashed border-sky-300 bg-white p-2">
												<p className="line-clamp-2 text-xs text-slate-600">{file.name}</p>
												<button
													type="button"
													onClick={() => handleRemoveNewImage(file.name)}
													className="mt-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700"
												>
													Remove
												</button>
											</div>
										))}
									</div>
								</div>

								<div className="flex gap-2 lg:col-span-2">
									<Button type="submit" size="sm" loading={submitting}>{editingListingId ? 'Update Listing' : 'Create Listing'}</Button>
									<Button type="button" variant="ghost" size="sm" onClick={closeModal}>Cancel</Button>
								</div>
							</form>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default PartnerListings;
