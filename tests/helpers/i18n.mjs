import * as icons from 'lucide-react'
import * as React from 'react'
import * as jsx from 'react/jsx-runtime'
import { loadTs } from './load-ts.mjs'

// Instância nova por montagem: a preferência de uma fixture não vaza para outra.
export function createI18nDependencies() {
  const base = { react: React, 'react/jsx-runtime': jsx, 'lucide-react': icons }
  const i18n = loadTs(new URL('../../lib/i18n.ts', import.meta.url))
  const store = loadTs(new URL('../../lib/locale-store.ts', import.meta.url), { './i18n': i18n })
  const hooks = loadTs(new URL('../../app/hooks/useLocale.ts', import.meta.url), {
    ...base, '@/lib/i18n': i18n, '@/lib/locale-store': store,
  })
  const privateI18n = loadTs(new URL('../../lib/private-i18n.ts', import.meta.url))
  const privateHooks = loadTs(new URL('../../app/hooks/usePrivateLocale.ts', import.meta.url), {
    '@/app/hooks/useLocale': hooks, '@/lib/private-i18n': privateI18n,
  })
  const textSizeStore = loadTs(new URL('../../lib/text-size-store.ts', import.meta.url))
  const textSizeControl = loadTs(new URL('../../app/components/TextSizeControl.tsx', import.meta.url), {
    ...base, '@/app/hooks/useLocale': hooks, '@/lib/text-size-store': textSizeStore,
  })
  const themeControl = loadTs(new URL('../../app/components/ThemeControl.tsx', import.meta.url), {
    ...base, '@/app/hooks/useLocale': hooks,
    '@/lib/theme-store': loadTs(new URL('../../lib/theme-store.ts', import.meta.url)),
  })
  const switcher = loadTs(new URL('../../app/components/LanguageSwitcher.tsx', import.meta.url), {
    ...base, '@/lib/i18n': i18n, '@/app/hooks/useLocale': hooks, './TextSizeControl': textSizeControl, './ThemeControl': themeControl,
  })
  return { '@/lib/private-i18n': privateI18n, '@/app/hooks/usePrivateLocale': privateHooks, '@/lib/i18n': i18n, '@/lib/locale-store': store, '@/app/hooks/useLocale': hooks, '@/app/components/LanguageSwitcher': switcher }
}
