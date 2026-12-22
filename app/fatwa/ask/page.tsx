import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import Link from "next/link";
import { AskFatwaForm } from "@/components/fatwa/AskFatwaForm";
import { PageHero } from "@/components/shared/PageHero";
import { auth } from "@/services/auth";

export const metadata: Metadata = {
  title: "Ask a Question",
  description: `Submit your Islamic question to ${BRAND_CONFIG.name} scholars.`,
};

export default async function FatwaAskPage() {
  const session = await auth();

  return (
    <>
      <PageHero
        title="Ask a question"
        description="Submit a question on Islam, Quran, Hadith, Fiqh, Tajweed, Seerah, or related topics. We will email you when it is answered."
      />

      <div className="bg-background py-10 sm:py-12">
        <div className="page-shell">
          <p className="text-center">
            <Link
              href="/fatwa"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-primary transition-colors hover:text-gold"
            >
              ← Browse answered questions
            </Link>
          </p>

          <div className="mx-auto mt-5 max-w-xl">
            <AskFatwaForm
              defaultName={session?.user?.name ?? ""}
              defaultEmail={session?.user?.email ?? ""}
              isLoggedIn={Boolean(session?.user)}
            />
          </div>
        </div>
      </div>
    </>
  );
}
