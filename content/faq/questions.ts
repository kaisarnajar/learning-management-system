/** The academy's general questions, shown on /faq and marked up as FAQPage. Plain-text answers. */
export type FaqGroup = { heading: string; items: { question: string; answer: string }[] };

export const FAQ_GROUPS: readonly FaqGroup[] = [
  {
    heading: "About the academy",
    items: [
      {
        question: "What is Darse Quran Academy?",
        answer:
          "Darse Quran Academy is an online Quran and Islamic studies academy founded in 2022 and based in Tangmarg, Kashmir. It teaches Quran reading, Tajweed, Hifz, Arabic and Islamic studies in live online classes.",
      },
      {
        question: "Where is the academy located?",
        answer: "Treran, Tangmarg, Baramulla, Jammu and Kashmir 193402, India. All classes are held online.",
      },
      {
        question: "Who are the teachers?",
        answer:
          "Qualified teachers of Quran, Tajweed, Hifz and Islamic studies. Each teacher has a profile on the Teachers page listing their subjects and courses.",
      },
      {
        question: "Do you have female teachers?",
        answer: "Yes. Sisters and girls can study with a female teacher.",
      },
    ],
  },
  {
    heading: "Classes",
    items: [
      {
        question: "How are classes held?",
        answer: "Live on Google Meet. The teacher sees and hears each student and corrects recitation in real time.",
      },
      {
        question: "Are classes one-to-one or in groups?",
        answer: "Both. Groups are kept small, and one-to-one classes are available.",
      },
      {
        question: "Which languages are classes taught in?",
        answer: "English, Urdu and Kashmiri.",
      },
      {
        question: "Are classes for kids or adults?",
        answer: "Both. There are courses for children from about four years old, for teenagers and for adults, including complete beginners.",
      },
      {
        question: "What do I need to join a class?",
        answer: "A phone, tablet or computer with a stable internet connection and the Google Meet app or a browser.",
      },
      {
        question: "What if I miss a class?",
        answer: "Tell your teacher in advance where possible; the teacher will tell you what to revise before the next class.",
      },
    ],
  },
  {
    heading: "Courses",
    items: [
      {
        question: "Which courses do you offer?",
        answer:
          "Noorani Qaida and Quran reading, Tajweed, Hifz (memorization), Quranic Arabic and Islamic studies (Elm e Deen). The Courses page lists every course open now with its fees and start date.",
      },
      {
        question: "I cannot read Arabic at all. Where do I start?",
        answer: "Start with the Noorani Qaida, which teaches the Arabic letters and reading step by step.",
      },
      {
        question: "How long does a course take?",
        answer: "Each course page shows its duration; most run for six months to a year.",
      },
      {
        question: "Do I get a certificate?",
        answer: "Yes. Students receive a certificate when they complete a course.",
      },
    ],
  },
  {
    heading: "Fees and enrollment",
    items: [
      {
        question: "How much do classes cost?",
        answer:
          "Each course has an enrollment fee and a monthly fee in Indian rupees (INR), shown on its course page.",
      },
      {
        question: "How do I pay?",
        answer: "All common payment methods are accepted. After enrolling you pay from your profile on the website.",
      },
      {
        question: "Are fees refundable?",
        answer: "No. Fees are non-refundable.",
      },
      {
        question: "How do I enroll?",
        answer:
          "Create an account, complete your profile, open the course and press Enroll. Pay the enrollment fee and the academy confirms your place.",
      },
      {
        question: "Can I try a class before paying?",
        answer: "Message us on WhatsApp and we will tell you what is possible for the course you are interested in.",
      },
      {
        question: "How do I contact the academy?",
        answer: "On WhatsApp or by phone at +91 96229 66911, or by email at darsequraann@gmail.com.",
      },
    ],
  },
];
