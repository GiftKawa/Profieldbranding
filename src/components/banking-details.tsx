import { hasBankingDetails } from "@/lib/quotation";
import type { Settings } from "@/lib/types";

export function BankingDetails({ settings, quoteNumber }: { settings: Settings; quoteNumber: string }) {
  return (
    <section className="mt-6 border-t border-line pt-4">
      <h2 className="text-lg font-bold">Banking details</h2>
      {hasBankingDetails(settings) ? (
        <dl className="mt-3 grid gap-1 text-sm">
          {settings.bank_name ? <div><dt className="inline font-bold">Bank: </dt><dd className="inline">{settings.bank_name}</dd></div> : null}
          {settings.account_name ? <div><dt className="inline font-bold">Account name: </dt><dd className="inline">{settings.account_name}</dd></div> : null}
          {settings.account_number ? <div><dt className="inline font-bold">Account number: </dt><dd className="inline">{settings.account_number}</dd></div> : null}
          {settings.branch_code ? <div><dt className="inline font-bold">Branch code: </dt><dd className="inline">{settings.branch_code}</dd></div> : null}
          {settings.account_type ? <div><dt className="inline font-bold">Account type: </dt><dd className="inline">{settings.account_type}</dd></div> : null}
          <div><dt className="inline font-bold">Payment reference: </dt><dd className="inline">{quoteNumber}</dd></div>
          {settings.banking_note ? <p className="mt-2 text-muted">{settings.banking_note}</p> : null}
        </dl>
      ) : (
        <p className="mt-2 text-sm leading-6 text-muted">
          Banking details will be confirmed by Profield Company Branding. Use {quoteNumber} as the payment reference once those details are supplied.
        </p>
      )}
    </section>
  );
}
