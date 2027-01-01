"use client";

// My Products: seller-only product list with pagination, status filters,
// inline editing and soft deletion (uses the existing seller product APIs).

import { Fragment, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { useRequireRole } from "@/components/providers/auth-provider";
import { apiRequest, formatBdt, parseBdtToPoisha, uploadSellerImage } from "@/lib/api";
import { apiBaseUrl } from "@/lib/site";
import { Loader2, Plus } from "lucide-react";

interface SellerProductRow {
  _id: string;
  title: string;
  price: number;
  discountPrice?: number | null;
  approvalStatus: "pending" | "approved" | "rejected";
  rejectionReason?: string | null;
  active: boolean;
  createdAt: string;
  thumbnailKey?: string | null;
  previewImageKeys?: string[];
}

interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export default function SellerProductsPage() {
  const { isPending, authorized } = useRequireRole(["seller"]);

  const [products, setProducts] = useState<SellerProductRow[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [page, setPage] = useState(1);
  const [approvalStatus, setApprovalStatus] = useState("");
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editThumbnailKey, setEditThumbnailKey] = useState<string | null>(null);
  const [editPreviewKeys, setEditPreviewKeys] = useState<string[]>([]);
  const [imageBusy, setImageBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const query = new URLSearchParams({ page: String(page), limit: "8" });
      if (approvalStatus) query.set("approvalStatus", approvalStatus);
      const payload = await apiRequest<{ data: { products: SellerProductRow[]; page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } }>(
        `/api/seller/products?${query.toString()}`
      );
      const data = payload.data;
      setProducts(data.products);
      setMeta({ page: data.page, limit: data.limit, total: data.total, totalPages: data.totalPages, hasNextPage: data.hasNextPage, hasPrevPage: data.hasPrevPage });
      setState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load products");
      setState("error");
    }
  }, [page, approvalStatus]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  const startEdit = (product: SellerProductRow) => {
    setEditingId(product._id);
    setEditTitle(product.title);
    setEditPrice((product.price / 100).toFixed(2));
    setEditThumbnailKey(product.thumbnailKey ?? null);
    setEditPreviewKeys(product.previewImageKeys ?? []);
    setError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditThumbnailKey(null);
    setEditPreviewKeys([]);
  };

  const uploadEditImage = async (file: File, purpose: "thumbnail" | "preview") => {
    if (imageBusy) return; // duplicate-upload protection
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["jpeg", "jpg", "png", "webp"].includes(extension)) {
      setError("Unsupported image type. Use JPEG, PNG or WebP.");
      return;
    }
    if (purpose === "preview" && editPreviewKeys.length >= 5) {
      setError("At most 5 preview images are allowed.");
      return;
    }
    setImageBusy(true);
    setError(null);
    try {
      const uploaded = await uploadSellerImage(file, purpose);
      if (purpose === "thumbnail") {
        setEditThumbnailKey(uploaded.key);
      } else {
        setEditPreviewKeys((previous) => [...new Set([...previous, uploaded.key])].slice(0, 5));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setImageBusy(false);
    }
  };

  const saveEdit = async (product: SellerProductRow) => {
    if (busyId || imageBusy) return;
    const pricePoisha = parseBdtToPoisha(editPrice);
    if (pricePoisha === null) {
      setError("Enter a valid price in BDT.");
      return;
    }

    const imagesChanged =
      (editThumbnailKey ?? null) !== (product.thumbnailKey ?? null) ||
      JSON.stringify(editPreviewKeys) !== JSON.stringify(product.previewImageKeys ?? []);

    setBusyId(product._id);
    setError(null);
    try {
      await apiRequest(`/api/seller/products/${product._id}`, {
        method: "PATCH",
        body: {
          title: editTitle.trim(),
          price: pricePoisha,
          ...(imagesChanged
            ? {
                ...(editThumbnailKey ? { thumbnailKey: editThumbnailKey } : {}),
                previewImageKeys: editPreviewKeys,
              }
            : {}),
        },
      });
      cancelEdit();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update product");
    } finally {
      setBusyId(null);
    }
  };

  const softDelete = async (product: SellerProductRow) => {
    if (busyId) return;
    if (!window.confirm(`Deactivate "${product.title}"? It will be hidden from the marketplace (soft delete).`)) return;
    setBusyId(product._id);
    setError(null);
    try {
      await apiRequest(`/api/seller/products/${product._id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not deactivate product");
    } finally {
      setBusyId(null);
    }
  };

  if (isPending || !authorized) return null;

  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <FadeIn>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground">My Products</h1>
              <p className="text-muted-foreground">Manage your product catalog</p>
            </div>
            <Button asChild>
              <Link href="/dashboard/seller/products/new">
                <Plus className="size-4" aria-hidden="true" /> Add product
              </Link>
            </Button>
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={approvalStatus}
                onChange={(e) => {
                  setPage(1);
                  setApprovalStatus(e.target.value);
                }}
                className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm"
                aria-label="Filter by approval status"
              >
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              {meta && <span className="text-xs text-muted-foreground">{meta.total} product{meta.total === 1 ? "" : "s"}</span>}
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
            {state === "loading" && (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Loading products…
              </p>
            )}

            {state === "ready" && (
              <Table>
                <TableHead>
                  <tr>
                    <TableCell>Product</TableCell>
                    <TableCell className="text-right">Price</TableCell>
                    <TableCell className="text-center">Approval</TableCell>
                    <TableCell className="text-center">Active</TableCell>
                    <TableCell className="text-right">Actions</TableCell>
                  </tr>
                </TableHead>
                <TableBody>
                  {products.map((product) => (
                    <Fragment key={product._id}>
                    <TableRow>
                      <TableCell className="max-w-64">
                        <span className="flex items-center gap-2">
                          {/* eslint-disable-next-line @next/next/no-img-element -- signed remote image via API proxy */}
                          <img
                            src={`${apiBaseUrl}/api/products/${product._id}/image/thumbnail`}
                            alt=""
                            className="h-10 w-10 rounded object-cover"
                            onError={(event) => {
                              event.currentTarget.src = "/placeholder-thumbnail.svg";
                            }}
                          />
                          <span className="min-w-0">
                            {editingId === product._id ? (
                              <Input value={editTitle} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditTitle(e.target.value)} aria-label="Edit title" />
                            ) : (
                              <span className="block truncate font-medium">{product.title}</span>
                            )}
                            <span className="block font-mono text-xs text-muted-foreground">{product._id.slice(-8)}</span>
                          </span>
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {editingId === product._id ? (
                          <Input value={editPrice} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditPrice(e.target.value)} className="w-28" aria-label="Edit price in BDT" />
                        ) : (
                          formatBdt(product.price)
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="status-badge">{product.approvalStatus}</span>
                        {product.approvalStatus === "rejected" && product.rejectionReason && (
                          <span className="mt-1 block max-w-48 text-xs text-destructive" title={product.rejectionReason}>
                            {product.rejectionReason}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-center text-xs">{product.active ? "Active" : "Inactive"}</TableCell>
                      <TableCell className="text-right">
                        <span className="flex justify-end gap-1">
                          {editingId === product._id ? (
                            <>
                              <Button size="sm" onClick={() => void saveEdit(product)} disabled={busyId === product._id || imageBusy}>Save</Button>
                              <Button size="sm" variant="ghost" onClick={cancelEdit} disabled={busyId === product._id}>Cancel</Button>
                            </>
                          ) : (
                            <>
                              <Button size="sm" variant="outline" onClick={() => startEdit(product)} disabled={busyId === product._id}>Edit</Button>
                              <Button size="sm" variant="ghost" onClick={() => void softDelete(product)} disabled={busyId === product._id || !product.active}>Deactivate</Button>
                            </>
                          )}
                        </span>
                      </TableCell>
                    </TableRow>

                    {editingId === product._id && (
                      <TableRow>
                        <TableCell colSpan={5} className="bg-background">
                          <div className="space-y-3 p-2">
                            <div className="flex flex-wrap items-center gap-4">
                              <div>
                                <p className="mb-1 text-xs text-muted-foreground">Thumbnail</p>
                                {/* eslint-disable-next-line @next/next/no-img-element -- signed remote image via API proxy */}
                                <img
                                  src={editThumbnailKey ? `${apiBaseUrl}/api/products/${product._id}/image/thumbnail` : "/placeholder-thumbnail.svg"}
                                  alt="Thumbnail"
                                  className="h-16 w-16 rounded object-cover"
                                  onError={(event) => { event.currentTarget.src = "/placeholder-thumbnail.svg"; }}
                                />
                              </div>
                              <label className="text-sm text-muted-foreground">
                                Replace thumbnail (JPEG/PNG/WebP)
                                <input
                                  type="file"
                                  accept=".jpeg,.jpg,.png,.webp"
                                  disabled={imageBusy || busyId === product._id}
                                  onChange={(event) => {
                                    const selected = event.target.files?.[0];
                                    if (selected) void uploadEditImage(selected, "thumbnail");
                                    event.target.value = "";
                                  }}
                                  className="block text-xs"
                                  aria-label="Replace thumbnail"
                                />
                              </label>
                              {imageBusy && <Loader2 className="size-4 animate-spin text-muted-foreground" aria-hidden="true" />}
                            </div>

                            <div>
                              <p className="mb-1 text-xs text-muted-foreground">Preview images ({editPreviewKeys.length}/5)</p>
                              <div className="flex flex-wrap items-center gap-2">
                                {editPreviewKeys.map((key) => {
                                  const savedIndex = (product.previewImageKeys ?? []).indexOf(key);
                                  return (
                                    <div key={key} className="relative">
                                      {savedIndex >= 0 ? (
                                        // eslint-disable-next-line @next/next/no-img-element -- signed remote image via API proxy
                                        <img
                                          src={`${apiBaseUrl}/api/products/${product._id}/image/preview-${savedIndex}`}
                                          alt="Preview"
                                          className="h-14 w-14 rounded object-cover"
                                          onError={(event) => { event.currentTarget.src = "/placeholder-thumbnail.svg"; }}
                                        />
                                      ) : (
                                        <span className="flex h-14 w-14 items-center justify-center rounded border border-border text-[10px] text-muted-foreground">New</span>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => setEditPreviewKeys((previous) => previous.filter((entry) => entry !== key))}
                                        disabled={imageBusy || busyId === product._id}
                                        className="absolute -right-1 -top-1 rounded-full bg-destructive px-1.5 text-xs text-white"
                                        aria-label="Remove preview image"
                                      >
                                        ×
                                      </button>
                                    </div>
                                  );
                                })}
                                {editPreviewKeys.length < 5 && (
                                  <input
                                    type="file"
                                    accept=".jpeg,.jpg,.png,.webp"
                                    disabled={imageBusy || busyId === product._id}
                                    onChange={(event) => {
                                      const selected = event.target.files?.[0];
                                      if (selected) void uploadEditImage(selected, "preview");
                                      event.target.value = "";
                                    }}
                                    className="text-xs"
                                    aria-label="Add preview image"
                                  />
                                )}
                              </div>
                            </div>

                            <p className="text-xs text-muted-foreground">Saved images are shown after saving and refreshing. Only validated private keys are stored.</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                    </Fragment>
                  ))}
                  {products.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">No products yet. Add your first product.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}

            {meta && (
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Page {meta.page} of {meta.totalPages}</span>
                <span className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage}>Prev</Button>
                  <Button size="sm" variant="outline" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}>Next</Button>
                </span>
              </div>
            )}
          </div>
        </FadeIn>
      </div>
    </main>
  );
}
