import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import WheelPage from "./pages/WheelPage";
import ConfigPage from "./pages/ConfigPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WheelPage />} />
        <Route path="/config" element={<ConfigPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {/* Link removido para manter a configuração separada e não visível na página da roleta */}
    </BrowserRouter>
  );
}

export default App;
