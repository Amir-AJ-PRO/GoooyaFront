import { serializeJsonLd } from '@/lib/security';

type JsonLdProps = {
  data: unknown;
};

/**
 * دادهٔ ساخت‌یافتهٔ اسکیما. خروجی قبل از تزریق در تگ script اسکیپ می‌شود
 * تا ورودی کاربر (مثل پارامتر جستجو) نتواند تگ را ببندد و اسکریپت اجرا کند.
 */
export default function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
