
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "./managebookings.css";
import { useCall } from "@/components/bookings/call-notice/CallProvider";
import BookingDetailsDrawer, {
  BookingDetails,
} from "@/components/bookings/manage-bookings/BookingDetailsDrawer";


type Booking = {
  id: number;
  name: string;
  username: string;
  type: string;
  duration: string;
  date: string;
  time: string;
  price: string;
  avatar: string;
  status: "pending" | "upcoming";

  // New drawer properties
  fanSince?: string;
  previousBookings?: number;
  responseDeadline?: string;
  message?: string;
};


const initialBookings: Booking[] = [
  {
    id: 1,
    name: "Priya Sharma",
    username: "@priya.wellness",
    type: "Video",
    duration: "30 min",
    date: "Thu, Oct 8",
    time: "4:00 – 4:30 PM",
    price: "₹1,500",
    avatar: "P",
    status: "pending",
    fanSince: "Aug 2026",
    previousBookings: 0,
    responseDeadline: "22h",
    message:
      "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
  },
  {
    id: 2,
    name: "Rohan Mehta",
    username: "@rohan.fits",
    type: "Voice",
    duration: "15 min",
    date: "Fri, Oct 9",
    time: "11:00 – 11:15 AM",
    price: "₹800",
    avatar: "R",
    status: "pending",
    fanSince: "Jul 2026",
    previousBookings: 2,
    responseDeadline: "40h",
    message: "Quick fitness Q&A, following up on your last reel!",
  },
  {
    id: 3,
    name: "Kabir Singh",
    username: "@kabir",
    type: "Video",
    duration: "30 min",
    date: "Today",
    time: "4:00 – 4:30 PM",
    price: "₹1,500",
    avatar: "K",
    status: "upcoming",
  },
  {
    id: 4,
    name: "Ananya Rao",
    username: "@ananya",
    type: "Voice",
    duration: "15 min",
    date: "Wed, Oct 7",
    time: "6:00 – 6:15 PM",
    price: "₹800",
    avatar: "A",
    status: "upcoming",
  },
  {
    id: 5,
    name: "Meera Iyer",
    username: "@meera",
    type: "Video",
    duration: "30 min",
    date: "Sat, Oct 10",
    time: "12:00 – 12:30 PM",
    price: "₹1,500",
    avatar: "M",
    status: "upcoming",
  },
];

const stats = [
  { icon: "▧", label: "Total live streams", value: "1,000" },
  { icon: "▧", label: "Total video calls", value: "1,000" },
  { icon: "▧", label: "Total audio calls", value: "1,000" },
  { icon: "▧", label: "Total bookings", value: "1,000" },
];

export default function ManageBookings() {
  const router = useRouter();


  const {
    call,
    phase,
    countdown,
    elapsedMinutes,
    startTime,
    endTime,
    lobbyOpen,
    inCall,
    openLobby,
    closeLobby,
    enterCall,
    leaveCall,
    setDemoPhase,
  } = useCall();

  const [bookings, setBookings] =
    useState<Booking[]>(initialBookings);

  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);

  const [confirmJoin, setConfirmJoin] = useState(false);

  const [menuId, setMenuId] =
    useState<number | null>(null);

  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  );

  const upcomingBookings = bookings.filter(
    (booking) => booking.status === "upcoming"
  );

  const currentBooking = upcomingBookings.find(
    (booking) => booking.id === call.bookingId
  );

  const acceptBooking = (id: number) => {
    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === id
          ? { ...booking, status: "upcoming" }
          : booking
      )
    );

    setSelectedBooking(null);
  };


  const [declinedBooking, setDeclinedBooking] = useState<{
    booking: Booking;
    index: number;
  } | null>(null);

  const [showDeclineNudge, setShowDeclineNudge] = useState(false);
  useEffect(() => {
    if (!showDeclineNudge) return;

    const timer = setTimeout(() => {
      setShowDeclineNudge(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, [showDeclineNudge]);

  const [showCancelAllToast, setShowCancelAllToast] = useState(false);
  const [cancelAllModalOpen, setCancelAllModalOpen] = useState(false);
  // const [showCancelToast, setShowCancelToast] = useState(false);
  useEffect(() => {
    if (!showCancelAllToast) return;

    const timer = window.setTimeout(() => {
      setShowCancelAllToast(false);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [showCancelAllToast]);
  const cancelAllUpcomingCalls = () => {
    // Remove only upcoming bookings.
    // Pending requests will remain unchanged.
    setBookings((previous) =>
      previous.filter((booking) => booking.status !== "upcoming")
    );

    // Close any open menu or booking details.
    setSelectedBooking(null);
    setMenuId(null);

    // Display the red toast.
    setShowCancelAllToast(true);
  };


  const [declineTarget, setDeclineTarget] =
    useState<Booking | null>(null);

  const declineBooking = (id: number) => {
    const index = bookings.findIndex(
      (booking) => booking.id === id
    );

    if (index === -1) return;

    const booking = bookings[index];

    // Save booking for Undo
    setDeclinedBooking({
      booking,
      index,
    });

    // Remove from pending/upcoming list
    setBookings((previous) =>
      previous.filter((item) => item.id !== id)
    );

    // Close details drawer
    setSelectedBooking(null);

    // Show success notification
    setShowDeclineNudge(true);
  };

  const undoDecline = () => {
    if (!declinedBooking) return;

    setBookings((previous) => {
      // Prevent duplicate restoration
      if (
        previous.some(
          (item) => item.id === declinedBooking.booking.id
        )
      ) {
        return previous;
      }

      const updated = [...previous];

      updated.splice(
        declinedBooking.index,
        0,
        declinedBooking.booking
      );

      return updated;
    });

    setDeclinedBooking(null);
    setShowDeclineNudge(false);
  };

  const removeBooking = (id: number) => {
    setBookings((previous) =>
      previous.filter((booking) => booking.id !== id)
    );

    setMenuId(null);
  };

  const requestJoin = () => {
    if (phase === "joinable" || phase === "live") {
      setConfirmJoin(true);
    }
  };

  const confirmAndJoin = () => {
    setConfirmJoin(false);
    openLobby();
  };

  const opensAt = new Date(
    call.startAt - 10 * 60 * 1000
  ).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours === 0) return `${mins}m`;

    return `${hours}h ${mins}m`;
  };

  return (
    <div className="manage-dashboard">
      <main className="manage-main">

        {/* HEADER */}

        <header className="manage-header">
          <div>
            <h1>Bookings</h1>
            <p>
              Manage 1:1 call requests from fans and brands,
              and your upcoming calls.
            </p>
          </div>

          <button
            className="manage-availability-button"
            onClick={() =>
              router.push("/dashboard/bookings/availability")
            }
          >
            ▦ &nbsp; Manage availability & Pricing
          </button>
        </header>

        {/* STATISTICS */}

        <section className="booking-stats">
          {stats.map((stat) => (
            <div className="booking-stat-card" key={stat.label}>
              <div className="stat-label">
                <span>{stat.icon}</span>
                {stat.label}
              </div>

              <strong>{stat.value}</strong>

              <div className="stat-growth">
                <span>↗ +12</span>
                <small>from last week</small>
              </div>
            </div>
          ))}
        </section>

        {/* MAIN GRID */}

        <div className="booking-content-grid">

          <section className="booking-left-column">

            {/* PENDING REQUESTS */}

            <div className="booking-section-heading">
              <h3>
                NEEDS YOUR RESPONSE
                <span className="count-badge">
                  {pendingBookings.length}
                </span>
              </h3>

              <small>
                Unanswered requests expire after 48h,
                or 2h before the call
              </small>
            </div>

            <div className="pending-bookings">
              {pendingBookings.length === 0 ? (
                <div className="empty-bookings">
                  No pending booking requests.
                </div>
              ) : (
                pendingBookings.map((booking) => (
                  <article
                    className="pending-booking-card"
                    key={booking.id}
                  >
                    <div className="pending-top-row">
                      <div className="customer-info">
                        <span className="customer-avatar">
                          {booking.avatar}
                        </span>

                        <strong>{booking.name}</strong>

                        <span className="booking-type">
                          ▣ {booking.type} · {booking.duration}
                        </span>
                      </div>

                      <strong className="booking-price">
                        {booking.price}
                      </strong>
                    </div>

                    <div className="customer-username">
                      {booking.username} · First-time booking
                    </div>

                    <div className="booking-date">
                      ▦ &nbsp; {booking.date} · {booking.time}
                    </div>

                    <div className="pending-bottom-row">
                      <button
                        className="view-details-button"
                        onClick={() =>
                          setSelectedBooking(booking)
                        }
                      >
                        View details ›
                      </button>

                      <div className="pending-actions">
                        <span className="response-deadline">
                          ◷ Respond in {booking.id === 1 ? "22h" : "40h"}
                        </span>

                        {/* <button
                          className="decline-button"
                          onClick={() =>
                            declineBooking(booking.id)
                          }
                        >
                          Decline
                        </button> */}
                        <button
                          className="decline-button"
                          onClick={() => setDeclineTarget(booking)}
                        >
                          Decline
                        </button>

                        <button
                          className="accept-button"
                          onClick={() =>
                            acceptBooking(booking.id)
                          }
                        >
                          Accept
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>

            {/* UPCOMING */}

            <div className="booking-section-heading upcoming-heading">
              <h3>
                UPCOMING
                <span className="count-badge">
                  {upcomingBookings.length}
                </span>
              </h3>

              <button className="past-calls-button">
                Past calls ›
              </button>
            </div>

            <div className="upcoming-bookings">

              {upcomingBookings.map((booking) => {
                const isCurrentCall =
                  booking.id === call.bookingId;

                return (
                  <article
                    className="upcoming-booking-row"
                    key={booking.id}
                  >
                    <div
                      className={`booking-calendar ${isCurrentCall && phase === "live"
                        ? "calendar-live"
                        : isCurrentCall && phase === "joinable"
                          ? "calendar-ready"
                          : ""
                        }`}
                    >
                      <small>
                        {isCurrentCall ? "TODAY" : "WED"}
                      </small>

                      <strong>
                        {isCurrentCall ? "5" : booking.id === 4 ? "7" : "10"}
                      </strong>
                    </div>

                    <span className="upcoming-avatar">
                      {booking.avatar}
                    </span>

                    <div className="upcoming-customer">
                      <strong>{booking.name}</strong>

                      <small>
                        {isCurrentCall
                          ? `${startTime} - ${endTime} · ${booking.type} · ${booking.duration} · ${booking.price}`
                          : `${booking.time} · ${booking.type} · ${booking.duration} · ${booking.price}`}
                      </small>
                    </div>

                    {isCurrentCall ? (
                      <>
                        {phase === "locked" && (
                          <span className="starts-soon">
                            ◷ Starts in {countdown}
                          </span>
                        )}

                        {phase === "joinable" && (
                          <span className="starts-soon">
                            ◷ Starts in {countdown}
                          </span>
                        )}

                        {phase === "live" && (
                          <span className="live-status">
                            ● Live
                          </span>
                        )}

                        {phase === "ended" && (
                          <span className="ended-status">
                            Ended
                          </span>
                        )}

                        {phase === "joinable" && (
                          <button
                            className="join-button"
                            onClick={requestJoin}
                          >
                            Join
                          </button>
                        )}

                        {phase === "live" && (
                          <button
                            className="join-button live-join-button"
                            onClick={requestJoin}
                          >
                            Join now
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        className="details-button"
                        onClick={() =>
                          setSelectedBooking(booking)
                        }
                      >
                        Details
                      </button>
                    )}

                    <div className="booking-more-wrapper">
                      <button
                        className="more-button"
                        onClick={() =>
                          setMenuId(
                            menuId === booking.id
                              ? null
                              : booking.id
                          )
                        }
                      >
                        ···
                      </button>

                      {menuId === booking.id && (
                        <div className="booking-more-menu">
                          <button
                            onClick={() => {
                              setSelectedBooking(booking);
                              setMenuId(null);
                            }}
                          >
                            View details
                          </button>

                          <button
                            onClick={() =>
                              removeBooking(booking.id)
                            }
                          >
                            Remove booking
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* RIGHT COLUMN */}

          <aside className="booking-right-column">

            <button
              className="confirm-cancel-all-button"
              onClick={() => {
                cancelAllUpcomingCalls();
                setCancelAllModalOpen(false);
              }}
            >
              Cancel all upcoming calls
            </button>

            {/* NEXT CALL / LIVE CARD */}

            {currentBooking && phase !== "ended" && (
              <div
                className={`next-call-card ${phase === "live" ? "next-call-live" : ""
                  }`}
              >
                <div className="next-call-top">
                  <span className="next-call-label">
                    {phase === "live" ? "Live now" : "Next call"}
                  </span>

                  <small>
                    {phase === "live"
                      ? `Started ${elapsedMinutes} min ago`
                      : `in ${countdown}`}
                  </small>
                </div>

                <div className="next-call-person">
                  <span className="next-call-avatar">
                    {call.customerInitial}
                  </span>

                  <div>
                    <strong>{call.customerName}</strong>

                    <small>
                      Today · {startTime} · {call.callType} ·{" "}
                      {call.durationMinutes} min
                    </small>
                  </div>
                </div>

                {phase === "locked" && (
                  <>
                    <div className="lobby-opens">
                      Opens at {opensAt}
                    </div>

                    <p>
                      You can join 10 minutes before the call.
                    </p>
                  </>
                )}

                {phase === "joinable" && (
                  <>
                    <button
                      className="next-call-join"
                      onClick={requestJoin}
                    >
                      Join call
                    </button>

                    <p>
                      Check your camera and mic in the lobby
                      before Kabir joins.
                    </p>
                  </>
                )}

                {phase === "live" && (
                  <>
                    <button
                      className="next-call-join live-next-join"
                      onClick={requestJoin}
                    >
                      Join now
                    </button>

                    <p>
                      {call.customerName} is waiting for you.
                    </p>
                  </>
                )}
              </div>
            )}

            {/* BRAND PARTNERSHIPS */}

            <div className="brand-opportunities-card">
              <span>♧</span>

              <div>
                <strong>
                  Your AI agent spoke with 2 brands –
                  Zomato and Lenskart
                </strong>
              </div>

              <button
                onClick={() =>
                  router.push("/dashboard/bookings")
                }
              >
                View all ›
              </button>
            </div>
          </aside>
        </div>

        {/* DEVELOPMENT TEST CONTROLS */}

        <section className="call-test-controls">
          <div>
            <strong>Call preview controls</strong>
            <small>
              Development only – test the three call states.
            </small>
          </div>

          <div className="test-control-buttons">
            <button onClick={() => setDemoPhase("locked")}>
              Upcoming
            </button>

            <button onClick={() => setDemoPhase("joinable")}>
              Join available
            </button>

            <button onClick={() => setDemoPhase("live")}>
              Live
            </button>

            <button onClick={() => setDemoPhase("ended")}>
              Ended
            </button>
          </div>
        </section>
      </main>

      {/* BOOKING DETAILS MODAL */}

      {/* {selectedBooking && (
        <div
          className="booking-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="booking-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="booking-modal-close"
              onClick={() => setSelectedBooking(null)}
            >
              ×
            </button>

            <h2>Booking details</h2>

            <p className="modal-subtitle">
              Review the booking information below.
            </p>

            <div className="modal-customer">
              <span className="customer-avatar">
                {selectedBooking.avatar}
              </span>

              <div>
                <strong>{selectedBooking.name}</strong>
                <small>{selectedBooking.username}</small>
              </div>
            </div>

            <div className="modal-detail-list">
              <div>
                <span>Booking type</span>
                <strong>{selectedBooking.type} call</strong>
              </div>

              <div>
                <span>Date</span>
                <strong>{selectedBooking.date}</strong>
              </div>

              <div>
                <span>Time</span>
                <strong>{selectedBooking.time}</strong>
              </div>

              <div>
                <span>Duration</span>
                <strong>{selectedBooking.duration}</strong>
              </div>

              <div>
                <span>Booking amount</span>
                <strong>{selectedBooking.price}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>
                  {selectedBooking.status === "pending"
                    ? "Pending response"
                    : "Upcoming"}
                </strong>
              </div>
            </div>

            {selectedBooking.status === "pending" && (
              <div className="modal-actions">
                <button
                  className="decline-button"
                  onClick={() =>
                    declineBooking(selectedBooking.id)
                  }
                >
                  Decline
                </button>

                <button
                  className="accept-button"
                  onClick={() =>
                    acceptBooking(selectedBooking.id)
                  }
                >
                  Accept booking
                </button>
              </div>
            )}
          </div>
        </div>
      )} */}

      {/* JOIN CONFIRMATION MODAL */}

      {confirmJoin && (
        <div
          className="booking-modal-overlay"
          onClick={() => setConfirmJoin(false)}
        >
          <div
            className="join-confirmation-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="booking-modal-close"
              onClick={() => setConfirmJoin(false)}
            >
              ×
            </button>

            <div className="confirmation-icon">↗</div>

            <h2>
              {phase === "live"
                ? "Join live call?"
                : "Ready to join the call?"}
            </h2>

            <p className="modal-subtitle">
              Confirm that you want to join this booking.
            </p>

            <div className="confirmation-person">
              <span className="next-call-avatar">K</span>

              <div>
                <strong>Kabir Singh</strong>
                <small>
                  Today · {startTime} · Video · 30 min
                </small>
              </div>
            </div>

            <div className="confirmation-note">
              <span>ⓘ</span>
              {phase === "live"
                ? "Kabir is waiting for you. Join the live call."
                : "You will enter the lobby, where you can check your camera and microphone."}
            </div>

            <div className="confirmation-actions">
              <button
                className="decline-button"
                onClick={() => setConfirmJoin(false)}
              >
                Cancel
              </button>

              <button
                className="accept-button"
                onClick={confirmAndJoin}
              >
                Confirm & Join
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CALL LOBBY */}

      {lobbyOpen && !inCall && (
        <div className="call-lobby-overlay">
          <div className="call-lobby">
            <button
              className="lobby-close"
              onClick={closeLobby}
            >
              ×
            </button>

            <span className="lobby-eyebrow">
              {phase === "live" ? "CALL IS LIVE" : "PRE-CALL LOBBY"}
            </span>

            <h2>
              {phase === "live"
                ? "Kabir is waiting for you"
                : "Get ready for your call"}
            </h2>

            <p>
              {call.customerName} · Video call · 30 minutes
            </p>

            <div className="camera-preview">
              <div className="camera-placeholder">
                <span>K</span>
                <small>
                  {cameraEnabled
                    ? "Camera preview simulation"
                    : "Camera is off"}
                </small>
              </div>

              <span className="preview-name">
                You
              </span>
            </div>

            <div className="lobby-device-controls">
              <button
                className={!micEnabled ? "device-off" : ""}
                onClick={() => setMicEnabled(!micEnabled)}
              >
                {micEnabled ? "🎙 Microphone on" : "Mic off"}
              </button>

              <button
                className={!cameraEnabled ? "device-off" : ""}
                onClick={() => setCameraEnabled(!cameraEnabled)}
              >
                {cameraEnabled ? "▣ Camera on" : "Camera off"}
              </button>
            </div>

            {phase === "live" ? (
              <button
                className="lobby-join-button"
                onClick={enterCall}
              >
                Join live call
              </button>
            ) : (
              <div className="waiting-message">
                <span className="waiting-dot" />
                Waiting for the scheduled call to start...
              </div>
            )}

            <button
              className="leave-lobby-button"
              onClick={closeLobby}
            >
              Leave lobby
            </button>
          </div>
        </div>
      )}

      {/* SIMULATED LIVE CALL */}

      {inCall && (
        <div className="live-call-overlay">
          <div className="live-call-window">
            <div className="live-call-header">
              <span className="live-indicator">● LIVE</span>
              <span>Kabir Singh · Video call</span>
              <button onClick={leaveCall}>×</button>
            </div>

            <div className="live-call-screen">
              <span className="live-call-avatar">K</span>
              <h2>Kabir Singh</h2>
              <p>Frontend call simulation</p>
            </div>

            <div className="live-call-controls">
              <button
                onClick={() => setMicEnabled(!micEnabled)}
              >
                {micEnabled ? "🎙 Mic on" : "Mic off"}
              </button>

              <button
                onClick={() => setCameraEnabled(!cameraEnabled)}
              >
                {cameraEnabled ? "▣ Camera on" : "Camera off"}
              </button>

              <button
                className="leave-call-button"
                onClick={leaveCall}
              >
                Leave call
              </button>
            </div>
          </div>
        </div>
      )}

      {declineTarget && (
        <BookingDetailsDrawer
          booking={declineTarget}
          onClose={() => setDeclineTarget(null)}
          onAccept={(id) => {
            acceptBooking(id);
            setDeclineTarget(null);
          }}
          onDecline={(id) => {
            declineBooking(id);
            setDeclineTarget(null);
          }}
          openDeclineModal={true}
        />
      )}


      <BookingDetailsDrawer
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onAccept={acceptBooking}
        onDecline={declineBooking}
      />
      {showDeclineNudge && declinedBooking && (
        <div className="decline-success-nudge">

          <span className="decline-success-icon">
            ✓
          </span>

          <strong>Request declined · </strong>

          <span className="decline-success-message">
            {declinedBooking.booking.name.split(" ")[0]} is refunded{" "}
            {declinedBooking.booking.price}
          </span>

          <button
            className="decline-undo-button"
            onClick={undoDecline}
          >
            Undo
          </button>

          {/* <button
            className="decline-nudge-close"
            onClick={() => setShowDeclineNudge(false)}
            aria-label="Dismiss notification"
          >
            ×
          </button> */}

        </div>
      )}

      {/* CANCEL ALL UPCOMING CALLS TOAST */}

      {showCancelAllToast && (
        <div
          className="cancel-all-toast"
          role="status"
          aria-live="polite"
        >
          {/* <span className="cancel-all-toast-icon">!</span> */}

          {/* <strong>All upcoming calls cancelled.</strong> */}

          <span>Cancel all upcoming calls</span>

          {/* <button
            className="cancel-all-toast-close"
            onClick={() => setShowCancelAllToast(false)}
            aria-label="Dismiss notification"
          >
            ×
          </button> */}
        </div>
      )}

    </div>
  );
}
