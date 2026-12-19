import { Link, Outlet } from "react-router"

export const AppLayout = () => (
  <div className="min-h-svh">
    <nav className="flex items-center justify-between gap-4 border-b px-6 py-4 text-sm font-medium">
      <Link to="/rooms" className="font-semibold">
        FocusLobby
      </Link>
      <div className="flex gap-4">
        <Link to="/rooms">Rooms</Link>
        <Link to="/profile">Profile</Link>
      </div>
    </nav>
    <main className="p-6">
      <Outlet />
    </main>
  </div>
)
