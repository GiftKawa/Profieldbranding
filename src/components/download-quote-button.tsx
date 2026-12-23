"use client";

export function DownloadQuoteButton({ quoteNumber }: { quoteNumber: string }) {
  return (
    <button
      type="button"
      className="btn btn-primary"
      onClick={() => {
        const previous = document.title;
        document.title = quoteNumber;
        window.print();
        document.title = previous;
      }}
    >
      Download quotation
    </button>
  );
}
