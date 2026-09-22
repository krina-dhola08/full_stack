import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (formData) => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Registration failed");
        return;
      }

      alert("Registration successful!");

      reset();

      navigate("/login");
    } catch (error) {
      alert("Unable to connect to server.");
    }
  };

  return (
    <div className="min-h-screen bg-[#111111] text-white">
      <div className="flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-md rounded-xl border border-[#333333] bg-[#171717] p-7">

          <Link
            to="/"
            className="text-sm text-gray-500 hover:text-gray-300"
          >
            ← Back to Home
          </Link>

          <h1 className="mt-5 text-2xl font-semibold">
            Create Account
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Join the Skill Swap Platform
          </p>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-7 space-y-5"
          >

            {/* Name */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Name
              </label>

              <input
                type="text"
                placeholder="Enter your name"
                className="h-11 w-full rounded-md border border-[#444444] bg-[#181818] px-3 text-sm outline-none placeholder:text-gray-600 focus:border-cyan-600"
                {...register("name", {
                  required: "Name is required",
                  minLength: {
                    value: 2,
                    message: "Name must contain at least 2 characters",
                  },
                })}
              />

              {errors.name && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Email
              </label>

              <input
                type="text"
                placeholder="Enter your email"
                className="h-11 w-full rounded-md border border-[#444444] bg-[#181818] px-3 text-sm outline-none placeholder:text-gray-600 focus:border-cyan-600"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email address",
                  },
                })}
              />

              {errors.email && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Password
              </label>

              <input
                type="password"
                placeholder="Minimum 6 characters"
                className="h-11 w-full rounded-md border border-[#444444] bg-[#181818] px-3 text-sm outline-none placeholder:text-gray-600 focus:border-cyan-600"
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must contain at least 6 characters",
                  },
                })}
              />

              {errors.password && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full rounded-md bg-cyan-700 font-medium transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting
                ? "Creating Account..."
                : "Create Account"}
            </button>

          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}

            <Link
              to="/login"
              className="text-cyan-500 hover:text-cyan-400"
            >
              Login
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Register;