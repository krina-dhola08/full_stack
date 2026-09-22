import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Requests() {
  const navigate = useNavigate();

  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [actionLoading, setActionLoading] = useState(null);

  // Feedback states
  const [feedbackRequest, setFeedbackRequest] = useState(null);
  const [feedbackType, setFeedbackType] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  // Check login
  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    const currentUser = JSON.parse(savedUser);

    fetchRequests(currentUser.id);
  }, [navigate]);

  // Fetch requests
  const fetchRequests = async (userId) => {
    try {
      setLoading(true);

      const [receivedResponse, sentResponse] = await Promise.all([
        fetch(
          `http://localhost:5000/api/requests/received/${userId}`
        ),
        fetch(
          `http://localhost:5000/api/requests/sent/${userId}`
        ),
      ]);

      const receivedData = await receivedResponse.json();
      const sentData = await sentResponse.json();

      if (receivedResponse.ok) {
        setReceivedRequests(receivedData.requests);
      }

      if (sentResponse.ok) {
        setSentRequests(sentData.requests);
      }
    } catch (error) {
      console.error("Failed to fetch requests:", error);
      alert("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  // Accept / Reject / Cancel request
  const updateRequest = async (requestId, status) => {
    try {
      setActionLoading(requestId);

      const response = await fetch(
        `http://localhost:5000/api/requests/${requestId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to update request");
        return;
      }

      const savedUser = localStorage.getItem("user");

      if (savedUser) {
        const currentUser = JSON.parse(savedUser);

        await fetchRequests(currentUser.id);
      }

      alert(`Request ${status}`);
    } catch (error) {
      console.error(error);
      alert("Unable to connect to server.");
    } finally {
      setActionLoading(null);
    }
  };

  // Open feedback form
  const openFeedbackForm = (request, type) => {
    setFeedbackRequest(request);
    setFeedbackType(type);
    setRating(5);
    setComment("");
  };

  // Close feedback form
  const closeFeedbackForm = () => {
    setFeedbackRequest(null);
    setFeedbackType("");
    setRating(5);
    setComment("");
  };

  // Submit feedback
  const submitFeedback = async () => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      alert("Please login first.");
      return;
    }

    const currentUser = JSON.parse(savedUser);

    if (!feedbackRequest) {
      return;
    }

    // Determine who should receive the feedback
    const toUser =
      feedbackType === "received"
        ? feedbackRequest.sender?._id
        : feedbackRequest.receiver?._id;

    if (!toUser) {
      alert("Unable to identify the user.");
      return;
    }

    try {
      setFeedbackLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/feedback",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fromUser: currentUser.id,
            toUser,
            swapRequest: feedbackRequest._id,
            rating: Number(rating),
            comment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to submit feedback");
        return;
      }

      alert("Feedback submitted successfully!");

      closeFeedbackForm();
    } catch (error) {
      console.error(error);
      alert("Unable to connect to server.");
    } finally {
      setFeedbackLoading(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111111] text-gray-400">
        Loading requests...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111111] text-white">

      {/* Header */}
      <div className="border-b border-[#333333] bg-[#151515]">
        <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between px-5 lg:px-8">

          <Link
            to="/"
            className="text-lg font-semibold sm:text-xl"
          >
            Skill Swap Platform
          </Link>

          <Link
            to="/"
            className="text-sm text-gray-400 transition hover:text-white"
          >
            ← Home
          </Link>

        </div>
      </div>

      <main className="mx-auto max-w-5xl px-5 py-10">

        {/* Page heading */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold">
            Swap Requests
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your sent and received skill swap requests.
          </p>
        </div>

        {/* =====================================================
            RECEIVED REQUESTS
        ====================================================== */}

        <section>

          <div className="mb-4 flex items-center justify-between">

            <h2 className="text-lg font-semibold">
              Received Requests
            </h2>

            <span className="rounded-full bg-[#292929] px-3 py-1 text-xs text-gray-400">
              {receivedRequests.length}
            </span>

          </div>

          {receivedRequests.length === 0 ? (

            <div className="rounded-xl border border-[#333333] bg-[#171717] p-6 text-center text-sm text-gray-500">
              No received requests.
            </div>

          ) : (

            <div className="space-y-4">

              {receivedRequests.map((request) => (

                <div
                  key={request._id}
                  className="rounded-xl border border-[#333333] bg-[#171717] p-5"
                >

                  {/* Request information */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                    <div>

                      <h3 className="font-medium">
                        {request.sender?.name || "Unknown User"}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        {request.sender?.email}
                      </p>

                      <p className="mt-4 text-sm">
                        Wants to learn:{" "}
                        <span className="text-cyan-400">
                          {request.skill}
                        </span>
                      </p>

                      {request.message && (
                        <p className="mt-2 text-sm text-gray-400">
                          "{request.message}"
                        </p>
                      )}

                    </div>

                    {/* Status */}
                    <span
                      className={`rounded-md px-3 py-1 text-xs ${
                        request.status === "pending"
                          ? "bg-yellow-900/30 text-yellow-400"
                          : request.status === "accepted"
                          ? "bg-green-900/30 text-green-400"
                          : request.status === "rejected"
                          ? "bg-red-900/30 text-red-400"
                          : "bg-gray-800 text-gray-400"
                      }`}
                    >
                      {request.status}
                    </span>

                  </div>

                  {/* Accept / Reject */}
                  {request.status === "pending" && (

                    <div className="mt-5 flex gap-3 border-t border-[#333333] pt-4">

                      <button
                        onClick={() =>
                          updateRequest(
                            request._id,
                            "accepted"
                          )
                        }
                        disabled={actionLoading === request._id}
                        className="rounded-md bg-green-700 px-5 py-2 text-sm hover:bg-green-800 disabled:opacity-50"
                      >
                        Accept
                      </button>

                      <button
                        onClick={() =>
                          updateRequest(
                            request._id,
                            "rejected"
                          )
                        }
                        disabled={actionLoading === request._id}
                        className="rounded-md border border-red-800 px-5 py-2 text-sm text-red-400 hover:bg-red-950 disabled:opacity-50"
                      >
                        Reject
                      </button>

                    </div>
                  )}

                  {/* Feedback button for receiver */}
                  {request.status === "accepted" && (

                    <div className="mt-5 border-t border-[#333333] pt-4">

                      <button
                        onClick={() =>
                          openFeedbackForm(
                            request,
                            "received"
                          )
                        }
                        className="rounded-md bg-cyan-700 px-5 py-2 text-sm hover:bg-cyan-800"
                      >
                        Give Feedback
                      </button>

                    </div>
                  )}

                  {/* Feedback form */}
                  {feedbackRequest?._id === request._id &&
                    feedbackType === "received" && (

                    <div className="mt-5 rounded-lg border border-[#333333] bg-[#141414] p-5">

                      <h4 className="text-sm font-medium">
                        Give Feedback to{" "}
                        {request.sender?.name || "User"}
                      </h4>

                      {/* Rating */}
                      <div className="mt-4">

                        <label className="mb-2 block text-sm text-gray-400">
                          Rating
                        </label>

                        <select
                          value={rating}
                          onChange={(e) =>
                            setRating(e.target.value)
                          }
                          className="h-11 w-full rounded-md border border-[#444444] bg-[#181818] px-3 text-sm text-white outline-none focus:border-cyan-600"
                        >
                          <option value="5">
                            5 ⭐ Excellent
                          </option>

                          <option value="4">
                            4 ⭐ Good
                          </option>

                          <option value="3">
                            3 ⭐ Average
                          </option>

                          <option value="2">
                            2 ⭐ Poor
                          </option>

                          <option value="1">
                            1 ⭐ Very Poor
                          </option>
                        </select>

                      </div>

                      {/* Comment */}
                      <div className="mt-4">

                        <label className="mb-2 block text-sm text-gray-400">
                          Comment
                        </label>

                        <textarea
                          value={comment}
                          onChange={(e) =>
                            setComment(e.target.value)
                          }
                          placeholder="Write your feedback..."
                          rows="3"
                          className="w-full rounded-md border border-[#444444] bg-[#181818] p-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-cyan-600"
                        />

                      </div>

                      {/* Buttons */}
                      <div className="mt-4 flex gap-3">

                        <button
                          onClick={submitFeedback}
                          disabled={feedbackLoading}
                          className="rounded-md bg-cyan-700 px-5 py-2 text-sm hover:bg-cyan-800 disabled:opacity-50"
                        >
                          {feedbackLoading
                            ? "Submitting..."
                            : "Submit Feedback"}
                        </button>

                        <button
                          onClick={closeFeedbackForm}
                          className="rounded-md border border-[#444444] px-5 py-2 text-sm text-gray-300 hover:bg-[#252525]"
                        >
                          Cancel
                        </button>

                      </div>

                    </div>
                  )}

                </div>
              ))}

            </div>
          )}

        </section>

        {/* =====================================================
            SENT REQUESTS
        ====================================================== */}

        <section className="mt-10">

          <div className="mb-4 flex items-center justify-between">

            <h2 className="text-lg font-semibold">
              Sent Requests
            </h2>

            <span className="rounded-full bg-[#292929] px-3 py-1 text-xs text-gray-400">
              {sentRequests.length}
            </span>

          </div>

          {sentRequests.length === 0 ? (

            <div className="rounded-xl border border-[#333333] bg-[#171717] p-6 text-center text-sm text-gray-500">
              No sent requests.
            </div>

          ) : (

            <div className="space-y-4">

              {sentRequests.map((request) => (

                <div
                  key={request._id}
                  className="rounded-xl border border-[#333333] bg-[#171717] p-5"
                >

                  {/* Request information */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div>

                      <h3 className="font-medium">
                        To:{" "}
                        {request.receiver?.name ||
                          "Unknown User"}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        {request.receiver?.email}
                      </p>

                      <p className="mt-4 text-sm">
                        Skill:{" "}
                        <span className="text-cyan-400">
                          {request.skill}
                        </span>
                      </p>

                      {request.message && (
                        <p className="mt-2 text-sm text-gray-400">
                          "{request.message}"
                        </p>
                      )}

                    </div>

                    {/* Status */}
                    <span
                      className={`rounded-md px-3 py-1 text-xs ${
                        request.status === "pending"
                          ? "bg-yellow-900/30 text-yellow-400"
                          : request.status === "accepted"
                          ? "bg-green-900/30 text-green-400"
                          : request.status === "cancelled"
                          ? "bg-gray-800 text-gray-400"
                          : "bg-red-900/30 text-red-400"
                      }`}
                    >
                      {request.status}
                    </span>

                  </div>

                  {/* Cancel request */}
                  {request.status === "pending" && (

                    <div className="mt-5 border-t border-[#333333] pt-4">

                      <button
                        onClick={() =>
                          updateRequest(
                            request._id,
                            "cancelled"
                          )
                        }
                        disabled={actionLoading === request._id}
                        className="rounded-md border border-[#555555] px-5 py-2 text-sm text-gray-300 hover:bg-[#252525] disabled:opacity-50"
                      >
                        Cancel Request
                      </button>

                    </div>
                  )}

                  {/* Feedback button for sender */}
                  {request.status === "accepted" && (

                    <div className="mt-5 border-t border-[#333333] pt-4">

                      <button
                        onClick={() =>
                          openFeedbackForm(
                            request,
                            "sent"
                          )
                        }
                        className="rounded-md bg-cyan-700 px-5 py-2 text-sm hover:bg-cyan-800"
                      >
                        Give Feedback
                      </button>

                    </div>
                  )}

                  {/* Feedback form */}
                  {feedbackRequest?._id === request._id &&
                    feedbackType === "sent" && (

                    <div className="mt-5 rounded-lg border border-[#333333] bg-[#141414] p-5">

                      <h4 className="text-sm font-medium">
                        Give Feedback to{" "}
                        {request.receiver?.name || "User"}
                      </h4>

                      {/* Rating */}
                      <div className="mt-4">

                        <label className="mb-2 block text-sm text-gray-400">
                          Rating
                        </label>

                        <select
                          value={rating}
                          onChange={(e) =>
                            setRating(e.target.value)
                          }
                          className="h-11 w-full rounded-md border border-[#444444] bg-[#181818] px-3 text-sm text-white outline-none focus:border-cyan-600"
                        >
                          <option value="5">
                            5 ⭐ Excellent
                          </option>

                          <option value="4">
                            4 ⭐ Good
                          </option>

                          <option value="3">
                            3 ⭐ Average
                          </option>

                          <option value="2">
                            2 ⭐ Poor
                          </option>

                          <option value="1">
                            1 ⭐ Very Poor
                          </option>
                        </select>

                      </div>

                      {/* Comment */}
                      <div className="mt-4">

                        <label className="mb-2 block text-sm text-gray-400">
                          Comment
                        </label>

                        <textarea
                          value={comment}
                          onChange={(e) =>
                            setComment(e.target.value)
                          }
                          placeholder="Write your feedback..."
                          rows="3"
                          className="w-full rounded-md border border-[#444444] bg-[#181818] p-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-cyan-600"
                        />

                      </div>

                      {/* Buttons */}
                      <div className="mt-4 flex gap-3">

                        <button
                          onClick={submitFeedback}
                          disabled={feedbackLoading}
                          className="rounded-md bg-cyan-700 px-5 py-2 text-sm hover:bg-cyan-800 disabled:opacity-50"
                        >
                          {feedbackLoading
                            ? "Submitting..."
                            : "Submit Feedback"}
                        </button>

                        <button
                          onClick={closeFeedbackForm}
                          className="rounded-md border border-[#444444] px-5 py-2 text-sm text-gray-300 hover:bg-[#252525]"
                        >
                          Cancel
                        </button>

                      </div>

                    </div>
                  )}

                </div>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default Requests;