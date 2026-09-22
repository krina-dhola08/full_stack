import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Requests from "./pages/Request";
import Admin from "./pages/Admin";

function SessionChecker() {
  const navigate = useNavigate();

  useEffect(() => {
    const checkUserStatus = async () => {
      const savedUser = localStorage.getItem("user");

      if (!savedUser) {
        return;
      }

      try {
        const currentUser = JSON.parse(savedUser);

        if (!currentUser.id) {
          localStorage.removeItem("user");
          window.dispatchEvent(new Event("userChanged"));
          navigate("/login");
          return;
        }

        const response = await fetch(
          `http://localhost:5000/api/users/${currentUser.id}`
        );

        const data = await response.json();

        if (!response.ok) {
          return;
        }

        const latestUser = data.user;

        // If admin banned this user
        if (latestUser.isBanned) {
          localStorage.removeItem("user");

          window.dispatchEvent(
            new Event("userChanged")
          );

          alert(
            "Your account has been banned by the administrator."
          );

          navigate("/login");
          return;
        }

        // Keep localStorage updated
        const updatedUser = {
          ...currentUser,
          ...latestUser,
          id: latestUser._id,
        };

        localStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );

        window.dispatchEvent(
          new Event("userChanged")
        );
      } catch (error) {
        console.error(
          "Session check failed:",
          error
        );
      }
    };

    checkUserStatus();
  }, [navigate]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <SessionChecker />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/requests"
          element={<Requests />}
        />

        <Route
          path="/admin"
          element={<Admin />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;