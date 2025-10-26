import { Routes, Route } from "react-router-dom";
import MemberPage from "./pages/MemberPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import FunderPage from "./pages/FunderPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/member" element={<MemberPage />} />
      <Route path="/funder" element={<FunderPage />} />
      <Route path="*" element={<div style={{ padding: 20 }}>Page not found</div>} />
    </Routes>
  );
}
