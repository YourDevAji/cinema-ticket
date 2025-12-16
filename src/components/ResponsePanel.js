// Debug-only component: UI removed for production web app.
// We keep the signature so hooks/components that pass `last` do not break,
// but we render nothing to avoid showing raw API payloads in the UI.
export default function ResponsePanel() {
  return null;
}
