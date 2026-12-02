-- Blog posts are published from the codebase (content/blog); the in-app
-- writing, approval, like and comment features are gone, and with them these
-- tables. Notifications about blog comments go first, since their enum value
-- is removed below.
DELETE FROM "StudentNotification" WHERE "type" = 'BLOG_COMMENT_ADDED';

-- AlterEnum
BEGIN;
CREATE TYPE "StudentNotificationType_new" AS ENUM ('PAYMENT_APPROVED', 'ENROLLMENT_APPROVED', 'ENROLLMENT_REJECTED', 'COURSE_ANNOUNCEMENT', 'PERSONAL_MESSAGE', 'SITE_ANNOUNCEMENT', 'BOOK_ORDER_APPROVED', 'BOOK_ORDER_DECLINED', 'BOOK_ORDER_SHIPPED', 'BOOK_ORDER_REFUNDED');
-- safety: allow removes the BLOG_COMMENT_ADDED value; rows with it were deleted above
ALTER TABLE "StudentNotification" ALTER COLUMN "type" TYPE "StudentNotificationType_new" USING ("type"::text::"StudentNotificationType_new");
-- safety: allow removes the BLOG_COMMENT_ADDED value; rows with it were deleted above
ALTER TYPE "StudentNotificationType" RENAME TO "StudentNotificationType_old";
-- safety: allow removes the BLOG_COMMENT_ADDED value; rows with it were deleted above
ALTER TYPE "StudentNotificationType_new" RENAME TO "StudentNotificationType";
-- safety: allow the old copy of the enum, replaced just above
DROP TYPE "public"."StudentNotificationType_old";
COMMIT;

-- DropForeignKey
-- safety: allow the blog tables are dropped below (feature removed; owner deleted the posts)
ALTER TABLE "BlogComment" DROP CONSTRAINT "BlogComment_blogPostId_fkey";

-- DropForeignKey
-- safety: allow the blog tables are dropped below (feature removed; owner deleted the posts)
ALTER TABLE "BlogComment" DROP CONSTRAINT "BlogComment_userId_fkey";

-- DropForeignKey
-- safety: allow the blog tables are dropped below (feature removed; owner deleted the posts)
ALTER TABLE "BlogImage" DROP CONSTRAINT "BlogImage_blogPostId_fkey";

-- DropForeignKey
-- safety: allow the blog tables are dropped below (feature removed; owner deleted the posts)
ALTER TABLE "BlogLike" DROP CONSTRAINT "BlogLike_blogPostId_fkey";

-- DropForeignKey
-- safety: allow the blog tables are dropped below (feature removed; owner deleted the posts)
ALTER TABLE "BlogLike" DROP CONSTRAINT "BlogLike_userId_fkey";

-- DropForeignKey
-- safety: allow the blog tables are dropped below (feature removed; owner deleted the posts)
ALTER TABLE "BlogPost" DROP CONSTRAINT "BlogPost_createdById_fkey";

-- DropTable
-- safety: allow blog writing, likes and comments are removed; posts now live in content/blog
DROP TABLE "BlogComment";

-- DropTable
-- safety: allow blog writing, likes and comments are removed; posts now live in content/blog
DROP TABLE "BlogImage";

-- DropTable
-- safety: allow blog writing, likes and comments are removed; posts now live in content/blog
DROP TABLE "BlogLike";

-- DropTable
-- safety: allow blog writing, likes and comments are removed; posts now live in content/blog
DROP TABLE "BlogPost";

-- DropEnum
-- safety: allow used only by the dropped BlogPost table
DROP TYPE "BlogApprovalStatus";

