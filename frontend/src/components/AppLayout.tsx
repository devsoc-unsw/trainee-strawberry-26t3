import { Link, Outlet } from "react-router"

export const AppLayout = () => (
  <div className="min-h-svh">
    <nav className="flex gap-4 border-b px-6 py-4 text-sm font-medium">
      <Link to="/rooms">Rooms</Link>
      <Link to="/profile">Profile</Link>
    </nav>
    <main className="p-6">
      <Outlet />
    </main>
  </div>
)
