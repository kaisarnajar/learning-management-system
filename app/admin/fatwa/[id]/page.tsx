import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerFatwaForm } from "@/components/admin/AnswerFatwaForm";
import { DeleteActionButton } from "@/components/shared/DeleteActionButton";
import { answerFatwaQuestion, deleteFatwaQuestionForm, rejectFatwaQuestion } from "@/app/admin/fatwa/actions";
import { getFeaturedHomepageFatwaCount, getFatwaQuestionById } from "@/services/fatwa";
import { ActionToast } from "@/components/shared/ToastProvider";
import { requireAdmin } from "@/services/auth-actions";


export default async function AdminFatwaDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string; email?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  const [question, featuredCount] = await Promise.all([
    getFatwaQuestionById(id),
    getFeaturedHomepageFatwaCount(),
  ]);
  if (!question) notFound();

  const answerAction = answerFatwaQuestion.bind(null, id);
  const rejectAction = rejectFatwaQuestion.bind(null, id);
  const deleteAction = deleteFatwaQuestionForm.bind(null, id);

  return (
    <div>
      <Link href="/admin/fatwa" className="text-sm text-primary hover:underline">
        ← Back to Fatwa Q&A
      </Link>

      <h1 className="mt-4 font-serif text-2xl font-semibold text-foreground">
        {question.approvalStatus === "PENDING"
          ? "Review pending answer"
          : question.answer
            ? "Edit answer"
            : "Answer question"}
      </h1>
      <p className="mt-1 text-sm text-muted">{question.title}</p>

      <ActionToast trigger={query.saved === "1"} paramName="saved" message={`Answer published.${query.email === "anonymous" ? " No notification email was triggered or sent for this anonymous submission." : query.email === "failed" ? " The notification email could not be sent — check SMTP settings in your environment." : query.email === "skipped" ? " SMTP is not configured, so no email was sent." : " The asker has been notified by email. If they don't see it, ask them to check their Spam/Junk folder."}`} variant="info" />

      {query.error && (
        <p className="mt-4 rounded-md bg-destructive-bg px-4 py-3 text-sm text-destructive-text" role="alert">
          {decodeURIComponent(query.error)}
        </p>
      )}

      {question.answer && question.answeredAt && (
        <p className="mt-4 text-sm text-muted">
          First answered{" "}
          {question.answeredAt.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          {question.approvalStatus === "APPROVED"
            ? " · Visible on the public Fatwa section"
            : question.approvalStatus === "PENDING"
              ? " · Pending your approval"
              : " · Rejected"}
        </p>
      )}

      <div className="mt-8">
        <AnswerFatwaForm
          question={question}
          featuredCount={featuredCount}
          action={answerAction}
          rejectAction={rejectAction}
        />
      </div>

      {question.approvalStatus === "APPROVED" && question.answer && (
        <p className="mt-6 text-sm text-muted">
          Public link:{" "}
          <Link href={`/fatwa/${question.id}`} className="text-primary hover:underline" target="_blank">
            /fatwa/{question.id}
          </Link>
        </p>
      )}

      <DeleteActionButton action={deleteAction} itemName="question" />
    </div>
  );
}
