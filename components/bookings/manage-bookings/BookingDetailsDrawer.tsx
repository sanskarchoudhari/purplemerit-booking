
"use client";

import React, { useEffect } from "react";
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
};

export default function BookingDetailsDrawer({
  booking,
  onClose,
  onAccept,
  onDecline,
}: Props) {
  useEffect(() => {
    if (!booking) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [booking, onClose]);

  if (!booking) return null;

  const isPending = booking.status === "pending";

  return (
    <div
      className="booking-drawer-overlay"
      onClick={onClose}
    >
      <aside
        className="booking-details-drawer"
        onClick={(event) => event.stopPropagation()}
      >
        {/* HEADER */}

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

              {isPending && (
                <span className="drawer-deadline">
                  ◷ Respond in {booking.responseDeadline || "22h"}
                </span>
              )}
            </div>
          </div>

          <button
            className="drawer-close"
            onClick={onClose}
            aria-label="Close details"
          >
            ×
          </button>
        </div>

        <div className="drawer-divider" />

        {/* CALL INFORMATION */}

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
                  1 other request for this time — the first one
                  you accept gets the slot.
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
                Held safely until you accept. Refunded to the
                customer automatically if you decline.
              </small>
            </div>
          </div>

        </div>

        {/* CUSTOMER MESSAGE */}

        {booking.message && (
          <div className="drawer-message">
            <small>Message from {booking.name.split(" ")[0]}</small>

            <p>"{booking.message}"</p>
          </div>
        )}

        {/* FOOTER ACTIONS */}

        <div className="drawer-footer">
          {isPending ? (
            <>
              <button
                className="drawer-decline-button"
                onClick={() => onDecline(booking.id)}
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
    </div>
  );
}
