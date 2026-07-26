import { Route, Routes } from "react-router-dom";
import Home from "../pages/Home";
import AboutPage from "../pages/About";
import DashboardPage from "../pages/Dashboard";
import LeaderboardPage from "../pages/Leaderboard";
import LoginPage from "../pages/Login";
import MissionPage from "../pages/Mission";
import ProfilePage from "../pages/Profile";
import SignupPage from "../pages/Signup";
import NotFoundPage from "../pages/404";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/missions" element={<MissionPage />} />
      <Route path="/leaderboard" element={<LeaderboardPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
