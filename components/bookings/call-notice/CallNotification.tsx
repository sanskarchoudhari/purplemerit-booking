
"use client";

import { useEffect, useState } from "react";
import { useCall } from "./CallProvider";
import "./CallNotification.css";

export default function CallNotification() {
  const {
    call,
    phase,
    elapsedMinutes,
    countdown,
    lobbyOpen,
    inCall,
    openLobby,
    closeLobby,
    enterCall,
    leaveCall,
  } = useCall();

  const [notificationVisible, setNotificationVisible] =
    useState(true);

  // Show notification again when the call phase changes.
  useEffect(() => {
    setNotificationVisible(true);
  }, [phase]);

  const dismissNotification = () => {
    setNotificationVisible(false);
  };

  const isLive = phase === "live";
  const isJoinable = phase === "joinable";

  // Only show notification when joining is available
  // or when the call is live.
  const showNotification =
    notificationVisible && (isJoinable || isLive);

  return (
    <>
      {/* FLOATING CALL NOTIFICATION */}

      {showNotification && (
        <div
          className={`call-notification ${
            isLive ? "call-notification-live" : ""
          }`}
        >
          <div className="call-notification-top">

            <div className="call-notification-avatar">
              {call.customerInitial}
            </div>

            <div className="call-notification-info">

              {isLive ? (
                <span className="call-notification-label live-label">
                  ● LIVE NOW
                </span>
              ) : (
                <span className="call-notification-label upcoming-label">
                  UPCOMING CALL
                </span>
              )}

              <strong>
                {isLive
                  ? `${call.customerName} is waiting — your call has started`
                  : `Your call with ${call.customerName} is coming up`}
              </strong>

              <small>
                {call.customerName} · {call.callType} ·{" "}
                {call.durationMinutes} min
              </small>

              {isLive && (
                <small className="call-elapsed">
                  Started {elapsedMinutes} min ago
                </small>
              )}

            </div>

            <button
              className="call-notification-close"
              onClick={dismissNotification}
              aria-label="Dismiss notification"
            >
              ×
            </button>

          </div>

          {/* NOTIFICATION ACTIONS */}

          <div className="call-notification-actions">

            {isJoinable ? (
              <button
                className="call-join-button"
                onClick={openLobby}
              >
                ▣ Open lobby
              </button>
            ) : (
              <button
                className="call-join-button"
                onClick={enterCall}
              >
                ▣ Join now
              </button>
            )}

          </div>

          {/* NOTIFICATION MESSAGE */}

          {isJoinable && (
            <p className="call-waiting-message">
              Your call starts in {countdown}.
              You can join the lobby now.
            </p>
          )}

          {isLive && (
            <p className="call-waiting-message">
              {call.customerName} is waiting for you.
            </p>
          )}

        </div>
      )}

      {/* FRONTEND CALL LOBBY */}

      {lobbyOpen && (
        <div className="call-lobby-overlay">

          <div className="call-lobby">

            <button
              className="lobby-close"
              onClick={closeLobby}
              aria-label="Close lobby"
            >
              ×
            </button>

            <div className="lobby-icon">
              ▣
            </div>

            <span className="lobby-status">
              {isLive ? "LIVE CALL" : "CALL LOBBY"}
            </span>

            <h2>
              {isLive
                ? "Your call has started"
                : "You're in the call lobby"}
            </h2>

            <div className="lobby-person">

              <div className="lobby-avatar">
                {call.customerInitial}
              </div>

              <strong>
                {call.customerName}
              </strong>

              <small>
                {call.callType} · {call.durationMinutes} minutes
              </small>

            </div>

            <p>
              {isLive
                ? "Your frontend call session is ready."
                : "Check your camera and microphone. Waiting for the scheduled call to start."}
            </p>

            {/* CALL ACTION */}

            {isLive && !inCall ? (
              <button
                className="call-join-button"
                onClick={enterCall}
              >
                Join call
              </button>
            ) : inCall ? (
              <button
                className="lobby-leave-button"
                onClick={leaveCall}
              >
                Leave call
              </button>
            ) : (
              <button
                className="lobby-leave-button"
                onClick={closeLobby}
              >
                Leave lobby
              </button>
            )}

          </div>

        </div>
      )}

    </>
  );
}
