import { useState } from "react";

function UserCard({ user }) {
  const [showForm, setShowForm] = useState(false);
  const [skill, setSkill] = useState("");
  const [message, setMessage] = useState("");

  const currentUser = JSON.parse(
    localStorage.getItem("user")
  );

  const handleRequest = async () => {
    if (!currentUser) {
      alert("Please login first.");
      return;
    }

    if (!skill) {
      alert("Please select a skill.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/requests",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sender: currentUser.id,
            receiver: user._id,
            skill,
            message,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Request failed");
        return;
      }

      alert("Swap request sent!");

      setShowForm(false);
      setSkill("");
      setMessage("");
    } catch (error) {
      console.error(error);
      alert("Unable to connect to server.");
    }
  };

  return (
    <div className="rounded-xl border border-[#3a3a3a] bg-[#171717] p-5">

      {/* User information */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

        {/* Profile Photo */}
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#292929] text-2xl">
          {user.profilePhoto ? (
            <img
              src={user.profilePhoto}
              alt={user.name}
              className="h-full w-full object-cover"
            />
          ) : (
            "👤"
          )}
        </div>

        {/* User details */}
        <div className="flex-1">

          <h2 className="text-lg font-semibold">
            {user.name}
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Available: {user.availability}
          </p>

          {/* Skills */}
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:gap-10">

            {/* Skills Offered */}
            <div>
              <p className="mb-2 text-xs text-gray-500">
                Skills Offered
              </p>

              <div className="flex flex-wrap gap-2">
                {user.skillsOffered?.map((item) => (
                  <span
                    key={item}
                    className="rounded-md bg-[#163d32] px-2.5 py-1 text-xs text-[#62d6ae]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Skills Wanted */}
            <div>
              <p className="mb-2 text-xs text-gray-500">
                Skills Wanted
              </p>

              <div className="flex flex-wrap gap-2">
                {user.skillsWanted?.map((item) => (
                  <span
                    key={item}
                    className="rounded-md bg-[#3d3030] px-2.5 py-1 text-xs text-[#e6a3a3]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* Rating */}
          <div className="mt-4 text-sm text-gray-400">
            Rating:{" "}
            <span className="text-yellow-400">
              {user.averageRating > 0
                ? `${user.averageRating}/5`
                : "No ratings yet"}
            </span>

            {user.totalReviews > 0 && (
              <span className="ml-2 text-xs text-gray-600">
                ({user.totalReviews}{" "}
                {user.totalReviews === 1
                  ? "review"
                  : "reviews"})
              </span>
            )}
          </div>

        </div>

        {/* Request button */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-md bg-cyan-700 px-4 py-2 text-sm transition hover:bg-cyan-800"
        >
          Request
        </button>

      </div>

      {/* Request form */}
      {showForm && (
        <div className="mt-5 border-t border-[#333333] pt-5">

          <label className="mb-2 block text-sm text-gray-400">
            Select Skill
          </label>

          <select
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            className="h-11 w-full rounded-md border border-[#444444] bg-[#181818] px-3 text-sm text-white outline-none"
          >
            <option value="">
              Select a skill
            </option>

            {user.skillsOffered?.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label className="mb-2 mt-4 block text-sm text-gray-400">
            Message
          </label>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write a message..."
            rows="3"
            className="w-full rounded-md border border-[#444444] bg-[#181818] p-3 text-sm text-white outline-none placeholder:text-gray-600"
          />

          <div className="mt-4 flex gap-3">

            <button
              onClick={handleRequest}
              className="rounded-md bg-cyan-700 px-5 py-2 text-sm hover:bg-cyan-800"
            >
              Send Request
            </button>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-md border border-[#444444] px-5 py-2 text-sm hover:bg-[#252525]"
            >
              Cancel
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default UserCard;