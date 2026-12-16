/**
 * Re-mounts on every dashboard navigation, so each page fades in.
 * (A layout would keep its state; a template runs again per route.)
 */
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-fade-up [animation-delay:40ms]">{children}</div>;
}
