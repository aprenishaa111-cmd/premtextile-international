export { CsrPage } from './CsrClientelePages.jsx';
import { lazy, Suspense } from 'react';
const ClienteleStory = lazy(() => import('./ClienteleStory.jsx'));
export function ClientelePage() {
  return <Suspense fallback={<div className="container" aria-busy="true">Loading Clientele</div>}><ClienteleStory /></Suspense>;
}
export { default as CareersPage } from './CareersStory.jsx';
