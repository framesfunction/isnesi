"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { actionError, actionNotConfigured, actionOk } from "@/lib/admin/action-result";
import { isOnlineGivingEnabled, isSupabaseConfigured } from "@/lib/env";
import { clientKey, rateLimit } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { fieldErrors } from "@/lib/validation/form";
import { createDonationSchema } from "@/lib/validation/donation";

/** Public giving is low-volume; five attempts per connection per hour is ample. */
const RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 };

/**
 * Public donation creation.
 *
 * Fail-closed: only reachable when `ONLINE_GIVING_ENABLED` is true, which an
 * operator sets after the public intent → webhook → receipt flow has been
 * deployed and tested. Creates a `created` donation record and stores the payer
 * number needed to start the provider intent. It never confirms payment — that
 * happens only after a signature-verified provider webhook. Never stores card
 * data or MoMo PINs.
 */
export async function createDonationAction(
  _state: unknown,
  formData: FormData,
): Promise<{ status: string; message?: string; fieldErrors?: Record<string, string>; data?: { donationId: string; publicReference: string } }> {
  if (!isSupabaseConfigured()) return actionNotConfigured();

  // Defence in depth: the form is hidden when this is false, but a crafted
  // request must not create orphaned `created` donations that can never settle.
  if (!isOnlineGivingEnabled()) {
    return actionError(
      "Online giving is not open yet. Please use the contribution channels on the donate page or contact us.",
    );
  }

  // The insert uses the service role, so limit how many records one connection
  // can create before the provider intent is even attempted.
  const requestHeaders = await headers();
  const limit = rateLimit(clientKey(requestHeaders, "donation"), RATE_LIMIT);
  if (!limit.ok) {
    return actionError(
      "Too many donation attempts from this connection. Please try again later.",
    );
  }

  const parsed = createDonationSchema.safeParse({
    amountMinor: formData.get("amountMinor"),
    currency: formData.get("currency"),
    payerPhone: formData.get("payerPhone"),
    donorName: formData.get("donorName"),
    donorEmail: formData.get("donorEmail"),
    campaignId: formData.get("campaignId") || undefined,
    isAnonymous: formData.get("isAnonymous") === "on",
  });
  if (!parsed.success) {
    return actionError("Please correct the highlighted fields.", fieldErrors(parsed.error));
  }
  const input = parsed.data;

  // The public role may insert a donation but must not read donations back
  // (that would expose other donors). The insert therefore uses the service
  // role so the generated id and public reference can be returned. The action
  // is gated above and every field is validated before it reaches this point.
  const supabase = createAdminClient();
  const { data: donation, error } = await supabase
    .from("donations")
    .insert({
      donor_name: input.donorName ?? null,
      donor_email: input.donorEmail ?? null,
      // The payer number is required to create the provider intent, so it must
      // be stored with the donation rather than discarded after validation.
      payer_phone: input.payerPhone,
      amount_minor: input.amountMinor,
      currency: input.currency,
      donation_type: "one_time",
      campaign_id: input.campaignId ?? null,
      payment_status: "created",
      is_anonymous: input.isAnonymous,
    })
    .select("id, public_reference")
    .maybeSingle();
  if (error || !donation) {
    return { status: "error", message: "Could not create the donation record. Please try again." };
  }

  revalidatePath("/donate");
  return actionOk("Donation record created. You will be redirected to complete payment.", {
    donationId: donation.id,
    publicReference: donation.public_reference,
  });
}
