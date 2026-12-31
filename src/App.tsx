import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/common/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import MyDeliveries from "./pages/MyDeliveries";
import DeliveryDetails from "./pages/DeliveryDetails";
import Earnings from "./pages/Earnings";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/deliveries" element={<MyDeliveries />} />
            <Route
              path="/deliveries/:orderId"
              element={<DeliveryDetails />}
            />
            <Route path="/earnings" element={<Earnings />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;