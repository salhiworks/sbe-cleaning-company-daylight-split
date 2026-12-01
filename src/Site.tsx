// The whole website for one address: the same component tree is rendered at
// build time (src/site/templates.tsx) and in the browser (src/main.tsx).
import type { CSSProperties } from 'react';
import { SiteProvider, type SiteEnv } from './site/context';
import { text, type Route, type SiteData } from './site/model';
import { accentHover, accentTint, ACCENTS, DEFAULT_ACCENT } from './site/palette';
import { Layout } from './components/Layout';
import { AboutPage, AreasPage, ContactPage, HomePage, NotFoundPage, PrivacyPage, ProjectPage, ProjectsPage, ServicePage, ServicesPage } from './pages/Pages';
import { QuotePage } from './pages/QuotePage';

function Page({ route }: { route: Route }) {
  switch (route.kind) {
    case 'home':
      return <HomePage />;
    case 'services':
      return <ServicesPage />;
    case 'service':
      return <ServicePage slug={route.slug} />;
    case 'projects':
      return <ProjectsPage />;
    case 'project':
      return <ProjectPage slug={route.slug} />;
    case 'about':
      return <AboutPage />;
    case 'areas':
      return <AreasPage />;
    case 'contact':
      return <ContactPage />;
    case 'quote':
      return <QuotePage />;
    case 'privacy':
      return <PrivacyPage />;
    default:
      return <NotFoundPage />;
  }
}

export function Site({ data, route, env }: { data: SiteData; route: Route; env: SiteEnv }) {
  // Only an approved accent ever reaches the page (the schema refuses others; this guards old values too).
  const chosen = text(data.values, 'brand.accent');
  const accent = ACCENTS.some((a) => a.value === chosen) ? chosen : DEFAULT_ACCENT;
  const style = { '--accent': accent, '--accent-strong': accentHover(accent), '--accent-tint': accentTint(accent, 0.9) } as CSSProperties;
  return (
    <SiteProvider value={{ data, env, route }}>
      <div className="site" style={style}>
        <Layout>
          <Page route={route} />
        </Layout>
      </div>
    </SiteProvider>
  );
}
