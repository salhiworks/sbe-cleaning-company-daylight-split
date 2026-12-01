// Reading the business's public data in the browser, so the website shows
// what the owner published since the last build (runtime publishing; the
// pages search engines read change at the next build — README "Publishing").
import { isPreviewRequest, loadSiteContent, type ServiceEngine, type SiteContentSchema } from '@profitstudio/service-business-engine';
import type { Route, SiteData, SiteMode } from './model';

/** Fresh data, or null when the backend could not be read (the built pages stay as they are). */
export async function loadSiteData(engine: ServiceEngine, schema: SiteContentSchema | null, route: Route, mode: SiteMode, fallback: SiteData | null): Promise<SiteData | null> {
  try {
    const [business, services, areas, projects, content, project] = await Promise.all([
      engine.getBusiness(),
      engine.listServices(),
      engine.listServiceAreas(),
      engine.listProjects({ limit: 100 }),
      schema ? loadSiteContent(engine, schema, { preview: isPreviewRequest() }) : Promise.resolve(null),
      route.kind === 'project' ? engine.getProject(route.slug) : Promise.resolve(null),
    ]);
    if (!business.ok || !services.ok || !areas.ok || !projects.ok) return null;
    // Published (or, for a signed-in owner's preview, draft) words; never the
    // schema's bare defaults over words that were published before.
    const fresh = content && (content.source === 'published' || content.source === 'draft') ? content.content.values : null;
    return {
      mode,
      business: business.data,
      services: services.data,
      areas: areas.data,
      projects: projects.data,
      project: project && project.ok ? project.data : null,
      values: fresh ?? fallback?.values ?? (content ? content.content.values : {}),
      preview: content?.source === 'draft' ? 'draft' : (content?.previewUnavailable ?? null),
    };
  } catch {
    return null;
  }
}
