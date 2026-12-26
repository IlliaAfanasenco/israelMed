import '@fontsource-variable/heebo';
import '@fontsource-variable/inter';
import '../globals.css';
import type { Metadata } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { brand } from '@/config/brand';
import { environment } from '@/config/environment';
import { getTextDirection, routing } from '@/i18n/routing';

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const translate = await getTranslations({ locale, namespace: 'metadata' });

  return {
    metadataBase: new URL(environment.SITE_URL),
    title: { default: translate('title', { name: brand.clinicSearchName }), template: `%s · ${brand.clinicSearchName}` },
    description: translate('description'),
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    <html lang={locale} dir={getTextDirection(locale)}>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
