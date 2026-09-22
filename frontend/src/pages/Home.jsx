import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import SearchBar from "../components/SearchBar";
import UserCard from "../components/UserCard";

function Home() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Announcements
  const [announcements, setAnnouncements] = useState([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  const usersPerPage = 3;

  // Fetch users
  const fetchUsers = async (
    skill = "",
    availability = ""
  ) => {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      if (skill) {
        params.append("skill", skill);
      }

      if (availability) {
        params.append("availability", availability);
      }

      const queryString = params.toString();

      const url = queryString
        ? `http://localhost:5000/api/users?${queryString}`
        : "http://localhost:5000/api/users";

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok) {
        const savedUser = localStorage.getItem("user");

        const currentUser = savedUser
          ? JSON.parse(savedUser)
          : null;

        const otherUsers = currentUser
          ? data.users.filter(
              (user) => user._id !== currentUser.id
            )
          : data.users;

        setUsers(otherUsers);

        // Reset pagination after search/filter
        setCurrentPage(1);
      } else {
        setUsers([]);
        setCurrentPage(1);
      }
    } catch (error) {
      console.error(
        "Failed to fetch users:",
        error
      );

      setUsers([]);
      setCurrentPage(1);
    } finally {
      setLoading(false);
    }
  };

  // Fetch announcements
  const fetchAnnouncements = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/announcements"
      );

      const data = await response.json();

      if (response.ok) {
        setAnnouncements(
          data.announcements || []
        );
      }
    } catch (error) {
      console.error(
        "Failed to fetch announcements:",
        error
      );
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchAnnouncements();
  }, []);

  // Calculate pagination
  const totalPages = Math.ceil(
    users.length / usersPerPage
  );

  const startIndex =
    (currentPage - 1) * usersPerPage;

  const endIndex =
    startIndex + usersPerPage;

  const currentUsers = users.slice(
    startIndex,
    endIndex
  );

  return (
    <div className="min-h-screen bg-[#111111] text-white">
      <Navbar />

      {/* Announcements */}
      {announcements.length > 0 && (
        <section className="mx-auto mt-6 max-w-5xl px-5">
          <div className="space-y-3">
            {announcements.map((announcement) => (
              <div
                key={announcement._id}
                className="rounded-xl border border-cyan-900 bg-[#172020] p-5"
              >
                <div className="flex gap-3">
                  <div className="mt-0.5 text-xl">
                    📢
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-white">
                      {announcement.title}
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-gray-400">
                      {announcement.message}
                    </p>

                    <p className="mt-3 text-xs text-gray-600">
                      {new Date(
                        announcement.createdAt
                      ).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <SearchBar onSearch={fetchUsers} />

      <main className="mx-auto max-w-5xl px-5 pb-12 pt-7">
        {loading ? (
          <p className="text-center text-gray-500">
            Loading users...
          </p>
        ) : users.length === 0 ? (
          <p className="text-center text-gray-500">
            No other users found.
          </p>
        ) : (
          <>
            {/* User Cards */}
            <div className="space-y-4">
              {currentUsers.map((user) => (
                <UserCard
                  key={user._id}
                  user={user}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">

                {/* Previous */}
                <button
                  onClick={() =>
                    setCurrentPage(
                      (page) => page - 1
                    )
                  }
                  disabled={currentPage === 1}
                  className="rounded-md border border-[#444444] px-4 py-2 text-sm text-gray-300 transition hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Previous
                </button>

                {/* Page Numbers */}
                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <button
                    key={page}
                    onClick={() =>
                      setCurrentPage(page)
                    }
                    className={`h-9 min-w-9 rounded-md px-3 text-sm transition ${
                      currentPage === page
                        ? "bg-cyan-700 text-white"
                        : "border border-[#444444] text-gray-400 hover:bg-[#252525] hover:text-white"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                {/* Next */}
                <button
                  onClick={() =>
                    setCurrentPage(
                      (page) => page + 1
                    )
                  }
                  disabled={
                    currentPage === totalPages
                  }
                  className="rounded-md border border-[#444444] px-4 py-2 text-sm text-gray-300 transition hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                </button>

              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default Home;