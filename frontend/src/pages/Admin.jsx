import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Admin() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  // Announcement states
  const [announcementTitle, setAnnouncementTitle] =
    useState("");

  const [announcementMessage, setAnnouncementMessage] =
    useState("");

  const [announcementLoading, setAnnouncementLoading] =
    useState(false);

  const [activeTab, setActiveTab] = useState("users");
  const [loading, setLoading] = useState(true);

  // --------------------------------
  // Check Admin
  // --------------------------------
  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    try {
      const currentUser = JSON.parse(savedUser);

      if (!currentUser.id) {
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      loadAdminData(currentUser.id);
    } catch (error) {
      console.error(error);
      localStorage.removeItem("user");
      navigate("/login");
    }
  }, [navigate]);

  // --------------------------------
  // Load Admin Data
  // --------------------------------
  const loadAdminData = async (userId) => {
    try {
      setLoading(true);

      const userResponse = await fetch(
        `http://localhost:5000/api/users/${userId}`
      );

      const userData = await userResponse.json();

      if (!userResponse.ok) {
        alert(userData.message || "Unable to load user.");
        navigate("/");
        return;
      }

      const currentUser = userData.user;

      // Check admin
      if (!currentUser.isAdmin) {
        alert("Access denied. Admin only.");
        navigate("/");
        return;
      }

      setUser(currentUser);

      await Promise.all([
        fetchStats(),
        fetchUsers(),
        fetchRequests(),
        fetchFeedback(),
        fetchAnnouncements(),
      ]);
    } catch (error) {
      console.error(error);
      alert("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // Fetch Statistics
  // --------------------------------
  const fetchStats = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/stats"
      );

      const data = await response.json();

      if (response.ok) {
        setStats(data);
      }
    } catch (error) {
      console.error("Stats error:", error);
    }
  };

  // --------------------------------
  // Fetch Users
  // --------------------------------
  const fetchUsers = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/users"
      );

      const data = await response.json();

      if (response.ok) {
        setUsers(data.users || []);
      }
    } catch (error) {
      console.error("Users error:", error);
    }
  };

  // --------------------------------
  // Fetch Announcements
  // --------------------------------
  const fetchAnnouncements = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/announcements"
      );

      const data = await response.json();

      if (response.ok) {
        setAnnouncements(data.announcements || []);
      }
    } catch (error) {
      console.error("Announcements error:", error);
    }
  };

  // --------------------------------
  // Fetch Requests
  // --------------------------------
  const fetchRequests = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/requests"
      );

      const data = await response.json();

      if (response.ok) {
        setRequests(data.requests || []);
      }
    } catch (error) {
      console.error("Requests error:", error);
    }
  };

  // --------------------------------
  // Fetch Feedback
  // --------------------------------
  const fetchFeedback = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/feedback"
      );

      const data = await response.json();

      if (response.ok) {
        setFeedback(data.feedback || []);
      }
    } catch (error) {
      console.error("Feedback error:", error);
    }
  };

  // --------------------------------
  // Ban User
  // --------------------------------
  const handleBan = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to ban this user?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${id}/ban`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to ban user.");
        return;
      }

      alert("User banned successfully.");

      await fetchUsers();
      await fetchStats();
    } catch (error) {
      console.error(error);
      alert("Unable to connect to server.");
    }
  };

  // --------------------------------
  // Unban User
  // --------------------------------
  const handleUnban = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${id}/unban`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to unban user.");
        return;
      }

      alert("User unbanned successfully.");

      await fetchUsers();
      await fetchStats();
    } catch (error) {
      console.error(error);
      alert("Unable to connect to server.");
    }
  };

  // --------------------------------
  // Remove Inappropriate Skill
  // --------------------------------
  const handleRemoveSkill = async (
    userId,
    skill,
    type
  ) => {
    const confirmed = window.confirm(
      `Remove "${skill}" from this user's profile?`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${userId}/remove-skill`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            skill,
            type,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.message || "Unable to remove skill."
        );
        return;
      }

      alert("Skill removed successfully.");

      await fetchUsers();
    } catch (error) {
      console.error(error);
      alert("Unable to connect to server.");
    }
  };

  // --------------------------------
  // Publish Announcement
  // --------------------------------
  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();

    if (
      !announcementTitle.trim() ||
      !announcementMessage.trim()
    ) {
      alert("Please enter title and message.");
      return;
    }

    try {
      setAnnouncementLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/announcements",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: announcementTitle,
            message: announcementMessage,
            createdBy: user._id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.message ||
            "Unable to publish announcement."
        );
        return;
      }

      alert("Announcement published successfully.");

      setAnnouncementTitle("");
      setAnnouncementMessage("");

      await fetchAnnouncements();
    } catch (error) {
      console.error(error);
      alert("Unable to connect to server.");
    } finally {
      setAnnouncementLoading(false);
    }
  };

  // --------------------------------
  // Delete Announcement
  // --------------------------------
  const handleDeleteAnnouncement = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this announcement?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/announcements/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.message ||
            "Unable to delete announcement."
        );
        return;
      }

      alert("Announcement deleted successfully.");

      await fetchAnnouncements();
    } catch (error) {
      console.error(error);
      alert("Unable to connect to server.");
    }
  };

  // --------------------------------
  // Loading
  // --------------------------------
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111111] text-gray-400">
        Loading admin dashboard...
      </div>
    );
  }

  // --------------------------------
  // Admin Dashboard
  // --------------------------------
  return (
    <div className="min-h-screen bg-[#111111] text-white">

      {/* Header */}
      <header className="border-b border-[#333333] bg-[#151515]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">

          <div>
            <h1 className="text-xl font-semibold">
              Admin Dashboard
            </h1>

            <p className="mt-1 text-xs text-gray-500">
              Skill Swap Platform
            </p>
          </div>

          <div className="flex items-center gap-4">

            <span className="hidden text-sm text-gray-400 sm:block">
              {user?.name}
            </span>

            <Link
              to="/"
              className="rounded-md border border-[#444444] px-4 py-2 text-sm transition hover:bg-[#252525]"
            >
              Home
            </Link>

          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-7xl px-5 py-8">

        {/* ============================= */}
        {/* MAIN STATISTICS */}
        {/* ============================= */}

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

          {/* Users */}
          <div className="rounded-xl border border-[#333333] bg-[#171717] p-5">
            <p className="text-sm text-gray-500">
              Total Users
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {stats?.totalUsers || 0}
            </p>
          </div>

          {/* Requests */}
          <div className="rounded-xl border border-[#333333] bg-[#171717] p-5">
            <p className="text-sm text-gray-500">
              Total Requests
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {stats?.totalRequests || 0}
            </p>
          </div>

          {/* Pending */}
          <div className="rounded-xl border border-[#333333] bg-[#171717] p-5">
            <p className="text-sm text-gray-500">
              Pending Requests
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {stats?.pendingRequests || 0}
            </p>
          </div>

          {/* Feedback */}
          <div className="rounded-xl border border-[#333333] bg-[#171717] p-5">
            <p className="text-sm text-gray-500">
              Feedback
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {stats?.totalFeedback || 0}
            </p>
          </div>

        </div>

        {/* ============================= */}
        {/* REQUEST STATISTICS */}
        {/* ============================= */}

        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">

          {/* Accepted */}
          <div className="rounded-lg border border-[#333333] bg-[#171717] p-4">
            <p className="text-xs text-gray-500">
              Accepted
            </p>

            <p className="mt-1 text-xl">
              {stats?.acceptedRequests || 0}
            </p>
          </div>

          {/* Rejected */}
          <div className="rounded-lg border border-[#333333] bg-[#171717] p-4">
            <p className="text-xs text-gray-500">
              Rejected
            </p>

            <p className="mt-1 text-xl">
              {stats?.rejectedRequests || 0}
            </p>
          </div>

          {/* Cancelled */}
          <div className="rounded-lg border border-[#333333] bg-[#171717] p-4">
            <p className="text-xs text-gray-500">
              Cancelled
            </p>

            <p className="mt-1 text-xl">
              {stats?.cancelledRequests || 0}
            </p>
          </div>

          {/* Banned */}
          <div className="rounded-lg border border-[#333333] bg-[#171717] p-4">
            <p className="text-xs text-gray-500">
              Banned Users
            </p>

            <p className="mt-1 text-xl">
              {stats?.bannedUsers || 0}
            </p>
          </div>

        </div>

        {/* ============================= */}
        {/* TABS */}
        {/* ============================= */}

        <div className="mt-8 flex gap-2 overflow-x-auto border-b border-[#333333]">

          {/* Users */}
          <button
            onClick={() => setActiveTab("users")}
            className={`whitespace-nowrap px-5 py-3 text-sm ${
              activeTab === "users"
                ? "border-b-2 border-cyan-600 text-white"
                : "text-gray-500 hover:text-white"
            }`}
          >
            Users
          </button>

          {/* Requests */}
          <button
            onClick={() => setActiveTab("requests")}
            className={`whitespace-nowrap px-5 py-3 text-sm ${
              activeTab === "requests"
                ? "border-b-2 border-cyan-600 text-white"
                : "text-gray-500 hover:text-white"
            }`}
          >
            Requests
          </button>

          {/* Feedback */}
          <button
            onClick={() => setActiveTab("feedback")}
            className={`whitespace-nowrap px-5 py-3 text-sm ${
              activeTab === "feedback"
                ? "border-b-2 border-cyan-600 text-white"
                : "text-gray-500 hover:text-white"
            }`}
          >
            Feedback
          </button>

          {/* Moderation */}
          <button
            onClick={() => setActiveTab("moderation")}
            className={`whitespace-nowrap px-5 py-3 text-sm ${
              activeTab === "moderation"
                ? "border-b-2 border-cyan-600 text-white"
                : "text-gray-500 hover:text-white"
            }`}
          >
            Moderation
          </button>

          {/* Announcements */}
          <button
            onClick={() => setActiveTab("announcements")}
            className={`whitespace-nowrap px-5 py-3 text-sm ${
              activeTab === "announcements"
                ? "border-b-2 border-cyan-600 text-white"
                : "text-gray-500 hover:text-white"
            }`}
          >
            Announcements
          </button>

          {/* Reports */}
          <button
            onClick={() => setActiveTab("reports")}
            className={`whitespace-nowrap px-5 py-3 text-sm ${
              activeTab === "reports"
                ? "border-b-2 border-cyan-600 text-white"
                : "text-gray-500 hover:text-white"
            }`}
          >
            Reports
          </button>

        </div>

        {/* ============================= */}
        {/* USERS TAB */}
        {/* ============================= */}

        {activeTab === "users" && (
          <div className="mt-5 overflow-x-auto rounded-xl border border-[#333333] bg-[#171717]">

            <table className="w-full min-w-[750px] text-left">

              <thead className="border-b border-[#333333] bg-[#1c1c1c]">

                <tr>

                  <th className="px-5 py-4 text-xs font-medium text-gray-500">
                    User
                  </th>

                  <th className="px-5 py-4 text-xs font-medium text-gray-500">
                    Skills Offered
                  </th>

                  <th className="px-5 py-4 text-xs font-medium text-gray-500">
                    Status
                  </th>

                  <th className="px-5 py-4 text-xs font-medium text-gray-500">
                    Action
                  </th>

                </tr>

              </thead>

              <tbody>

                {users.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="px-5 py-8 text-center text-gray-500"
                    >
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((item) => (
                    <tr
                      key={item._id}
                      className="border-b border-[#292929]"
                    >

                      {/* User */}
                      <td className="px-5 py-4">

                        <p className="text-sm font-medium">
                          {item.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-600">
                          {item.email}
                        </p>

                      </td>

                      {/* Skills */}
                      <td className="px-5 py-4">

                        <div className="flex max-w-xs flex-wrap gap-2">

                          {item.skillsOffered?.length > 0 ? (
                            item.skillsOffered.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-md bg-[#163d32] px-2 py-1 text-xs text-[#62d6ae]"
                              >
                                {skill}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-600">
                              No skills
                            </span>
                          )}

                        </div>

                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">

                        {item.isBanned ? (
                          <span className="text-sm text-red-400">
                            Banned
                          </span>
                        ) : (
                          <span className="text-sm text-green-400">
                            Active
                          </span>
                        )}

                      </td>

                      {/* Action */}
                      <td className="px-5 py-4">

                        {item.isAdmin ? (
                          <span className="text-xs text-cyan-400">
                            Admin
                          </span>
                        ) : item.isBanned ? (
                          <button
                            onClick={() =>
                              handleUnban(item._id)
                            }
                            className="rounded-md border border-green-700 px-3 py-1.5 text-xs text-green-400 transition hover:bg-green-950"
                          >
                            Unban
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              handleBan(item._id)
                            }
                            className="rounded-md border border-red-700 px-3 py-1.5 text-xs text-red-400 transition hover:bg-red-950"
                          >
                            Ban
                          </button>
                        )}

                      </td>

                    </tr>
                  ))
                )}

              </tbody>

            </table>

          </div>
        )}

        {/* ============================= */}
        {/* REQUESTS TAB */}
        {/* ============================= */}

        {activeTab === "requests" && (
          <div className="mt-5 space-y-3">

            {requests.length === 0 ? (
              <div className="rounded-xl border border-[#333333] bg-[#171717] p-8 text-center text-gray-500">
                No swap requests yet.
              </div>
            ) : (
              requests.map((request) => (
                <div
                  key={request._id}
                  className="rounded-xl border border-[#333333] bg-[#171717] p-5"
                >

                  <div className="flex flex-col justify-between gap-3 sm:flex-row">

                    <div>

                      <p className="text-sm">

                        <span className="font-medium">
                          {request.sender?.name || "Unknown"}
                        </span>

                        <span className="mx-2 text-gray-600">
                          →
                        </span>

                        <span className="font-medium">
                          {request.receiver?.name || "Unknown"}
                        </span>

                      </p>

                      <p className="mt-2 text-sm text-gray-400">
                        Skill: {request.skill}
                      </p>

                      {request.message && (
                        <p className="mt-2 text-xs text-gray-600">
                          {request.message}
                        </p>
                      )}

                    </div>

                    <span className="h-fit rounded-md bg-[#252525] px-3 py-1 text-xs capitalize text-gray-400">
                      {request.status}
                    </span>

                  </div>

                </div>
              ))
            )}

          </div>
        )}

        {/* ============================= */}
        {/* FEEDBACK TAB */}
        {/* ============================= */}

        {activeTab === "feedback" && (
          <div className="mt-5 space-y-3">

            {feedback.length === 0 ? (
              <div className="rounded-xl border border-[#333333] bg-[#171717] p-8 text-center text-gray-500">
                No feedback yet.
              </div>
            ) : (
              feedback.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl border border-[#333333] bg-[#171717] p-5"
                >

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <div>

                      <p className="text-sm">

                        {item.fromUser?.name || "Unknown"}

                        <span className="mx-2 text-gray-600">
                          →
                        </span>

                        {item.toUser?.name || "Unknown"}

                      </p>

                      {item.comment && (
                        <p className="mt-2 text-sm text-gray-400">
                          {item.comment}
                        </p>
                      )}

                    </div>

                    <div className="text-sm text-yellow-400">
                      ⭐ {item.rating}/5
                    </div>

                  </div>

                </div>
              ))
            )}

          </div>
        )}

        {/* ============================= */}
        {/* MODERATION TAB */}
        {/* ============================= */}

        {activeTab === "moderation" && (
          <div className="mt-5 space-y-4">

            {/* Moderation Header */}
            <div className="rounded-xl border border-[#333333] bg-[#171717] p-5">

              <h2 className="text-lg font-semibold">
                Skill Moderation
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Review skills listed by users and remove
                inappropriate or spam content.
              </p>

            </div>

            {/* Users */}
            {users.length === 0 ? (
              <div className="rounded-xl border border-[#333333] bg-[#171717] p-8 text-center text-gray-500">
                No users found.
              </div>
            ) : (
              users.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl border border-[#333333] bg-[#171717] p-5"
                >

                  {/* User Information */}
                  <div className="mb-5">

                    <h3 className="font-medium">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-xs text-gray-600">
                      {item.email}
                    </p>

                  </div>

                  {/* Skills Offered */}
                  <div>

                    <p className="mb-2 text-xs text-gray-500">
                      Skills Offered
                    </p>

                    <div className="flex flex-wrap gap-2">

                      {item.skillsOffered?.length > 0 ? (
                        item.skillsOffered.map((skill) => (
                          <div
                            key={skill}
                            className="flex items-center gap-2 rounded-md bg-[#163d32] px-2.5 py-1"
                          >

                            <span className="text-xs text-[#62d6ae]">
                              {skill}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveSkill(
                                  item._id,
                                  skill,
                                  "offered"
                                )
                              }
                              className="text-sm text-red-400 transition hover:text-red-300"
                              title="Remove skill"
                            >
                              ×
                            </button>

                          </div>
                        ))
                      ) : (
                        <span className="text-xs text-gray-600">
                          No skills
                        </span>
                      )}

                    </div>

                  </div>

                  {/* Skills Wanted */}
                  <div className="mt-5">

                    <p className="mb-2 text-xs text-gray-500">
                      Skills Wanted
                    </p>

                    <div className="flex flex-wrap gap-2">

                      {item.skillsWanted?.length > 0 ? (
                        item.skillsWanted.map((skill) => (
                          <div
                            key={skill}
                            className="flex items-center gap-2 rounded-md bg-[#3d3030] px-2.5 py-1"
                          >

                            <span className="text-xs text-[#e6a3a3]">
                              {skill}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveSkill(
                                  item._id,
                                  skill,
                                  "wanted"
                                )
                              }
                              className="text-sm text-red-400 transition hover:text-red-300"
                              title="Remove skill"
                            >
                              ×
                            </button>

                          </div>
                        ))
                      ) : (
                        <span className="text-xs text-gray-600">
                          No skills
                        </span>
                      )}

                    </div>

                  </div>

                </div>
              ))
            )}

          </div>
        )}

        {/* ============================= */}
        {/* ANNOUNCEMENTS TAB */}
        {/* ============================= */}

        {activeTab === "announcements" && (
          <div className="mt-5 space-y-5">

            {/* Create Announcement */}
            <div className="rounded-xl border border-[#333333] bg-[#171717] p-5">

              <h2 className="text-lg font-semibold">
                Create Announcement
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Send a platform-wide message to users.
              </p>

              <form
                onSubmit={handlePublishAnnouncement}
                className="mt-5 space-y-4"
              >

                <div>

                  <label className="mb-2 block text-sm text-gray-400">
                    Title
                  </label>

                  <input
                    type="text"
                    value={announcementTitle}
                    onChange={(e) =>
                      setAnnouncementTitle(e.target.value)
                    }
                    placeholder="Example: System Maintenance"
                    className="w-full rounded-md border border-[#444444] bg-[#111111] px-3 py-2.5 text-sm text-white outline-none placeholder:text-gray-600 focus:border-cyan-600"
                  />

                </div>

                <div>

                  <label className="mb-2 block text-sm text-gray-400">
                    Message
                  </label>

                  <textarea
                    value={announcementMessage}
                    onChange={(e) =>
                      setAnnouncementMessage(e.target.value)
                    }
                    placeholder="Write your announcement..."
                    rows="4"
                    className="w-full resize-none rounded-md border border-[#444444] bg-[#111111] px-3 py-2.5 text-sm text-white outline-none placeholder:text-gray-600 focus:border-cyan-600"
                  />

                </div>

                <button
                  type="submit"
                  disabled={announcementLoading}
                  className="rounded-md bg-cyan-700 px-5 py-2.5 text-sm font-medium transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {announcementLoading
                    ? "Publishing..."
                    : "Publish Announcement"}
                </button>

              </form>

            </div>

            {/* Existing Announcements */}
            <div>

              <h2 className="mb-3 text-lg font-semibold">
                Published Announcements
              </h2>

              {announcements.length === 0 ? (
                <div className="rounded-xl border border-[#333333] bg-[#171717] p-8 text-center text-gray-500">
                  No announcements yet.
                </div>
              ) : (
                <div className="space-y-3">

                  {announcements.map((announcement) => (
                    <div
                      key={announcement._id}
                      className="rounded-xl border border-[#333333] bg-[#171717] p-5"
                    >

                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                        <div>

                          <h3 className="font-medium text-white">
                            {announcement.title}
                          </h3>

                          <p className="mt-2 text-sm leading-6 text-gray-400">
                            {announcement.message}
                          </p>

                          <p className="mt-3 text-xs text-gray-600">
                            Published by{" "}
                            {announcement.createdBy?.name ||
                              "Admin"}
                            {" • "}
                            {new Date(
                              announcement.createdAt
                            ).toLocaleString()}
                          </p>

                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteAnnouncement(
                              announcement._id
                            )
                          }
                          className="w-fit rounded-md border border-red-700 px-3 py-1.5 text-xs text-red-400 transition hover:bg-red-950"
                        >
                          Delete
                        </button>

                      </div>

                    </div>
                  ))}

                </div>
              )}

            </div>

          </div>
        )}

        {/* ============================= */}
        {/* REPORTS TAB */}
        {/* ============================= */}

        {activeTab === "reports" && (
          <div className="mt-5 space-y-4">

            {/* Reports Header */}
            <div className="rounded-xl border border-[#333333] bg-[#171717] p-5">

              <h2 className="text-lg font-semibold">
                Download Reports
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Download platform data as CSV files.
              </p>

            </div>

            {/* User Activity Report */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#333333] bg-[#171717] p-5 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <h3 className="font-medium">
                  User Activity Report
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Download user profiles, skills,
                  availability and account status.
                </p>

              </div>

              <a
                href="http://localhost:5000/api/admin/reports/users"
                download
                className="w-fit rounded-md bg-cyan-700 px-4 py-2 text-sm font-medium transition hover:bg-cyan-800"
              >
                Download CSV
              </a>

            </div>

            {/* Feedback Report */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#333333] bg-[#171717] p-5 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <h3 className="font-medium">
                  Feedback Report
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Download feedback, ratings and
                  comments submitted by users.
                </p>

              </div>

              <a
                href="http://localhost:5000/api/admin/reports/feedback"
                download
                className="w-fit rounded-md bg-cyan-700 px-4 py-2 text-sm font-medium transition hover:bg-cyan-800"
              >
                Download CSV
              </a>

            </div>

            {/* Swap Statistics Report */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#333333] bg-[#171717] p-5 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <h3 className="font-medium">
                  Swap Statistics Report
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Download pending, accepted, rejected
                  and cancelled swap statistics.
                </p>

              </div>

              <a
                href="http://localhost:5000/api/admin/reports/swaps"
                download
                className="w-fit rounded-md bg-cyan-700 px-4 py-2 text-sm font-medium transition hover:bg-cyan-800"
              >
                Download CSV
              </a>

            </div>

          </div>
        )}

      </main>
    </div>
  );
}

export default Admin;