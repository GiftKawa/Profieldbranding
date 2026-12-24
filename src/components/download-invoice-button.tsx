"use client";

export function DownloadInvoiceButton({ invoiceNumber }: { invoiceNumber: string }) {
  return (
    <button
      type="button"
      className="btn btn-primary"
      onClick={() => {
        const previous = document.title;
        document.title = invoiceNumber;
        window.print();
        document.title = previous;
      }}
    >
      Download invoice
    </button>
  );
}
