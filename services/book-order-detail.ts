import { prisma } from "@/utils/prisma";
import { withDbErrorHandling } from "@/utils/db-error";

/**
 * A single book order with everything the admin detail page shows: customer,
 * line items and payment proof.
 */
export async function getBookOrderDetail(id: string) {
  return withDbErrorHandling(async () => {
    const order = await prisma.bookOrder.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: {
          include: { book: { select: { id: true, title: true, author: true } } },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    if (!order) return null;

    return { order };
  }, "Failed to fetch book order");
}
