
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Categories from "./pages/Categories.jsx";

import Breakfast from "./components/Categories/Breakfast.jsx";
import Lunch from "./components/Categories/Lunch.jsx";
import Snacks from "./components/Categories/Snacks.jsx";
import Desserts from "./components/Categories/Desserts.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Main Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />

        {/* Categories */}
        <Route path="/pages" element={<Categories />} />
        <Route path="/categories" element={<Categories />} />

        {/* Individual Category Pages */}
        <Route path="/breakfast" element={<Breakfast />} />
        <Route path="/lunch" element={<Lunch />} />
        <Route path="/snacks" element={<Snacks />} />
        <Route path="/desserts" element={<Desserts />} />

        {/* Unknown Routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
