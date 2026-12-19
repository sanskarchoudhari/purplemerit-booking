
export type BookingCall = {
  id: string;
  customerName: string;
  customerInitial: string;
  dateLabel: string;
  timeLabel: string;
  startAt: string;
  durationMinutes: number;
  callType: "Video" | "Voice";
  price: number;
  lobbyUrl?: string;
};

export type CallStatus =
  | "upcoming"
  | "live"
  | "ended";
