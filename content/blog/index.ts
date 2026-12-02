import { abdAlRahmanIbnAwfFiqh } from "./posts/abd-al-rahman-ibn-awf-fiqh";
import { fivePillarsOfIslam } from "./posts/five-pillars-of-islam";
import { hudhayfahIbnAlYaman } from "./posts/hudhayfah-ibn-al-yaman";
import { legalRulingsAndFatawa } from "./posts/legal-rulings-and-fatawa";
import { memorizeTheQuranFast } from "./posts/memorize-the-quran-fast";
import { propheticTeachingsAndSpiritualWisdom } from "./posts/prophetic-teachings-and-spiritual-wisdom";
import { rabiAlAwwalAndMawlidAlNabi } from "./posts/rabi-al-awwal-and-mawlid-al-nabi";
import { treatyOfHudaybiyyah } from "./posts/treaty-of-hudaybiyyah";
import { virtuesOfMemorizingTheQuran } from "./posts/virtues-of-memorizing-the-quran";
import type { BlogPost } from "./types";

/** Every blog post published from the codebase, newest first. Add a new post's import here. */
export const BLOG_POSTS: readonly BlogPost[] = [
  legalRulingsAndFatawa,
  abdAlRahmanIbnAwfFiqh,
  treatyOfHudaybiyyah,
  fivePillarsOfIslam,
  memorizeTheQuranFast,
  virtuesOfMemorizingTheQuran,
  propheticTeachingsAndSpiritualWisdom,
  rabiAlAwwalAndMawlidAlNabi,
  hudhayfahIbnAlYaman,
];
