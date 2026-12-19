import type { LearnPage } from "./types";

/**
 * How every class works; repeated on each page because a reader (or an AI
 * tool) often lands on one subject page only.
 */
const HOW_CLASSES_WORK = `- **Live, not recorded:** every class is taught live on Google Meet, so the teacher hears each student recite and corrects mistakes on the spot.
- **Small groups or one-to-one:** groups are kept small, and one-to-one classes are available.
- **Female teachers:** sisters and girls can study with a female teacher.
- **Languages:** classes are taught in English, Urdu and Kashmiri.
- **Certificate:** students receive a certificate when they complete a course.
- **Fees:** each course shows its enrollment fee and monthly fee in Indian rupees (INR). All common payment methods are accepted; fees are non-refundable.`;

const tajweed: LearnPage = {
  slug: "online-tajweed-classes",
  metaTitle: "Online Tajweed Classes for Beginners and Adults",
  description:
    "Learn Tajweed online in live classes on Google Meet: Makharij, Sifaat, Noon and Meem rules, Madd and more, with a qualified teacher correcting every recitation.",
  label: "Tajweed",
  heading: "Online Tajweed Classes",
  intro:
    "Tajweed is the set of rules for reciting the Quran correctly: where each letter comes from, how it sounds, and when to stretch, merge or pause. Our live online Tajweed classes teach these rules step by step and apply them to your own recitation.",
  courseCategories: ["Tajweed", "Quran"],
  sections: [
    {
      heading: "What you will learn",
      body: `1. **Makharij (articulation points):** where each Arabic letter is pronounced, from the throat to the lips.
2. **Sifaat (letter qualities):** heavy and light letters, letters with echo (Qalqalah) and more.
3. **Rules of Noon Sakinah and Tanween:** Izhar, Idgham, Iqlab and Ikhfa.
4. **Rules of Meem Sakinah:** Ikhfa Shafawi, Idgham Shafawi and Izhar Shafawi.
5. **Madd (elongation):** natural and secondary Madd, and how long to hold each.
6. **Waqf (stopping):** the stopping signs in the Mushaf and how to stop and restart correctly.

Each rule is taught with examples from short surahs, then practised aloud in class until it becomes natural.`,
    },
    {
      heading: "Who these classes are for",
      body: `- Adults who can read the Quran but want to recite it correctly.
- Children who have finished the Qaida and are starting to read the Quran.
- Students preparing for Hifz, who need correct recitation before memorizing.
- Sisters who prefer a female teacher.`,
    },
    { heading: "How the classes work", body: HOW_CLASSES_WORK },
  ],
  faqs: [
    {
      question: "How long does it take to learn Tajweed?",
      answer:
        "Most students learn the core rules in six to nine months with regular classes and daily practice. Applying them fluently to the whole Quran takes longer and improves with every recitation your teacher corrects.",
    },
    {
      question: "Can I learn Tajweed online without knowing Arabic?",
      answer:
        "Yes. You need to be able to read the Arabic letters; you do not need to understand Arabic. If you cannot read yet, start with the Noorani Qaida course first.",
    },
    {
      question: "Is Tajweed only for advanced students?",
      answer:
        "No. Beginners benefit most, because learning the correct sounds early is easier than correcting habits later.",
    },
    {
      question: "Do you have female Tajweed teachers?",
      answer: "Yes. Sisters and girls can study Tajweed with a female teacher.",
    },
  ],
  related: ["noorani-qaida-online", "online-hifz-program", "online-quran-classes-for-kids"],
  review: "scholar-review",
  updatedAt: "2026-12-19",
};

const hifz: LearnPage = {
  slug: "online-hifz-program",
  metaTitle: "Online Hifz Program: Memorize the Quran with a Teacher",
  description:
    "Memorize the Quran online with a Hafiz teacher: a daily lesson (Sabaq), revision of recent lessons (Sabqi) and long-term revision (Manzil), in live classes.",
  label: "Hifz",
  heading: "Online Hifz Program",
  intro:
    "Hifz is memorizing the whole Quran by heart. In our online Hifz program a teacher listens to every lesson live, corrects mistakes, and keeps the student on a fixed plan of new lessons and revision so that what is memorized stays memorized.",
  courseCategories: ["Hifz"],
  sections: [
    {
      heading: "How Hifz is taught",
      body: `Every class follows the method used in traditional Hifz schools:

1. **Sabaq (new lesson):** a few new lines or a page, memorized with correct Tajweed.
2. **Sabqi (recent revision):** the lessons of the last few days, recited to the teacher.
3. **Manzil (old revision):** a larger portion of everything memorized so far, so earlier Juz are not forgotten.

The size of the daily lesson grows with the student's pace. Parents receive regular updates on progress.`,
    },
    {
      heading: "Before starting Hifz",
      body: `A student should be able to read the Quran fluently from the Mushaf with basic Tajweed. Students who are not there yet start with the Qaida or Tajweed course and move to Hifz when the teacher recommends it.`,
    },
    {
      heading: "Who the program is for",
      body: `- Children, usually from around seven years old, who read the Quran fluently.
- Teenagers and adults who want to memorize the Quran or selected surahs.
- Students who started Hifz elsewhere and need a teacher to continue.`,
    },
    { heading: "How the classes work", body: HOW_CLASSES_WORK },
  ],
  faqs: [
    {
      question: "How long does it take to memorize the whole Quran?",
      answer:
        "It depends on the daily lesson and on revision. A student memorizing one page a day, six days a week, covers the 604 pages in about two years; most students take two to four years.",
    },
    {
      question: "Can Hifz be done online?",
      answer:
        "Yes. The teacher hears every recitation live on Google Meet, just as in a classroom, and keeps the same lesson and revision routine.",
    },
    {
      question: "What age is best to start Hifz?",
      answer:
        "Children often start between seven and twelve, once they read the Quran fluently, but adults can memorize too; the plan is adjusted to each student.",
    },
    {
      question: "How many classes are there each week?",
      answer:
        "Hifz needs frequent classes. Each Hifz course page lists its own schedule and fees; contact us on WhatsApp to find a timing that suits you.",
    },
  ],
  related: ["online-tajweed-classes", "online-quran-classes-for-kids", "noorani-qaida-online"],
  review: "scholar-review",
  updatedAt: "2026-12-19",
};

const qaida: LearnPage = {
  slug: "noorani-qaida-online",
  metaTitle: "Noorani Qaida Online: Learn to Read the Quran",
  description:
    "Learn to read the Quran from the start with the Noorani Qaida online: Arabic letters, joining, short vowels and basic Tajweed, for kids and adult beginners.",
  label: "Noorani Qaida",
  heading: "Learn to Read the Quran with the Noorani Qaida",
  intro:
    "The Noorani Qaida is the first book for learning to read the Quran. It starts with the Arabic letters and builds up, lesson by lesson, to reading words and verses. Our teachers take beginners of any age through it in live online classes.",
  courseCategories: ["Quran", "Islamic Studies"],
  sections: [
    {
      heading: "What the Qaida covers",
      body: `1. **The Arabic letters** and how each one sounds.
2. **Joined letters:** how letters change shape at the start, middle and end of a word.
3. **Harakat:** Fathah, Kasrah and Dammah (the short vowels).
4. **Tanween, Sukoon and Shaddah.**
5. **Long vowels (Madd letters).**
6. **Reading practice** with words and short verses from the Quran.

After the Qaida, students move on to reading the Quran itself (Nazira) with Tajweed.`,
    },
    {
      heading: "Who it is for",
      body: `- Children starting their Quran journey, usually from around four or five years old.
- Adults and reverts who never learned to read Arabic.
- Anyone who reads with mistakes and wants to rebuild from the basics.`,
    },
    { heading: "How the classes work", body: HOW_CLASSES_WORK },
  ],
  faqs: [
    {
      question: "How long does it take to finish the Noorani Qaida?",
      answer:
        "Most children finish it in three to six months with regular classes; adults are often quicker. The teacher moves on only when each lesson is read correctly.",
    },
    {
      question: "Can adults learn the Qaida online?",
      answer: "Yes. Many of our beginners are adults, and one-to-one classes are available for those who prefer them.",
    },
    {
      question: "What comes after the Qaida?",
      answer: "Reading the Quran from the Mushaf (Nazira) with Tajweed, and later Hifz if the student wishes.",
    },
  ],
  related: ["online-quran-classes-for-kids", "online-tajweed-classes", "online-islamic-studies"],
  review: "scholar-review",
  updatedAt: "2026-12-19",
};

const kids: LearnPage = {
  slug: "online-quran-classes-for-kids",
  metaTitle: "Online Quran Classes for Kids with Qualified Teachers",
  description:
    "Live online Quran classes for kids: Qaida, Quran reading, Tajweed, Hifz, duas and Islamic manners, with patient teachers and progress updates for parents.",
  label: "Quran for kids",
  heading: "Online Quran Classes for Kids",
  intro:
    "Our online Quran classes for kids teach children to read the Quran correctly, memorize surahs and learn the basics of Islam, in short live classes with patient, qualified teachers. Parents can follow their child's progress.",
  courseCategories: ["Quran", "Tajweed", "Hifz", "Islamic Studies"],
  sections: [
    {
      heading: "What children learn",
      body: `- **Reading:** the Noorani Qaida, then the Quran with correct pronunciation.
- **Tajweed:** the rules of recitation, taught gently and practised every class.
- **Memorization:** short surahs, daily duas and, for those ready, full Hifz.
- **Islamic basics:** prayer, wudu, the pillars of Islam and good manners (adab).`,
    },
    {
      heading: "Why parents choose live online classes",
      body: `- **No travel:** classes happen at home, at a time that fits school.
- **Attention:** small groups, or one-to-one, so every child recites in every class.
- **Safe and supervised:** classes run on Google Meet; parents are welcome to sit in.
- **Female teachers** are available for girls.`,
    },
    { heading: "How the classes work", body: HOW_CLASSES_WORK },
  ],
  faqs: [
    {
      question: "What is the right age to start Quran classes?",
      answer:
        "Most children start the Qaida at four to six years old. Older children start at the level the teacher finds in a first assessment.",
    },
    {
      question: "How long is each class for kids?",
      answer:
        "Classes are kept short enough for children to stay focused. Each course page shows its own schedule.",
    },
    {
      question: "Can parents watch the classes?",
      answer: "Yes. Parents are welcome to sit in, especially in the first few classes.",
    },
    {
      question: "Do girls get a female teacher?",
      answer: "Yes. Female teachers are available for girls.",
    },
  ],
  related: ["noorani-qaida-online", "online-hifz-program", "online-tajweed-classes"],
  review: "scholar-review",
  updatedAt: "2026-12-19",
};

const arabic: LearnPage = {
  slug: "learn-arabic-online",
  metaTitle: "Learn Quranic Arabic Online: Grammar (Nahw and Sarf)",
  description:
    "Learn Quranic Arabic online: Nahw (grammar), Sarf (word forms) and vocabulary of the Quran, in live classes that help you understand what you recite.",
  label: "Arabic",
  heading: "Learn Quranic Arabic Online",
  intro:
    "Our Arabic classes teach the language of the Quran: its grammar (Nahw), word patterns (Sarf) and most common words, so that students begin to understand the verses they recite and the books of Islamic scholarship.",
  courseCategories: ["Arabic"],
  sections: [
    {
      heading: "What you will learn",
      body: `1. **Sarf (morphology):** root letters and the patterns that build verbs and nouns from them.
2. **Nahw (grammar):** sentence structure, cases and how word endings change meaning.
3. **Quranic vocabulary:** the words that appear most often in the Quran.
4. **Reading practice:** short passages from the Quran and Hadith, analysed word by word.`,
    },
    {
      heading: "Who it is for",
      body: `- Students who read the Quran and want to understand it.
- Students of Islamic studies who need Arabic for classical texts.
- Adults with no Arabic beyond reading the script.`,
    },
    { heading: "How the classes work", body: HOW_CLASSES_WORK },
  ],
  faqs: [
    {
      question: "Do I need to read Arabic before joining?",
      answer:
        "You should be able to read the Arabic script. If you cannot, start with the Noorani Qaida course.",
    },
    {
      question: "Is this spoken Arabic?",
      answer: "No. The focus is classical (Quranic) Arabic: understanding the Quran, Hadith and Islamic texts.",
    },
    {
      question: "How long until I understand the Quran?",
      answer:
        "Students usually start recognising common words and sentence patterns within a few months; understanding grows steadily with each level.",
    },
  ],
  related: ["online-tajweed-classes", "online-islamic-studies"],
  review: "scholar-review",
  updatedAt: "2026-12-19",
};

const islamicStudies: LearnPage = {
  slug: "online-islamic-studies",
  metaTitle: "Online Islamic Studies Courses: Fiqh, Seerah, Aqeedah",
  description:
    "Online Islamic studies courses: Fiqh of daily worship, Seerah of the Prophet ﷺ, Aqeedah, Hadith and Tafsir, taught live by qualified teachers for all ages.",
  label: "Islamic studies",
  heading: "Online Islamic Studies Courses",
  intro:
    "Our Islamic studies courses (Elm e Deen) teach the knowledge every Muslim needs: how to pray and fast correctly, the life of the Prophet ﷺ, the core beliefs of Islam, and an introduction to Hadith and Tafsir, in live online classes.",
  courseCategories: ["Islamic Studies", "Tafsir", "Seerah", "Fiqh"],
  sections: [
    {
      heading: "Subjects covered",
      body: `- **Fiqh:** purification, prayer, fasting, zakat and the rulings of daily life.
- **Seerah:** the life of Prophet Muhammad ﷺ and the lessons it teaches.
- **Aqeedah:** the articles of faith.
- **Hadith:** selected sayings of the Prophet ﷺ and their explanation.
- **Tafsir:** the meaning of selected surahs, starting with Juz Amma.
- **Adab and duas:** daily supplications and Islamic manners.`,
    },
    {
      heading: "Who it is for",
      body: `- Children and teenagers who need a strong foundation in Deen.
- Adults who want to learn what they missed growing up.
- New Muslims learning the basics.`,
    },
    { heading: "How the classes work", body: HOW_CLASSES_WORK },
  ],
  faqs: [
    {
      question: "Which school of Fiqh do you follow?",
      answer:
        "Please ask us on WhatsApp before enrolling; the teacher can explain how Fiqh topics are taught in each course.",
    },
    {
      question: "Are these courses suitable for new Muslims?",
      answer: "Yes. Beginner courses start from the basics and one-to-one classes are available.",
    },
    {
      question: "Do I get a certificate?",
      answer: "Yes. Students receive a certificate when they complete a course.",
    },
  ],
  related: ["learn-arabic-online", "online-quran-classes-for-kids", "online-tajweed-classes"],
  review: "scholar-review",
  updatedAt: "2026-12-19",
};

const kashmir: LearnPage = {
  slug: "online-quran-classes-kashmir",
  metaTitle: "Online Quran Classes in Kashmir (Urdu and Kashmiri)",
  description:
    "Online Quran classes from Kashmir, taught in Urdu, Kashmiri and English: Qaida, Tajweed, Hifz and Islamic studies, live on Google Meet for students anywhere.",
  label: "Kashmir",
  heading: "Online Quran Classes in Kashmir",
  intro:
    "Darse Quran Academy is based in Tangmarg, Baramulla, in Jammu and Kashmir. Our teachers teach in Urdu, Kashmiri and English, so students in Kashmir, elsewhere in India and abroad can learn the Quran in the language they are most comfortable with.",
  courseCategories: [],
  sections: [
    {
      heading: "Courses for students in Kashmir",
      body: `- **Noorani Qaida and Quran reading** for children and adult beginners.
- **Tajweed** for correct recitation.
- **Hifz** with daily lessons and revision.
- **Basic Elm e Deen (Islamic studies)**, including a course for students in Jammu and Kashmir.

All classes are live on Google Meet, so students study from home in Srinagar, Baramulla, Anantnag, Sopore, Kupwara or anywhere else.`,
    },
    {
      heading: "Why learn with a Kashmiri academy",
      body: `- **Your language:** explanations in Kashmiri or Urdu when a student needs them.
- **Your timings:** classes are scheduled around school and work in India.
- **Fees in rupees:** every course lists its fee in INR, payable by all common methods.`,
    },
    { heading: "How the classes work", body: HOW_CLASSES_WORK },
  ],
  faqs: [
    {
      question: "Where is Darse Quran Academy located?",
      answer: "Treran, Tangmarg, Baramulla, Jammu and Kashmir 193402, India. Classes are held online on Google Meet.",
    },
    {
      question: "Are classes taught in Kashmiri?",
      answer: "Yes. Classes are taught in Urdu, Kashmiri and English.",
    },
    {
      question: "Can students outside Kashmir join?",
      answer: "Yes. Students join from across India and other countries.",
    },
  ],
  related: ["online-quran-classes-for-kids", "online-tajweed-classes", "online-hifz-program"],
  review: "scholar-review",
  localBusiness: true,
  updatedAt: "2026-12-19",
};

/** Every /learn page, in the order of the /learn index. */
export const LEARN_PAGES: readonly LearnPage[] = [kids, qaida, tajweed, hifz, arabic, islamicStudies, kashmir];

export function getLearnPage(slug: string): LearnPage | undefined {
  return LEARN_PAGES.find((page) => page.slug === slug);
}
