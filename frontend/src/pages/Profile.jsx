import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [availability, setAvailability] = useState("Flexible");
  const [skillsOffered, setSkillsOffered] = useState("");
  const [skillsWanted, setSkillsWanted] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [profilePhoto, setProfilePhoto] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load logged-in user
  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    const currentUser = JSON.parse(savedUser);

    setUser(currentUser);

    fetchUser(currentUser.id);
  }, [navigate]);

  // Fetch profile from backend
  const fetchUser = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/users/${id}`
      );

      const data = await response.json();

if (response.ok) {
  // Update logged-in user data in localStorage
  const savedUser = localStorage.getItem("user");

  if (savedUser) {
    const currentUser = JSON.parse(savedUser);

    const updatedUser = {
      ...currentUser,
      ...data.user,
      id: data.user._id || currentUser.id,
    };

    localStorage.setItem(
      "user",
      JSON.stringify(updatedUser)
    );

    // Tell Navbar to refresh
    window.dispatchEvent(new Event("userChanged"));
  }

  alert("Profile updated successfully");
}

      const profile = data.user;

      setName(profile.name || "");
      setLocation(profile.location || "");
      setProfilePhoto(profile.profilePhoto || "");
      setAvailability(profile.availability || "Flexible");

      setSkillsOffered(
        profile.skillsOffered?.join(", ") || ""
      );

      setSkillsWanted(
        profile.skillsWanted?.join(", ") || ""
      );

      setIsPublic(profile.isPublic ?? true);

      setUser(profile);
    } catch (error) {
      console.error(error);
      alert("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  // Handle profile photo upload
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      return;
    }

    // Check file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    // Maximum 2 MB
    if (file.size > 2 * 1024 * 1024) {
      alert("Image size must be less than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setProfilePhoto(reader.result);
    };

    reader.readAsDataURL(file);
  };

  // Save profile
  const handleSave = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Name is required");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `http://localhost:5000/api/users/${user._id || user.id}`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            name,
            location,
            profilePhoto,
            availability,

            skillsOffered: skillsOffered
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean),

            skillsWanted: skillsWanted
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean),

            isPublic,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Profile update failed");
        return;
      }

      // Update localStorage
      const updatedUser = {
        id: data.user._id,
        name: data.user.name,
        email: data.user.email,
      };

      localStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );

      // Notify Navbar
      window.dispatchEvent(new Event("userChanged"));

      // Update current profile
      setUser(data.user);

      // Update photo state
      setProfilePhoto(data.user.profilePhoto || "");

      alert("Profile updated successfully!");
    } catch (error) {
      console.error(error);
      alert("Unable to connect to server.");
    } finally {
      setSaving(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111111] text-gray-400">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111111] text-white">
      <div className="mx-auto max-w-3xl px-5 py-10">

        {/* Back */}
        <Link
          to="/"
          className="text-sm text-gray-500 hover:text-white"
        >
          ← Back to Home
        </Link>

        {/* Profile Card */}
        <div className="mt-6 rounded-xl border border-[#333333] bg-[#171717] p-6">

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold">
              My Profile
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Add your skills so other users can find you.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-6">

            {/* Profile Photo */}
            <div>
              <label className="mb-3 block text-sm text-gray-400">
                Profile Photo
              </label>

              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">

                {/* Photo Preview */}
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#292929] text-3xl">

                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    "👤"
                  )}

                </div>

                {/* Upload */}
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="block w-full text-sm text-gray-400

                    file:mr-4
                    file:rounded-md
                    file:border-0
                    file:bg-cyan-700
                    file:px-4
                    file:py-2
                    file:text-sm
                    file:font-medium
                    file:text-white
                    hover:file:bg-cyan-800"
                  />

                  <p className="mt-2 text-xs text-gray-600">
                    JPG, PNG, WEBP or other image format.
                    Maximum size: 2 MB.
                  </p>
                </div>
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-md border border-[#444444] bg-[#181818] px-3 text-sm outline-none focus:border-cyan-600"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Email
              </label>

              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="h-11 w-full cursor-not-allowed rounded-md border border-[#333333] bg-[#202020] px-3 text-sm text-gray-500"
              />
            </div>

            {/* Location */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Location
              </label>

              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ahmedabad"
                className="h-11 w-full rounded-md border border-[#444444] bg-[#181818] px-3 text-sm outline-none placeholder:text-gray-600 focus:border-cyan-600"
              />
            </div>

            {/* Availability */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Availability
              </label>

              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="h-11 w-full rounded-md border border-[#444444] bg-[#181818] px-3 text-sm outline-none focus:border-cyan-600"
              >
                <option value="Flexible">
                  Flexible
                </option>

                <option value="Weekdays">
                  Weekdays
                </option>

                <option value="Weekends">
                  Weekends
                </option>

                <option value="Evenings">
                  Evenings
                </option>
              </select>
            </div>

            {/* Skills Offered */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Skills I Can Offer
              </label>

              <input
                type="text"
                value={skillsOffered}
                onChange={(e) =>
                  setSkillsOffered(e.target.value)
                }
                placeholder="Python, SQL, Photoshop"
                className="h-11 w-full rounded-md border border-[#444444] bg-[#181818] px-3 text-sm outline-none placeholder:text-gray-600 focus:border-cyan-600"
              />

              <p className="mt-1 text-xs text-gray-600">
                Separate skills with commas
              </p>
            </div>

            {/* Skills Wanted */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Skills I Want to Learn
              </label>

              <input
                type="text"
                value={skillsWanted}
                onChange={(e) =>
                  setSkillsWanted(e.target.value)
                }
                placeholder="React, Java, UI Design"
                className="h-11 w-full rounded-md border border-[#444444] bg-[#181818] px-3 text-sm outline-none placeholder:text-gray-600 focus:border-cyan-600"
              />

              <p className="mt-1 text-xs text-gray-600">
                Separate skills with commas
              </p>
            </div>

            {/* Public Profile */}
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) =>
                  setIsPublic(e.target.checked)
                }
                className="h-4 w-4"
              />

              <span className="text-sm text-gray-400">
                Make my profile public
              </span>
            </label>

            {/* Save */}
            <button
              type="submit"
              disabled={saving}
              className="h-11 w-full rounded-md bg-cyan-700 font-medium transition hover:bg-cyan-800 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : "Save Profile"}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}

export default Profile;