import { NextRequest } from "next/server";
import { blogPostForApp, getBlogPostByAppId } from "@/services/blog-api";
import { apiError, apiServerError, publicJson } from "@/utils/api-response";

/** The id as text; a segment that is still percent-encoded (a slug with ﷺ) is decoded. */
function decodedSegment(raw: string): string {
  try {
    return decodeURIComponent(raw).normalize("NFC");
  } catch {
    return raw;
  }
}

/** One published post, by its app id (old database id or slug). */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const post = getBlogPostByAppId(decodedSegment(id));
    if (!post) return apiError("Blog post not found.", 404);

    return publicJson(request, { success: true, post: blogPostForApp(post) });
  } catch (error) {
    return apiServerError("api/v1/blog/[id]", error, "Failed to fetch the blog post.");
  }
}
