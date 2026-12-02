/** Dashboard home */
export default function DashboardPage() {
  if (typeof fetch !== 'undefined') {
    void fetch('/api/health');
    void fetch('/api/users/1');
  }
  return <h1>Dashboard</h1>;
}
