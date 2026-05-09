import { Routes, Route, Navigate } from "react-router-dom";
import Landing      from "./pages/Landing";
import Login        from "./pages/Login";
import Register     from "./pages/Register";
import Dashboard    from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Forecast     from "./pages/Forecast";
import Advisor      from "./pages/Advisor";
import ModelInfo    from "./pages/ModelInfo";
import Settings     from "./pages/Settings";
import Layout       from "./components/Layout";

const isAuth = () => !!localStorage.getItem("token");

function PrivateRoute({ children }: { children: JSX.Element }) {
  return isAuth() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/"         element={<Landing />} />
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/app" element={
        <PrivateRoute><Layout /></PrivateRoute>
      }>
        <Route index                element={<Dashboard />} />
        <Route path="transactions"  element={<Transactions />} />
        <Route path="forecast"      element={<Forecast />} />
        <Route path="advisor"       element={<Advisor />} />
        <Route path="model"         element={<ModelInfo />} />
        <Route path="settings"      element={<Settings />} />
      </Route>
    </Routes>
  );
}
