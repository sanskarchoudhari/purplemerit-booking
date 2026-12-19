
"use client";

import React, { useEffect, useState } from "react";
import "./BookingDetailsDrawer.css";

export type BookingDetails = {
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
  fanSince?: string;
  previousBookings?: number;
  responseDeadline?: string;
  message?: string;
};

type Props = {
  booking: BookingDetails | null;
  onClose: () => void;
  onAccept: (id: number) => void;
  onDecline: (id: number) => void;

  // NEW: Open decline modal directly from ManageBookings
  openDeclineModal?: boolean;
};

const declineReasons = [
  "I'm not available then",
  "Not something I offer",
  "Fully booked this week",
  "Other",
];

export default function BookingDetailsDrawer({
  booking,
  onClose,
  onAccept,
  onDecline,
  openDeclineModal = false,
}: Props) {
  const [declineModalOpen, setDeclineModalOpen] = useState(false);
  const [reason, setReason] = useState(declineReasons[0]);
  const [message, setMessage] = useState("");
  const [sendBookingLink, setSendBookingLink] = useState(true);

  // Automatically open the existing decline modal
  // when requested by ManageBookingsPage.
  useEffect(() => {
    if (openDeclineModal && booking?.status === "pending") {
      setDeclineModalOpen(true);
    }
  }, [openDeclineModal, booking?.id, booking?.status]);

  if (!booking) return null;

  const handleConfirmDecline = () => {
    onDecline(booking.id);

    setDeclineModalOpen(false);
    setMessage("");
    setReason(declineReasons[0]);
    setSendBookingLink(true);
  };

  return (
    <div
      className="booking-drawer-overlay"
      onClick={onClose}
    >
      {/* DECLINE CONFIRMATION MODAL */}

      {declineModalOpen ? (
        <div
          className="decline-modal"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="decline-modal-header">
            <div>
              <h2>
                Decline {booking.name.split(" ")[0]}’s request?
              </h2>

              <p>
                {booking.date} · {booking.time} ·{" "}
                {booking.type} · {booking.duration} · {booking.price}
              </p>
            </div>

            <button
              className="decline-modal-close"
              onClick={() => setDeclineModalOpen(false)}
              aria-label="Close decline confirmation"
            >
              ×
            </button>
          </div>

          {/* REASON */}

          <div className="decline-form-section">
            <label className="decline-field-label">
              Reason
            </label>

            <div className="decline-reason-options">
              {declineReasons.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`decline-reason-chip ${
                    reason === item ? "selected" : ""
                  }`}
                  onClick={() => setReason(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* MESSAGE */}

          <div className="decline-form-section">
            <label
              className="decline-field-label"
              htmlFor="decline-message"
            >
              Message for {booking.name.split(" ")[0]}{" "}
              <span>(optional)</span>
            </label>

            <small className="decline-helper">
              Priya will see this. A short note on why helps.
            </small>

            <textarea
              id="decline-message"
              className="decline-message-input"
              maxLength={300}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="E.g. Sorry Priya, I'm travelling that day — would love to chat another time!"
            />

            <div className="decline-character-count">
              {message.length} / 300
            </div>
          </div>

          {/* BOOKING LINK OPTION */}

          <label className="decline-booking-link">
            <input
              type="checkbox"
              checked={sendBookingLink}
              onChange={(event) =>
                setSendBookingLink(event.target.checked)
              }
            />

            <span className="decline-checkbox-content">
              <strong>
                Send my booking link so{" "}
                {booking.name.split(" ")[0]} can pick another time
              </strong>

              <small>
                They’ll see your open times for the next 30 days.
              </small>
            </span>
          </label>

          {/* REFUND INFORMATION */}

          <div className="decline-refund-info">
            <span>▤</span>

            <p>
              {booking.name.split(" ")[0]} gets their{" "}
              <strong>{booking.price}</strong> back automatically.
              The slot opens up for others.
            </p>
          </div>

          {/* ACTIONS */}

          <div className="decline-modal-actions">
            <button
              className="decline-cancel-button"
              onClick={() => setDeclineModalOpen(false)}
            >
              Cancel
            </button>

            <button
              className="decline-confirm-button"
              onClick={handleConfirmDecline}
            >
              Decline request
            </button>
          </div>
        </div>
      ) : (
        /* NORMAL BOOKING DETAILS DRAWER */

        <aside
          className="booking-details-drawer"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="drawer-header">
            <div className="drawer-customer-avatar">
              {booking.avatar}
            </div>

            <div className="drawer-customer-info">
              <h2>{booking.name}</h2>

              <p>
                {booking.username}
                {booking.fanSince &&
                  ` · Fan since ${booking.fanSince}`}
              </p>

              <div className="drawer-badges">
                <span className="first-time-badge">
                  {booking.previousBookings
                    ? `Booked ${booking.previousBookings} times before`
                    : "First-time booking"}
                </span>

                {booking.status === "pending" && (
                  <span className="drawer-deadline">
                    ◷ Respond in {booking.responseDeadline || "22h"}
                  </span>
                )}
              </div>
            </div>

            <button
              className="drawer-close"
              onClick={onClose}
            >
              ×
            </button>
          </div>

          <div className="drawer-divider" />

          <div className="drawer-information">
            <div className="drawer-info-item">
              <span className="drawer-info-icon">▣</span>

              <div>
                <small>Call</small>
                <strong>
                  {booking.type} call · {booking.duration}
                </strong>
              </div>
            </div>

            <div className="drawer-info-item">
              <span className="drawer-info-icon">▦</span>

              <div>
                <small>When</small>

                <strong>
                  {booking.date} · {booking.time} IST
                </strong>

                {booking.status === "pending" && (
                  <small className="drawer-extra">
                    1 other request for this time — the first
                    one you accept gets the slot.
                  </small>
                )}
              </div>
            </div>

            <div className="drawer-info-item">
              <span className="drawer-info-icon">▤</span>

              <div>
                <small>Payment</small>

                <strong>{booking.price} paid</strong>

                <small className="drawer-extra">
                  Held safely until you accept. Refunded to
                  the customer automatically if you decline.
                </small>
              </div>
            </div>
          </div>

          {booking.message && (
            <div className="drawer-message">
              <small>
                Message from {booking.name.split(" ")[0]}
              </small>

              <p>"{booking.message}"</p>
            </div>
          )}

          <div className="drawer-footer">
            {booking.status === "pending" ? (
              <>
                <button
                  className="drawer-decline-button"
                  onClick={() => setDeclineModalOpen(true)}
                >
                  Decline
                </button>

                <button
                  className="drawer-accept-button"
                  onClick={() => onAccept(booking.id)}
                >
                  Accept
                </button>
              </>
            ) : (
              <button
                className="drawer-done-button"
                onClick={onClose}
              >
                Done
              </button>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
