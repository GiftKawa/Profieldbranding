import { phoneHref, whatsappHref } from "@/lib/format";

export function PhoneLink({
  phone,
  className = "contact-link",
}: {
  phone: string;
  className?: string;
}) {
  return (
    <a className={className} href={phoneHref(phone)}>
      {phone}
    </a>
  );
}

export function WhatsAppLink({
  whatsapp,
  label,
  text,
  className = "btn btn-whatsapp",
}: {
  whatsapp: string;
  label: string;
  text?: string;
  className?: string;
}) {
  return (
    <a className={className} href={whatsappHref(whatsapp, text)} target="_blank" rel="noreferrer">
      {label}
    </a>
  );
}

export function LinkedDirections({ text, phones }: { text: string; phones: string[] }) {
  const numbers = phones.map((phone) => phone.trim()).filter(Boolean);
  if (numbers.length === 0) return <>{text}</>;
  const pattern = new RegExp(`(${numbers.map((phone) => phone.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, index) => (
        numbers.includes(part) ? <PhoneLink key={`${part}-${index}`} phone={part} /> : <span key={`${part}-${index}`}>{part}</span>
      ))}
    </>
  );
}
