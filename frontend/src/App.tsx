import { BrowserRouter, Navigate, Route, Routes } from "react-router"
import { AppLayout } from "@/components/AppLayout"
import { AuthProvider } from "@/components/AuthProvider"
import { RequireAuth } from "@/components/RequireAuth"
import { Toaster } from "@/components/ui/sonner"
import { CreateRoomPage } from "@/pages/CreateRoomPage"
import { EditRoomPage } from "@/pages/EditRoomPage"
import { LoginPage } from "@/pages/LoginPage"
import { ProfilePage } from "@/pages/ProfilePage"
import { RoomListPage } from "@/pages/RoomListPage"
import { RoomPage } from "@/pages/RoomPage"
import { SignupPage } from "@/pages/SignupPage"
import { StudyPage } from "@/pages/StudyPage"

export const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route element={<AppLayout />}>
          <Route path="/rooms" element={<RoomListPage />} />
          <Route element={<RequireAuth />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/rooms/new" element={<CreateRoomPage />} />
            <Route path="/rooms/:roomId" element={<RoomPage />} />
            <Route path="/rooms/:roomId/edit" element={<EditRoomPage />} />
            <Route path="/rooms/:roomId/study" element={<StudyPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/rooms" replace />} />
      </Routes>
    </AuthProvider>
    <Toaster />
  </BrowserRouter>
)

export default App
