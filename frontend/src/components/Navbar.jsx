import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function Navbar() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  useEffect(() => {
    const updateUser = () => {
      const savedUser = localStorage.getItem("user");
      setUser(savedUser ? JSON.parse(savedUser) : null);
    };

    window.addEventListener("userChanged", updateUser);
    window.addEventListener("storage", updateUser);

    return () => {
      window.removeEventListener("userChanged", updateUser);
      window.removeEventListener("storage", updateUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");

    window.dispatchEvent(new Event("userChanged"));

    navigate("/");
  };

  return (
    <nav className="border-b border-[#333333] bg-[#151515]">
      <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between px-5 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          className="text-lg font-semibold sm:text-xl"
        >
          Skill Swap Platform
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-3">

          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-md border border-[#555555] px-5 py-2 text-sm transition hover:bg-[#252525]"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="hidden rounded-md bg-cyan-700 px-5 py-2 text-sm transition hover:bg-cyan-800 sm:block"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              {/* Requests */}
              <Link
                to="/requests"
                className="text-sm text-gray-300 transition hover:text-white"
              >
                Requests
              </Link>

              {/* Admin - Only for Admin */}
              {user.isAdmin && (
                <Link
                  to="/admin"
                  className="text-sm text-cyan-400 transition hover:text-cyan-300"
                >
                  Admin
                </Link>
              )}

              {/* Profile */}
              <Link
                to="/profile"
                className="text-sm text-gray-300 transition hover:text-white"
              >
                {user.name}
              </Link>
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#292929]">
               {user.profilePhoto ? (
                  <img
                    src={
                      user.profilePhoto.startsWith("http")
                        ? user.profilePhoto
                        : `http://localhost:5000${user.profilePhoto}`
                    }
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  "👤"
                )}
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="rounded-md border border-[#555555] px-4 py-2 text-sm transition hover:bg-[#252525]"
              >
                Logout
              </button>

              {/* Avatar */}
              
            </>
          )}

        </div>
      </div>
    </nav>
  );
}

export default Navbar;