import { fivePillarsOfIslam } from "./posts/five-pillars-of-islam";
import { hudhayfahIbnAlYaman } from "./posts/hudhayfah-ibn-al-yaman";
import { memorizeTheQuranFast } from "./posts/memorize-the-quran-fast";
import { propheticTeachingsAndSpiritualWisdom } from "./posts/prophetic-teachings-and-spiritual-wisdom";
import { rabiAlAwwalAndMawlidAlNabi } from "./posts/rabi-al-awwal-and-mawlid-al-nabi";
import { treatyOfHudaybiyyah } from "./posts/treaty-of-hudaybiyyah";
import { virtuesOfMemorizingTheQuran } from "./posts/virtues-of-memorizing-the-quran";
import type { StaticBlogPost } from "./types";

/** Every blog post published from the codebase, newest first. Add a new post's import here. */
export const STATIC_BLOG_POSTS: readonly StaticBlogPost[] = [
  treatyOfHudaybiyyah,
  fivePillarsOfIslam,
  memorizeTheQuranFast,
  virtuesOfMemorizingTheQuran,
  propheticTeachingsAndSpiritualWisdom,
  rabiAlAwwalAndMawlidAlNabi,
  hudhayfahIbnAlYaman,
];
