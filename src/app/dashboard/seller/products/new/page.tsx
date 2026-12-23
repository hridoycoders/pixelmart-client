"use client";

// Add Product: seller-only form.
// Digital file upload uses the server-authorized private S3 presigned PUT;
// the browser never sees AWS credentials and the bucket stays private.
// Thumbnail is a URL/path field (no public image upload infrastructure exists).

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRequireRole } from "@/components/providers/auth-provider";
import { ApiError, apiRequest, parseBdtToPoisha } from "@/lib/api";
import { Loader2 } from "lucide-react";

const ALLOWED_FILE_TYPES = ["pdf", "zip", "png", "jpg", "jpeg", "mp3", "mp4", "epub", "txt"];
const MAX_FILE_BYTES = 50 * 1024 * 1024;

// Thumbnail/preview images: raster only (the backend rejects SVG).
const ALLOWED_IMAGE_TYPES = ["jpeg", "jpg", "png", "webp"];
const MAX_PREVIEW_IMAGES = 5;

interface UploadedImage {
  key: string;
  previewUrl: string;
  name: string;
}

interface CategoryOption {
  id: string;
  name: string;
}

export default function AddProductPage() {
  const { isPending, authorized } = useRequireRole(["seller"]);
  const router = useRouter();

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Private image keys (only keys are submitted - never temporary URLs).
  const [thumbnailImage, setThumbnailImage] = useState<UploadedImage | null>(null);
  const [previewImages, setPreviewImages] = useState<UploadedImage[]>([]);
  const [uploading, setUploading] = useState<"thumbnail" | "preview" | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const payload = await apiRequest<{ data: { categories: CategoryOption[] } }>("/api/categories");
        if (!cancelled) setCategories(payload.data.categories);
      } catch {
        if (!cancelled) setCategories([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const validate = (): string | null => {
    if (title.trim().length < 3) return "Title must be at least 3 characters.";
    if (!shortDescription.trim()) return "Short description is required.";
    if (description.trim().length < 10) return "Description must be at least 10 characters.";
    const pricePoisha = parseBdtToPoisha(price);
    if (pricePoisha === null) return "Enter a valid price in BDT (e.g. 1250.50).";
    if (discountPrice) {
      const discountPoisha = parseBdtToPoisha(discountPrice);
      if (discountPoisha === null) return "Enter a valid discount price in BDT.";
      if (discountPoisha > pricePoisha) return "Discount price cannot exceed the price.";
    }
    if (!category) return "Choose a category.";
    if (!file) return "Select the digital product file.";
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_FILE_TYPES.includes(extension)) return `Unsupported file type. Allowed: ${ALLOWED_FILE_TYPES.join(", ")}.`;
    if (file.size <= 0 || file.size > MAX_FILE_BYTES) return "File must be between 1 byte and 50 MB.";
    return null;
  };

  const uploadImage = async (imageFile: File, purpose: "thumbnail" | "preview") => {
    if (uploading) return; // clear submit protection during uploads
    const extension = imageFile.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_IMAGE_TYPES.includes(extension)) {
      setError("Unsupported image type. Use JPEG, PNG or WebP.");
      return;
    }
    if (imageFile.size <= 0) {
      setError("The selected image is empty.");
      return;
    }

    setError(null);
    setUploading(purpose);
    try {
      // 1. Server authorizes the upload and picks the object key.
      const payload = await apiRequest<{ data: { upload: { uploadUrl: string; objectKey: string; headers: Record<string, string> } } }>(
        "/api/seller/products/image-upload-url",
        {
          method: "POST",
          body: {
            fileName: imageFile.name,
            fileType: extension,
            fileSize: imageFile.size,
            purpose,
          },
        }
      );
      const upload = payload.data.upload;

      // 2. Direct private upload with the short-lived signed URL.
      const putResponse = await fetch(upload.uploadUrl, {
        method: "PUT",
        headers: upload.headers,
        body: imageFile,
      });
      if (!putResponse.ok) {
        throw new Error(`Image upload failed (${putResponse.status}). Storage may not be configured.`);
      }

      // 3. Keep only the validated object key + a local preview.
      const uploaded: UploadedImage = {
        key: upload.objectKey,
        previewUrl: URL.createObjectURL(imageFile),
        name: imageFile.name,
      };
      if (purpose === "thumbnail") {
        setThumbnailImage(uploaded);
      } else {
        setPreviewImages((previous) => [...previous, uploaded].slice(0, MAX_PREVIEW_IMAGES));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(null);
    }
  };

  const submit = async () => {
    if (submittingRef.current || uploading) return; // duplicate-submit protection
    setError(null);
    setStatus(null);

    const validationMessage = validate();
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const fileType = file!.name.split(".").pop()!.toLowerCase();

      // 1. Ask the server to authorize a private upload (server picks the key).
      setStatus("Authorizing secure upload…");
      const uploadPayload = await apiRequest<{ data: { upload: { uploadUrl: string; objectKey: string; contentType: string } } }>(
        "/api/seller/products/upload-url",
        { method: "POST", body: { fileName: file!.name, fileType, fileSize: file!.size } }
      );
      const upload = uploadPayload.data.upload;

      // 2. Upload the file directly to private S3 with the short-lived signed URL.
      setStatus("Uploading your file…");
      const putResponse = await fetch(upload.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": upload.contentType },
        body: file!,
      });
      if (!putResponse.ok) {
        throw new Error(`File upload failed (${putResponse.status}). Storage may not be configured.`);
      }

      // 3. Create the product with the validated object key.
      setStatus("Creating product…");
      const pricePoisha = parseBdtToPoisha(price)!;
      const discountPoisha = discountPrice ? parseBdtToPoisha(discountPrice) : undefined;
      await apiRequest("/api/seller/products", {
        method: "POST",
        body: {
          title: title.trim(),
          shortDescription: shortDescription.trim(),
          description: description.trim(),
          price: pricePoisha,
          ...(discountPoisha !== undefined && discountPoisha !== null ? { discountPrice: discountPoisha } : {}),
          category,
          tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
          ...(thumbnail.trim() ? { thumbnail: thumbnail.trim() } : {}),
          ...(thumbnailImage ? { thumbnailKey: thumbnailImage.key } : {}),
          ...(previewImages.length > 0 ? { previewImageKeys: previewImages.map((image) => image.key) } : {}),
          fileId: upload.objectKey,
          fileType,
          fileSize: file!.size,
        },
      });

      setStatus("Product created - it is pending admin approval.");
      router.push("/dashboard/seller/products");
    } catch (err) {
      if (err instanceof ApiError && err.isUnauthorized) {
        setError("Your session has expired. Please sign in again.");
      } else {
        setError(err instanceof Error ? err.message : "Could not create the product");
      }
      setStatus(null);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (isPending || !authorized) return null;

  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <FadeIn>
          <h1 className="text-2xl font-bold text-foreground">Add Product</h1>
          <p className="text-muted-foreground">New products are reviewed by an admin before appearing in the marketplace.</p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="rounded-xl border border-border bg-card p-6 space-y-3">
            <Input placeholder="Title" value={title} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)} disabled={submitting} aria-label="Title" />
            <Input placeholder="Short description (max 200)" value={shortDescription} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShortDescription(e.target.value)} maxLength={200} disabled={submitting} aria-label="Short description" />
            <textarea placeholder="Full description" value={description} onChange={(e) => setDescription(e.target.value)} rows={5} disabled={submitting} className="w-full rounded-lg border border-border bg-background p-2 text-sm" aria-label="Full description" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input placeholder="Price in BDT (e.g. 1250.50)" value={price} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPrice(e.target.value)} disabled={submitting} aria-label="Price in BDT" />
              <Input placeholder="Discount price in BDT (optional)" value={discountPrice} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDiscountPrice(e.target.value)} disabled={submitting} aria-label="Discount price in BDT" />
            </div>

            <select value={category} onChange={(e) => setCategory(e.target.value)} disabled={submitting} className="w-full rounded-lg border border-border bg-background px-2 py-2 text-sm" aria-label="Category">
              <option value="">Choose a category…</option>
              {categories.map((option) => (
                <option key={option.id} value={option.id}>{option.name}</option>
              ))}
            </select>

            <Input placeholder="Tags (comma separated)" value={tags} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTags(e.target.value)} disabled={submitting} aria-label="Tags" />

            {/* Thumbnail: private image upload (JPEG/PNG/WebP) or a legacy URL/path. */}
            <div className="space-y-2 rounded-lg border border-border p-3">
              <p className="text-sm text-muted-foreground">Thumbnail image (JPEG, PNG or WebP)</p>
              {thumbnailImage ? (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                  <img src={thumbnailImage.previewUrl} alt="Thumbnail preview" className="h-16 w-16 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{thumbnailImage.name}</span>
                  <Button size="sm" variant="ghost" onClick={() => setThumbnailImage(null)} disabled={uploading !== null || submitting}>Remove</Button>
                </div>
              ) : (
                <input
                  type="file"
                  accept=".jpeg,.jpg,.png,.webp"
                  aria-label="Thumbnail image"
                  disabled={uploading !== null || submitting}
                  onChange={(event) => {
                    const selected = event.target.files?.[0];
                    if (selected) void uploadImage(selected, "thumbnail");
                    event.target.value = "";
                  }}
                  className="block w-full text-sm text-muted-foreground"
                />
              )}
              {uploading === "thumbnail" && (
                <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> Uploading thumbnail…</p>
              )}
              <Input placeholder="…or a thumbnail URL/path (legacy, optional)" value={thumbnail} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setThumbnail(e.target.value)} disabled={submitting} aria-label="Thumbnail URL" />
            </div>

            {/* Preview images (up to 5). */}
            <div className="space-y-2 rounded-lg border border-border p-3">
              <p className="text-sm text-muted-foreground">Preview images ({previewImages.length}/{MAX_PREVIEW_IMAGES})</p>
              {previewImages.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {previewImages.map((image) => (
                    <div key={image.key} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                      <img src={image.previewUrl} alt={image.name} className="h-16 w-16 rounded-lg object-cover" />
                      <button
                        type="button"
                        onClick={() => setPreviewImages((previous) => previous.filter((entry) => entry.key !== image.key))}
                        disabled={uploading !== null || submitting}
                        className="absolute -right-1 -top-1 rounded-full bg-destructive px-1.5 text-xs text-white"
                        aria-label={`Remove preview ${image.name}`}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {previewImages.length < MAX_PREVIEW_IMAGES && (
                <input
                  type="file"
                  accept=".jpeg,.jpg,.png,.webp"
                  aria-label="Preview images"
                  disabled={uploading !== null || submitting}
                  onChange={(event) => {
                    const selected = event.target.files?.[0];
                    if (selected) void uploadImage(selected, "preview");
                    event.target.value = "";
                  }}
                  className="block w-full text-sm text-muted-foreground"
                />
              )}
              {uploading === "preview" && (
                <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> Uploading preview…</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="product-file" className="text-sm text-muted-foreground">Digital product file (max 50 MB)</label>
              <input
                id="product-file"
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                disabled={submitting}
                className="block w-full text-sm text-muted-foreground"
                accept={ALLOWED_FILE_TYPES.map((extension) => `.${extension}`).join(",")}
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
            {status && <p className="text-sm text-muted-foreground">{status}</p>}

            <Button onClick={() => void submit()} disabled={submitting || uploading !== null} className="w-full">
              {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {submitting ? "Creating…" : "Create product"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Your file is uploaded to private storage and delivered through short-lived signed links. PixelMart never
              exposes AWS credentials to the browser.
            </p>
          </div>
        </FadeIn>
      </div>
    </main>
  );
}
