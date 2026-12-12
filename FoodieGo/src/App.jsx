import { BrowserRouter, Routes, Route } from "react-router-dom";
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
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/pages" element={<Categories />} />
				<Route path="/breakfast" element={<Breakfast />} />
       		    <Route path="/lunch" element={<Lunch />} />
                <Route path="/snacks" element={<Snacks />} />
                <Route path="/desserts" element={<Desserts />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;