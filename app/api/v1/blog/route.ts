import { NextRequest } from "next/server";
import { blogPostForApp } from "@/services/blog-api";
import { getBlogPostsPage } from "@/services/blogs";
import { parseApiPagination } from "@/utils/api-pagination";
import { apiServerError, publicJson } from "@/utils/api-response";

/** Published blog posts (content/blog), newest first; `search` matches title, excerpt, body and author. */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const { page, pageSize } = parseApiPagination(searchParams);
    const search = searchParams.get("search") || undefined;

    const result = getBlogPostsPage(page, pageSize, search);

    return publicJson(request, {
      success: true,
      data: result.items.map(blogPostForApp),
      totalCount: result.totalCount,
      page,
      pageSize,
    });
  } catch (error) {
    return apiServerError("api/v1/blog", error, "Failed to fetch blog posts.");
  }
}
