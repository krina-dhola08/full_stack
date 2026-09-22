import { useState } from "react";

function SearchBar({ onSearch }) {
  const [skill, setSkill] = useState("");
  const [availability, setAvailability] = useState("");

  const handleSearch = () => {
    onSearch(skill, availability);
  };

  return (
    <section className="mx-auto mt-8 flex max-w-5xl flex-col gap-3 px-5 sm:flex-row">

      {/* Availability */}
      <select
        value={availability}
        onChange={(e) => setAvailability(e.target.value)}
        className="h-11 rounded-md border border-[#444444] bg-[#181818] px-3 text-sm text-white outline-none focus:border-cyan-600 sm:w-40"
      >
        <option value="">
          Availability
        </option>

        <option value="Weekends">
          Weekends
        </option>

        <option value="Evenings">
          Evenings
        </option>

        <option value="Weekdays">
          Weekdays
        </option>

        <option value="Flexible">
          Flexible
        </option>
      </select>

      {/* Search */}
      <input
        type="text"
        value={skill}
        onChange={(e) => setSkill(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            handleSearch();
          }
        }}
        placeholder="Search by skill..."
        className="h-11 flex-1 rounded-md border border-[#444444] bg-[#181818] px-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-cyan-600"
      />

      {/* Search button */}
      <button
        onClick={handleSearch}
        className="h-11 rounded-md bg-cyan-700 px-6 text-sm font-medium transition hover:bg-cyan-800"
      >
        Search
      </button>

    </section>
  );
}

export default SearchBar;