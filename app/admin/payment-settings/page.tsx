import { PaymentSettingsForm } from "@/components/admin/PaymentSettingsForm";
import { requireAdmin } from "@/services/auth-actions";
import { getPaymentSettings } from "@/services/payment-settings";
import { updatePaymentSettings } from "./actions";
import { ActionToast } from "@/components/shared/ToastProvider";


export default async function AdminPaymentSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const settings = await getPaymentSettings();

  return (
    <div>
      <h1 className="font-serif text-2xl font-semibold text-foreground">Payment details</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        UPI and bank information shown to students when paying course fees. Configure these before
        students enroll or pay monthly fees.
      </p>

      <ActionToast trigger={params.saved === "1"} paramName="saved" message="Payment details saved." variant="success" />
      {params.error ? (
        <p className="mt-4 rounded-md bg-destructive-bg px-4 py-3 text-sm text-destructive-text">{params.error}</p>
      ) : null}

      <div className="mt-8">
        <PaymentSettingsForm settings={settings} action={updatePaymentSettings} />
      </div>
    </div>
  );
}
