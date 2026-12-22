import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteActionButton } from "@/components/shared/DeleteActionButton";
import { LibraryForm } from "@/components/admin/LibraryForm";
import { deleteLibraryItemAction, updateLibraryItem } from "@/app/admin/library/actions";
import { getFeaturedHomepageLibraryCount, getLibraryItemById } from "@/services/library";
import { ActionToast } from "@/components/shared/ToastProvider";
import { requireAdmin } from "@/services/auth-actions";
import { readFlash, type FlashParams } from "@/utils/flash";


export default async function EditLibraryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; created?: string } & FlashParams>;
}) {
  await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  const [item, featuredCount] = await Promise.all([
    getLibraryItemById(id),
    getFeaturedHomepageLibraryCount(),
  ]);

  if (!item) notFound();

  const boundUpdate = updateLibraryItem.bind(null, id);
  const boundDelete = deleteLibraryItemAction.bind(null, id, "list");

  return (
    <div>
      <Link href={`/admin/library/${id}`} className="text-sm text-primary hover:underline">
        ← Back to item
      </Link>
      <h1 className="mt-4 font-serif text-2xl font-semibold text-foreground">Edit library item</h1>

      <ActionToast trigger={query.saved === "1"} paramName="saved" message="Changes saved." variant="info" />
      <ActionToast trigger={query.created === "1"} paramName="created" message="Item created." variant="info" />
      {readFlash(query) && (
        <p className="mt-4 rounded-md bg-destructive-bg px-4 py-3 text-sm text-destructive-text">{readFlash(query)}</p>
      )}

      <div className="mt-8">
        <LibraryForm item={item} featuredCount={featuredCount} action={boundUpdate} submitLabel="Save changes" />
      </div>

      <DeleteActionButton action={boundDelete} itemName="item" />
    </div>
  );
}
