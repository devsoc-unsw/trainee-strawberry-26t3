import { BrowserRouter, Navigate, Route, Routes } from "react-router"
import { AppLayout } from "@/components/AppLayout"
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
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<AppLayout />}>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/rooms" element={<RoomListPage />} />
        <Route path="/rooms/new" element={<CreateRoomPage />} />
        <Route path="/rooms/:roomId" element={<RoomPage />} />
        <Route path="/rooms/:roomId/edit" element={<EditRoomPage />} />
        <Route path="/rooms/:roomId/study" element={<StudyPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/rooms" replace />} />
    </Routes>
    <Toaster />
  </BrowserRouter>
)

export default App
