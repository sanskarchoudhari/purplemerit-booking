
"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type CallPhase = "locked" | "joinable" | "live" | "ended";

type CallData = {
  bookingId: number;
  customerName: string;
  customerInitial: string;
  dateLabel: string;
  callType: string;
  durationMinutes: number;
  price: number;
  startAt: number;
};

type CallContextType = {
  call: CallData;
  phase: CallPhase;
  secondsUntilStart: number;
  elapsedMinutes: number;
  countdown: string;
  startTime: string;
  endTime: string;
  lobbyOpen: boolean;
  inCall: boolean;
  openLobby: () => void;
  closeLobby: () => void;
  enterCall: () => void;
  leaveCall: () => void;
  setDemoPhase: (phase: CallPhase) => void;
};

const CallContext = createContext<CallContextType | undefined>(
  undefined
);

export function CallProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Static initial values prevent prerendering errors.
  const [startAt, setStartAt] = useState<number | null>(null);
  const [now, setNow] = useState<number>(0);

  const [lobbyOpen, setLobbyOpen] = useState(false);
  const [inCall, setInCall] = useState(false);

  // Initialize the clock only after the component mounts.
  useEffect(() => {
    const currentTime = Date.now();

    const initialStart = currentTime + 135 * 60 * 1000;

    setNow(currentTime);
    setStartAt(initialStart);

    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const call: CallData = {
    bookingId: 3,
    customerName: "Kabir Singh",
    customerInitial: "K",
    dateLabel: "Today",
    callType: "Video",
    durationMinutes: 30,
    price: 1500,
    startAt: startAt ?? 0,
  };

  // Keep a stable demo countdown before initialization.
  const secondsUntilStart =
    startAt === null
      ? 135 * 60
      : Math.max(
          0,
          Math.floor((call.startAt - now) / 1000)
        );

  const elapsedSeconds = Math.max(
    0,
    Math.floor((now - call.startAt) / 1000)
  );

  const elapsedMinutes = Math.floor(elapsedSeconds / 60);

  // Determine call phase.
  const phase: CallPhase =
    startAt === null
      ? "locked"
      : now >= startAt + 30 * 60 * 1000
      ? "ended"
      : now >= startAt
      ? "live"
      : secondsUntilStart <= 10 * 60
      ? "joinable"
      : "locked";

  const countdown = `${Math.floor(secondsUntilStart / 3600)}h ${
    Math.floor((secondsUntilStart % 3600) / 60)
  }m`;

  const formatTime = (timestamp: number) =>
    new Date(timestamp).toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    });

  // Avoid formatting an invalid timestamp during prerendering.
  const startTime =
    startAt === null ? "--" : formatTime(call.startAt);

  const endTime =
    startAt === null
      ? "--"
      : formatTime(
          call.startAt + call.durationMinutes * 60 * 1000
        );

  // Open lobby only when joining is allowed.
  const openLobby = () => {
    if (phase === "joinable" || phase === "live") {
      setLobbyOpen(true);
    }
  };

  const closeLobby = () => {
    setLobbyOpen(false);
    setInCall(false);
  };

  // Enter actual frontend demo call state.
  const enterCall = () => {
    if (phase === "live") {
      setInCall(true);
    }
  };

  const leaveCall = () => {
    setInCall(false);
    setLobbyOpen(false);
  };

  // Development-only testing controls.
  const setDemoPhase = (nextPhase: CallPhase) => {
    const current = Date.now();

    if (nextPhase === "locked") {
      setStartAt(current + 135 * 60 * 1000);
    }

    if (nextPhase === "joinable") {
      setStartAt(current + 8 * 60 * 1000);
    }

    if (nextPhase === "live") {
      setStartAt(current - 2 * 60 * 1000);
    }

    if (nextPhase === "ended") {
      setStartAt(current - 31 * 60 * 1000);
    }

    setNow(current);
    setLobbyOpen(false);
    setInCall(false);
  };

  const value = useMemo(
    () => ({
      call,
      phase,
      secondsUntilStart,
      elapsedMinutes,
      countdown,
      startTime,
      endTime,
      lobbyOpen,
      inCall,
      openLobby,
      closeLobby,
      enterCall,
      leaveCall,
      setDemoPhase,
    }),
    [
      phase,
      secondsUntilStart,
      elapsedMinutes,
      countdown,
      startTime,
      endTime,
      lobbyOpen,
      inCall,
      startAt,
      now,
    ]
  );

  return (
    <CallContext.Provider value={value}>
      {children}
    </CallContext.Provider>
  );
}

export function useCall() {
  const context = useContext(CallContext);

  if (!context) {
    throw new Error(
      "useCall must be used inside CallProvider"
    );
  }

  return context;
}
