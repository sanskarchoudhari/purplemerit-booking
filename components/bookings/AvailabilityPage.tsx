
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent,
} from "react";
import { useRouter } from "next/navigation";
import "./availability.css";

type Day = {
  name: string;
  enabled: boolean;
  slots: string[];
};

type UnavailableDay = {
  date: string;
  month: string;
  title: string;
  iso: string;
};

type Tab = "availability" | "pricing";
type ModalKind = "leave" | "tab" | "unavailable" | null;
type EditingSlot = { day: number; slot: number };
type TimeField = "start" | "end";

const STORAGE_KEY = "creator-availability";

const initialDays: Day[] = [
  {
    name: "Monday",
    enabled: true,
    slots: ["10:00 AM – 1:00 PM", "3:00 PM – 6:00 PM"],
  },
  {
    name: "Tuesday",
    enabled: true,
    slots: ["10:00 AM – 1:00 PM", "2:00 PM – 6:00 PM"],
  },
  {
    name: "Wednesday",
    enabled: true,
    slots: ["10:00 AM – 6:00 PM"],
  },
  {
    name: "Thursday",
    enabled: true,
    slots: ["11:00 AM – 1:00 PM", "2:00 PM – 6:00 PM"],
  },
  {
    name: "Friday",
    enabled: true,
    slots: ["10:00 AM – 4:00 PM"],
  },
  {
    name: "Saturday",
    enabled: true,
    slots: ["11:00 AM – 2:00 PM"],
  },
  {
    name: "Sunday",
    enabled: false,
    slots: [],
  },
];

const defaultUnavailable: UnavailableDay[] = [
  {
    date: "15–18",
    month: "OCT",
    title: "Travelling",
    iso: "2026-10-15",
  },
];

const menuGroups = [
  {
    title: "OVERVIEW",
    items: [
      ["⌂", "Home"],
      ["▦", "Bookings"],
      ["◉", "Messages"],
      ["▥", "Analytics"],
    ],
  },
  {
    title: "MAIN",
    items: [
      ["♧", "Brands & Work"],
      ["ϟ", "DM Automation"],
      ["▧", "Scheduling Posts"],
    ],
  },
  {
    title: "MORE",
    items: [
      ["▱", "Wallet & Earnings"],
      ["◫", "Learn & Earn"],
    ],
  },
];

const timeOptions = Array.from({ length: 48 }, (_, index) => {
  const totalMinutes = index * 30;
  const hour24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const suffix = hour24 < 12 ? "AM" : "PM";
  const hour12 = hour24 % 12 || 12;

  return `${hour12}:${String(minutes).padStart(2, "0")} ${suffix}`;
});

const timeToMinutes = (time: string) => {
  const match = time.match(/^(\d{1,2}):(\d{2}) (AM|PM)$/);

  if (!match) return -1;

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const suffix = match[3];

  if (suffix === "AM" && hour === 12) hour = 0;
  if (suffix === "PM" && hour !== 12) hour += 12;

  return hour * 60 + minute;
};

const parseSlot = (slot: string) => {
  const parts = slot.split(" – ");

  return {
    start: parts[0] ?? "",
    end: parts[1] ?? "",
  };
};

const sameHours = (a: Day, b: Day) =>
  a.enabled === b.enabled &&
  JSON.stringify(a.slots) === JSON.stringify(b.slots);

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  }).toUpperCase();

const toLocalISO = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

type AvailabilitySettings = {
  days: Day[];
  timezone: string;
  unavailableDays: UnavailableDay[];
  breakTime: string;
  notice: string;
  bookAhead: string;
  barterEnabled: boolean;
};

const defaultSettings: AvailabilitySettings = {
  days: initialDays,
  timezone: "Asia/Kolkata (IST)",
  unavailableDays: defaultUnavailable,
  breakTime: "15 min",
  notice: "24 hours",
  bookAhead: "30 days ahead",
  barterEnabled: true,
};

function normalizeSettings(data: Partial<AvailabilitySettings>): AvailabilitySettings {
  return {
    days: Array.isArray(data.days) ? data.days : defaultSettings.days,
    timezone: data.timezone ?? defaultSettings.timezone,
    unavailableDays: Array.isArray(data.unavailableDays)
      ? data.unavailableDays
      : defaultSettings.unavailableDays,
    breakTime: data.breakTime ?? defaultSettings.breakTime,
    notice: data.notice ?? defaultSettings.notice,
    bookAhead: data.bookAhead ?? defaultSettings.bookAhead,
    barterEnabled:
      typeof data.barterEnabled === "boolean"
        ? data.barterEnabled
        : defaultSettings.barterEnabled,
  };
}

function TimePicker({
  value,
  options,
  disabledReason,
  onChange,
  label,
}: {
  value: string;
  options: string[];
  disabledReason: (option: string) => string | null;
  onChange: (value: string) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="custom-time-picker">
      <button
        type="button"
        className={`custom-time-trigger ${open ? "time-picker-open" : ""}`}
        onClick={() => setOpen((previous) => !previous)}
        aria-label={label}
        aria-expanded={open}
      >
        <span>{value}</span>
        <span className="time-picker-chevron">⌄</span>
      </button>

      {open && (
        <>
          <button
            className="time-picker-dismiss"
            aria-label="Close time options"
            onClick={() => setOpen(false)}
          />

          <div className="time-picker-menu">
            {options.map((option) => {
              const reason = disabledReason(option);
              const selected = option === value;

              return (
                <button
                  type="button"
                  key={option}
                  disabled={Boolean(reason)}
                  className={[
                    "time-picker-option",
                    selected ? "selected-time" : "",
                    reason ? "disabled-time" : "",
                  ].join(" ")}
                  onClick={() => {
                    if (reason) return;

                    onChange(option);
                    setOpen(false);
                  }}
                >
                  <span>{option}</span>

                  {reason ? (
                    <small>In use</small>
                  ) : selected ? (
                    <span className="time-option-check">✓</span>
                  ) : null}
                </button>
              );
            })}

            <div className="time-picker-footer">
              Times already in your hours are greyed out.
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function AvailabilityPage() {
  const router = useRouter();

  // --------------------------------------------------
  // AVAILABILITY SETTINGS
  // --------------------------------------------------

  const [days, setDays] = useState<Day[]>(initialDays);
  const [timezone, setTimezone] = useState(defaultSettings.timezone);
  const [unavailableDays, setUnavailableDays] =
    useState<UnavailableDay[]>(defaultUnavailable);

  const [breakTime, setBreakTime] = useState("15 min");
  const [notice, setNotice] = useState("24 hours");
  const [bookAhead, setBookAhead] = useState("30 days ahead");
  const [barterEnabled, setBarterEnabled] = useState(true);

  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);

  const [showTimezone, setShowTimezone] = useState(false);

  // --------------------------------------------------
  // TABS AND UNSAVED CHANGES
  // --------------------------------------------------

  const [activeTab, setActiveTab] = useState<Tab>("availability");
  const [pendingTab, setPendingTab] = useState<Tab | null>(null);
  const [modal, setModal] = useState<ModalKind>(null);
  const [pendingNavigation, setPendingNavigation] =
    useState<(() => void) | null>(null);

  const snapshot = useMemo(
    () =>
      JSON.stringify({
        days,
        timezone,
        unavailableDays,
        breakTime,
        notice,
        bookAhead,
        barterEnabled,
      }),
    [
      days,
      timezone,
      unavailableDays,
      breakTime,
      notice,
      bookAhead,
      barterEnabled,
    ]
  );

  const isDirty = isLoaded && snapshot !== savedSnapshot;
  const hasUnsavedChanges = isDirty;

  // --------------------------------------------------
  // COPY HOURS
  // --------------------------------------------------

  const [copySource, setCopySource] = useState<number | null>(null);
  const [copyTargets, setCopyTargets] = useState<number[]>([]);
  const [copyPosition, setCopyPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  // --------------------------------------------------
  // INLINE TIME EDITOR
  // --------------------------------------------------

  const [editingSlot, setEditingSlot] = useState<EditingSlot | null>(null);
  const [draftStart, setDraftStart] = useState("10:00 AM");
  const [draftEnd, setDraftEnd] = useState("1:00 PM");

  // --------------------------------------------------
  // UNAVAILABLE DAYS CALENDAR
  // --------------------------------------------------

  const [calendarMonth, setCalendarMonth] = useState<Date>(
  new Date(2000, 0, 1)
);

  const [rangeStart, setRangeStart] = useState<Date | null>(null);
  const [rangeEnd, setRangeEnd] = useState<Date | null>(null);
  const [unavailableNote, setUnavailableNote] = useState("");

  const bookedCallWarning = [
    {
      name: "Ananya Rao",
      date: "Wed, Oct 21 · 6:00 PM",
      type: "Voice",
    },
    {
      name: "Mamaearth",
      date: "Thu, Oct 22 · 2:00 PM",
      type: "Video",
    },
  ];

  // --------------------------------------------------
  // INITIAL LOAD
  // --------------------------------------------------

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      const settings = stored
        ? normalizeSettings(JSON.parse(stored))
        : defaultSettings;

      setDays(settings.days);
      setTimezone(settings.timezone);
      setUnavailableDays(settings.unavailableDays);
      setBreakTime(settings.breakTime);
      setNotice(settings.notice);
      setBookAhead(settings.bookAhead);
      setBarterEnabled(settings.barterEnabled);

      setSavedSnapshot(JSON.stringify(settings));
    } catch (error) {
      console.error("Unable to load availability:", error);
      setSavedSnapshot(JSON.stringify(defaultSettings));
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const markChanged = useCallback(() => {
    setShowSavedToast(false);
  }, []);

  // --------------------------------------------------
  // SAVE SETTINGS
  // --------------------------------------------------

  const persist = async () => {
    if (isSaving) return false;

    setIsSaving(true);
    setShowSavedToast(false);

    const settings: AvailabilitySettings = {
      days,
      timezone,
      unavailableDays,
      breakTime,
      notice,
      bookAhead,
      barterEnabled,
    };

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 500));

      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

      setSavedSnapshot(JSON.stringify(settings));
      setShowSavedToast(true);

      window.setTimeout(() => {
        setShowSavedToast(false);
      }, 4200);

      return true;
    } catch (error) {
      console.error("Unable to save availability:", error);
      window.alert("Unable to save availability. Please try again.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = () => {
    void persist();
  };

  // --------------------------------------------------
  // WEEKLY HOURS
  // --------------------------------------------------

  const toggleDay = (index: number) => {
    setDays((previous) =>
      previous.map((day, i) =>
        i === index
          ? { ...day, enabled: !day.enabled }
          : day
      )
    );

    setEditingSlot(null);
    markChanged();
  };

  const addSlot = (dayIndex: number) => {
    const newSlotIndex = days[dayIndex].slots.length;

    setDays((previous) =>
      previous.map((day, i) =>
        i === dayIndex
          ? {
              ...day,
              enabled: true,
              slots: [...day.slots, "10:00 AM – 1:00 PM"],
            }
          : day
      )
    );

    setDraftStart("10:00 AM");
    setDraftEnd("1:00 PM");
    setEditingSlot({ day: dayIndex, slot: newSlotIndex });

    markChanged();
  };

  const removeSlot = (dayIndex: number, slotIndex: number) => {
    setDays((previous) =>
      previous.map((day, i) =>
        i === dayIndex
          ? {
              ...day,
              slots: day.slots.filter((_, j) => j !== slotIndex),
            }
          : day
      )
    );

    setEditingSlot(null);
    markChanged();
  };

  const updateSlot = (
    dayIndex: number,
    slotIndex: number,
    value: string
  ) => {
    setDays((previous) =>
      previous.map((day, i) =>
        i === dayIndex
          ? {
              ...day,
              slots: day.slots.map((slot, j) =>
                j === slotIndex ? value : slot
              ),
            }
          : day
      )
    );

    markChanged();
  };

  // --------------------------------------------------
  // TIME PICKER VALIDATION
  // --------------------------------------------------

  const getTimeDisabledReason = (
    dayIndex: number,
    slotIndex: number,
    candidate: string,
    field: TimeField
  ): string | null => {
    const candidateMinutes = timeToMinutes(candidate);

    const startMinutes = timeToMinutes(
      field === "start" ? candidate : draftStart
    );

    const endMinutes = timeToMinutes(
      field === "end" ? candidate : draftEnd
    );

    if (candidateMinutes < 0) return "Invalid time";

    if (startMinutes >= endMinutes) {
      return "Invalid range";
    }

    const currentDay = days[dayIndex];

    const overlaps = currentDay.slots.some((slot, index) => {
      if (index === slotIndex) return false;

      const parsed = parseSlot(slot);
      const existingStart = timeToMinutes(parsed.start);
      const existingEnd = timeToMinutes(parsed.end);

      if (existingStart < 0 || existingEnd < 0) return false;

      return (
        startMinutes < existingEnd &&
        endMinutes > existingStart
      );
    });

    if (overlaps) return "In use";

    return null;
  };

  const startInlineEdit = (
    dayIndex: number,
    slotIndex: number
  ) => {
    const slot = days[dayIndex].slots[slotIndex];
    const parsed = parseSlot(slot);

    setDraftStart(parsed.start || "10:00 AM");
    setDraftEnd(parsed.end || "1:00 PM");

    setEditingSlot({ day: dayIndex, slot: slotIndex });
  };

  const saveInlineEdit = () => {
    if (!editingSlot) return;

    const start = timeToMinutes(draftStart);
    const end = timeToMinutes(draftEnd);

    if (start < 0 || end < 0 || end <= start) {
      window.alert("Please select a valid start and end time.");
      return;
    }

    const reason = getTimeDisabledReason(
      editingSlot.day,
      editingSlot.slot,
      draftEnd,
      "end"
    );

    if (reason) {
      window.alert("This time overlaps another availability slot.");
      return;
    }

    const nextSlot = `${draftStart} – ${draftEnd}`;

    updateSlot(
      editingSlot.day,
      editingSlot.slot,
      nextSlot
    );

    setEditingSlot(null);
  };

  const cancelInlineEdit = () => {
    setEditingSlot(null);
  };

  // --------------------------------------------------
  // COPY HOURS POPOVER
  // --------------------------------------------------

  const openCopyPopover = (
    index: number,
    event: MouseEvent<HTMLButtonElement>
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();

    const popoverWidth = 260;
    const left = Math.min(
      window.innerWidth - popoverWidth - 12,
      Math.max(12, rect.right - popoverWidth + window.scrollX)
    );

    setCopySource(index);
    setCopyTargets([]);

    setCopyPosition({
      top: rect.bottom + window.scrollY + 8,
      left,
    });
  };

  const applyCopyHours = () => {
    if (copySource === null || copyTargets.length === 0) return;

    const source = days[copySource];

    setDays((previous) =>
      previous.map((day, index) =>
        copyTargets.includes(index)
          ? {
              ...day,
              enabled: source.enabled,
              slots: [...source.slots],
            }
          : day
      )
    );

    setCopySource(null);
    setCopyTargets([]);
    setCopyPosition(null);
    setEditingSlot(null);

    markChanged();
  };

  const closeCopyPopover = () => {
    setCopySource(null);
    setCopyTargets([]);
    setCopyPosition(null);
  };

  // --------------------------------------------------
  // UNSAVED CHANGES AND NAVIGATION
  // --------------------------------------------------

  const requestNavigation = (action: () => void) => {
    if (hasUnsavedChanges) {
      setPendingNavigation(() => action);
      setModal("leave");
    } else {
      action();
    }
  };

  const requestTab = (tab: Tab) => {
    if (tab === activeTab) return;

    if (hasUnsavedChanges) {
      setPendingTab(tab);
      setModal("tab");
    } else {
      setActiveTab(tab);
    }
  };

  const discardAndContinue = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const settings = stored
        ? normalizeSettings(JSON.parse(stored))
        : defaultSettings;

      setDays(settings.days);
      setTimezone(settings.timezone);
      setUnavailableDays(settings.unavailableDays);
      setBreakTime(settings.breakTime);
      setNotice(settings.notice);
      setBookAhead(settings.bookAhead);
      setBarterEnabled(settings.barterEnabled);
      setSavedSnapshot(JSON.stringify(settings));
    } catch (error) {
      console.error("Unable to restore saved availability:", error);
    }

    setModal(null);
    setEditingSlot(null);

    if (pendingTab) {
      setActiveTab(pendingTab);
      setPendingTab(null);
    }

    if (pendingNavigation) {
      const navigation = pendingNavigation;
      setPendingNavigation(null);
      navigation();
    }
  };

  const saveAndContinue = async () => {
    const success = await persist();

    if (!success) return;

    setModal(null);
    setEditingSlot(null);

    if (pendingTab) {
      setActiveTab(pendingTab);
      setPendingTab(null);
    }

    if (pendingNavigation) {
      const navigation = pendingNavigation;
      setPendingNavigation(null);
      navigation();
    }
  };

  const keepEditing = () => {
    setModal(null);
    setPendingTab(null);
    setPendingNavigation(null);
  };

  // --------------------------------------------------
  // UNAVAILABLE DAYS
  // --------------------------------------------------

  const openUnavailableModal = () => {
    setRangeStart(null);
    setRangeEnd(null);
    setUnavailableNote("");
    setModal("unavailable");
  };

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const count = new Date(year, month + 1, 0).getDate();

    return [
      ...Array(firstDay).fill(null),
      ...Array.from(
        { length: count },
        (_, index) => new Date(year, month, index + 1)
      ),
    ];
  }, [calendarMonth]);

  const isDateUnavailable = (date: Date) => {
    const iso = toLocalISO(date);

    return unavailableDays.some((item) => {
      if (item.iso === iso) return true;

      // Support existing date ranges such as 15–18 OCT.
      const rangeMatch = item.date.match(/^(\d{1,2})[–-](\d{1,2})$/);

      if (!rangeMatch || !item.iso) return false;

      const startDay = Number(rangeMatch[1]);
      const endDay = Number(rangeMatch[2]);

      const startDate = new Date(`${item.iso}T12:00:00`);
      const endDate = new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        endDay
      );

      const currentDate = new Date(`${iso}T12:00:00`);

      return (
        currentDate >= startDate &&
        currentDate <= endDate &&
        currentDate.getMonth() === startDate.getMonth()
      );
    });
  };

  const chooseCalendarDate = (date: Date) => {
    if (isDateUnavailable(date)) return;

    if (!rangeStart || rangeEnd) {
      setRangeStart(date);
      setRangeEnd(null);
    } else if (date < rangeStart) {
      setRangeStart(date);
    } else {
      setRangeEnd(date);
    }
  };

  const addUnavailableRange = () => {
    if (!rangeStart) return;

    const end = rangeEnd ?? rangeStart;
    const additions: UnavailableDay[] = [];

    const cursor = new Date(rangeStart);
    cursor.setHours(12, 0, 0, 0);

    const finalDate = new Date(end);
    finalDate.setHours(12, 0, 0, 0);

    while (cursor <= finalDate) {
      const iso = toLocalISO(cursor);

      if (!isDateUnavailable(cursor)) {
        additions.push({
          date: formatDate(cursor),
          month: cursor
            .toLocaleDateString("en-IN", { month: "short" })
            .toUpperCase(),
          title: unavailableNote.trim() || "Unavailable",
          iso,
        });
      }

      cursor.setDate(cursor.getDate() + 1);
    }

    setUnavailableDays((previous) => [
      ...previous,
      ...additions,
    ]);

    markChanged();
    setModal(null);
  };

  const rangeLabel = rangeStart
    ? `${rangeStart.toLocaleDateString("en-IN", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })}${
        rangeEnd
          ? ` – ${rangeEnd.toLocaleDateString("en-IN", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}`
          : ""
      }`
    : "Select dates on the calendar";

  const selectedRangeDays =
    rangeStart && rangeEnd
      ? Math.round(
          (rangeEnd.getTime() - rangeStart.getTime()) / 86400000
        ) + 1
      : rangeStart
        ? 1
        : 0;

  // --------------------------------------------------
  // REMOVE UNAVAILABLE DAY
  // --------------------------------------------------

  const removeUnavailableDay = (index: number) => {
    setUnavailableDays((previous) =>
      previous.filter((_, i) => i !== index)
    );

    markChanged();
  };

  // --------------------------------------------------
  // RESET BOOKING RULES
  // --------------------------------------------------

  const resetRules = () => {
    setBreakTime("15 min");
    setNotice("24 hours");
    setBookAhead("30 days ahead");
    markChanged();
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="availability-page-content">

      {/* MAIN CONTENT */}

      <main className="availability-main">

        {/* HEADER */}
        

        <header className="availability-header">
          <button
            className="availability-back"
            onClick={() =>
              requestNavigation(() =>
                router.push("/dashboard/bookings")
              )
            }
          >
            ← <span>Bookings</span>
          </button>

          <div className="availability-heading-row">
            <div>
              <h1>Availability &amp; pricing</h1>
              <p>
                Set when people can book you, and what your calls cost.
              </p>
            </div>

            <div className="header-actions">
              <div className="timezone-wrapper">
                <button
                  className="timezone-button"
                  onClick={() =>
                    setShowTimezone((previous) => !previous)
                  }
                >
                  ◎ {timezone}
                  <span>⌄</span>
                </button>

                {showTimezone && (
                  <div className="timezone-menu">
                    {[
                      "Asia/Kolkata (IST)",
                      "Asia/Dubai (GST)",
                      "Europe/London (GMT)",
                      "America/New_York (EST)",
                      "America/Los_Angeles (PST)",
                    ].map((zone) => (
                      <button
                        key={zone}
                        onClick={() => {
                          setTimezone(zone);
                          setShowTimezone(false);
                          markChanged();
                        }}
                      >
                        {zone}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                className={`save-availability ${
                  isSaving ? "saving" : ""
                }`}
                onClick={handleSave}
                disabled={isSaving || !isLoaded}
              >
                {isSaving ? (
                  <>
                    <span className="save-spinner" />
                    Saving...
                  </>
                ) : (
                  "Save availability"
                )}
              </button>
            </div>
          </div>

          {/* TABS */}

          {/*<div className="availability-tabs">
            <button
              className={
                activeTab === "availability" ? "active" : ""
              }
              onClick={() => requestTab("availability")}
            >
              ▦ Availability
            </button>

            <button
              className={activeTab === "pricing" ? "active" : ""}
              onClick={() => requestTab("pricing")}
            >
              ◷ Pricing
            </button>
          </div>*/}
        </header>

        {/* SAVE TOAST */}

        {showSavedToast && (
          <div className="availability-toast">
            <span>✓</span>
            Availability saved · Your booked calls stay as they are.
          </div>
        )}

        {/* AVAILABILITY TAB */}

        {activeTab === "availability" ? (
          <div className="availability-grid">

            {/* WEEKLY HOURS */}

            <section className="availability-card weekly-card">
              <div className="card-heading">
                <h2>Weekly hours</h2>

                <p>
                  Set when you're free. Fans and brands book from
                  these hours — you approve every request. Brand
                  calls follow your AI agent's hours while he's on.
                </p>
              </div>

              <div className="weekly-days">
                {days.map((day, dayIndex) => (
                  <div
                    className={`day-row ${
                      !day.enabled ? "day-disabled" : ""
                    }`}
                    key={day.name}
                  >
                    {/* ENABLE DAY */}

                    <label className="day-checkbox">
                      <input
                        type="checkbox"
                        checked={day.enabled}
                        onChange={() => toggleDay(dayIndex)}
                      />

                      <span className="custom-checkbox">
                        {day.enabled ? "✓" : ""}
                      </span>
                    </label>

                    <strong className="day-name">
                      {day.name}
                    </strong>

                    {/* TIME SLOTS */}

                    <div className="day-slots">
                      {day.enabled ? (
                        <>
                          {day.slots.map((slot, slotIndex) => {
                            const isEditing =
                              editingSlot?.day === dayIndex &&
                              editingSlot?.slot === slotIndex;

                            return (
                              <div
                                className={`time-slot ${
                                  isEditing ? "time-slot-editing" : ""
                                }`}
                                key={slotIndex}
                              >
                                {isEditing ? (
                                  <div className="inline-time-editor">

                                    <TimePicker
                                      value={draftStart}
                                      options={timeOptions}
                                      label={`Start time for ${day.name}`}
                                      disabledReason={(option) =>
                                        getTimeDisabledReason(
                                          dayIndex,
                                          slotIndex,
                                          option,
                                          "start"
                                        )
                                      }
                                      onChange={setDraftStart}
                                    />

                                    <span className="time-separator">
                                      –
                                    </span>

                                    <TimePicker
                                      value={draftEnd}
                                      options={timeOptions}
                                      label={`End time for ${day.name}`}
                                      disabledReason={(option) =>
                                        getTimeDisabledReason(
                                          dayIndex,
                                          slotIndex,
                                          option,
                                          "end"
                                        )
                                      }
                                      onChange={setDraftEnd}
                                    />

                                    {/* SAVE BUTTON */}

                                    <button
                                      className="time-confirm-button"
                                      onClick={saveInlineEdit}
                                      aria-label="Save hours"
                                      title="Save hours"
                                    >
                                      ✓
                                    </button>

                                    {/* CANCEL BUTTON */}

                                    <button
                                      className="time-cancel-button"
                                      onClick={cancelInlineEdit}
                                      aria-label="Cancel editing"
                                      title="Cancel editing"
                                    >
                                      ×
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      className="time-slot-value"
                                      onClick={() =>
                                        startInlineEdit(
                                          dayIndex,
                                          slotIndex
                                        )
                                      }
                                    >
                                      {slot}
                                    </button>

                                    <button
                                      className="remove-slot"
                                      onClick={() =>
                                        removeSlot(
                                          dayIndex,
                                          slotIndex
                                        )
                                      }
                                      aria-label="Remove time slot"
                                      title="Remove time slot"
                                    >
                                      ×
                                    </button>
                                  </>
                                )}
                              </div>
                            );
                          })}

                          {/* ADD HOURS */}

                          <button
                            className="add-slot"
                            onClick={() => addSlot(dayIndex)}
                            aria-label={`Add hours for ${day.name}`}
                            title="Add hours"
                          >
                            +
                          </button>
                        </>
                      ) : (
                        <span className="unavailable-label">
                          Unavailable
                        </span>
                      )}
                    </div>

                    {/* COPY DAY */}

                    <button
                      className="copy-day"
                      onClick={(event) =>
                        openCopyPopover(dayIndex, event)
                      }
                    >
                      Copy
                    </button>
                  </div>
                ))}
              </div>

              <div className="availability-note">
                <span>♧</span>

                <p>
                  Changes to your hours only apply to new bookings —
                  calls already booked won't change. Every request
                  needs your approval, and unanswered requests
                  expire after 48h or 2h before the call.
                </p>
              </div>
            </section>

            {/* RIGHT COLUMN */}

            <div className="availability-right">

              {/* UNAVAILABLE DAYS */}

              <section className="availability-card unavailable-card">
                <h2>Unavailable days</h2>

                <p>
                  No one can book you on these days. If your AI
                  agent is on, it still takes brand calls.
                </p>

                <div className="unavailable-list">
                  {unavailableDays.map((item, index) => (
                    <div
                      className="unavailable-item"
                      key={`${item.iso}-${index}`}
                    >
                      <div className="unavailable-date">
                        <small>{item.month}</small>
                        <strong>{item.date}</strong>
                      </div>

                      <div className="unavailable-description">
                        <strong>{item.title}</strong>
                        <small>Unavailable all day</small>
                      </div>

                      <button
                        onClick={() =>
                          removeUnavailableDay(index)
                        }
                        aria-label="Remove unavailable day"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  className="add-unavailable-button"
                  onClick={openUnavailableModal}
                >
                  Add unavailable days
                </button>
              </section>

              {/* BOOKING RULES */}

              <section className="availability-card rules-card">
                <h2>Booking rules</h2>

                <p>
                  Recommended settings — most creators keep these.
                </p>

                <div className="rule-row">
                  <span>Break between calls</span>

                  <select
                    value={breakTime}
                    onChange={(event) => {
                      setBreakTime(event.target.value);
                      markChanged();
                    }}
                  >
                    {[
                      "0 min",
                      "5 min",
                      "10 min",
                      "15 min",
                      "30 min",
                      "60 min",
                    ].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </div>

                <div className="rule-row">
                  <span>Notice before a booking</span>

                  <select
                    value={notice}
                    onChange={(event) => {
                      setNotice(event.target.value);
                      markChanged();
                    }}
                  >
                    {[
                      "1 hour",
                      "2 hours",
                      "6 hours",
                      "12 hours",
                      "24 hours",
                      "48 hours",
                    ].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </div>

                <div className="rule-row">
                  <span>Book up to</span>

                  <select
                    value={bookAhead}
                    onChange={(event) => {
                      setBookAhead(event.target.value);
                      markChanged();
                    }}
                  >
                    {[
                      "7 days ahead",
                      "14 days ahead",
                      "30 days ahead",
                      "60 days ahead",
                      "90 days ahead",
                    ].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </div>

                <button
                  className="reset-rules"
                  onClick={resetRules}
                >
                  Reset to recommended
                </button>
              </section>

              {/* BARTER COLLABORATIONS */}

              <section className="availability-card barter-card">
                <h2>Barter collaborations</h2>

                <p>
                  Whether brands can offer you a product-exchange
                  deal instead of a paid one — based on your
                  Instagram follower count.
                </p>

                <label className="barter-toggle">
                  <input
                    type="checkbox"
                    checked={barterEnabled}
                    onChange={(event) => {
                      setBarterEnabled(event.target.checked);
                      markChanged();
                    }}
                  />

                  <span className="toggle-track" />

                  <strong>
                    Available to you — under 10,000 Instagram
                    followers
                  </strong>
                </label>

                <p className="barter-description">
                  {barterEnabled
                    ? "AI never takes a barter call, even if your AI agent is on. You'll handle those yourself."
                    : "Barter collaborations are currently turned off."}
                </p>
              </section>
            </div>
          </div>
        ) : (
          /* PRICING TAB */

          <section className="availability-card pricing-placeholder">
            <h2>Pricing</h2>

            <p>
              Set the prices fans and brands pay for your calls.
            </p>

            <p className="muted">
              Your pricing settings can be configured here.
            </p>
          </section>
        )}

        {/* BOOKING LINK */}

        <div className="booking-link-bar">
          <span>◎</span>

          <div>
            <small>Your booking page</small>
            <strong>creator.link/aisha</strong>
          </div>

          <button
            onClick={() =>
              navigator.clipboard?.writeText(
                window.location.origin + "/book/aisha"
              )
            }
          >
            Copy
          </button>

          <button
            className="open-booking"
            onClick={() =>
              window.open("/book/aisha", "_blank")
            }
          >
            ↗ Open
          </button>
        </div>
      </main>

      {/* ------------------------------------------------
          COPY HOURS POPOVER
      ------------------------------------------------ */}

      {copySource !== null && copyPosition && (
        <>
          <button
            className="popover-dismiss"
            onClick={closeCopyPopover}
            aria-label="Close copy hours popover"
          />

          <div
            className="copy-hours-popover"
            style={{
              top: copyPosition.top,
              left: copyPosition.left,
            }}
          >
            <strong>
              Copy {days[copySource].name}'s hours to
            </strong>

            <p>
              {days[copySource].slots.join(", ") || "Unavailable"}
            </p>

            <div className="copy-target-list">
              {days.map((day, index) => {
                if (index === copySource) return null;

                const matches = sameHours(
                  days[copySource],
                  day
                );

                return (
                  <label
                    key={day.name}
                    className={
                      matches ? "already-matched" : ""
                    }
                  >
                    <input
                      type="checkbox"
                      disabled={matches}
                      checked={
                        matches || copyTargets.includes(index)
                      }
                      onChange={(event) => {
                        setCopyTargets((previous) =>
                          event.target.checked
                            ? [...previous, index]
                            : previous.filter(
                                (item) => item !== index
                              )
                        );
                      }}
                    />

                    <span>{day.name}</span>

                    <small>
                      {matches
                        ? "Already matches"
                        : !day.enabled
                          ? "Turns it on"
                          : ""}
                    </small>
                  </label>
                );
              })}
            </div>

            <p className="copy-footnote">
              Replaces the hours on the days you pick.
            </p>

            <div className="popover-actions">
              <button onClick={closeCopyPopover}>
                Cancel
              </button>

              <button
                className="dark-action"
                disabled={copyTargets.length === 0}
                onClick={applyCopyHours}
              >
                {copyTargets.length > 0
                  ? `Copy to ${copyTargets.length} day${
                      copyTargets.length > 1 ? "s" : ""
                    }`
                  : "Copy again"}
              </button>
            </div>
          </div>
        </>
      )}

      {/* ------------------------------------------------
          UNSAVED CHANGES / UNAVAILABLE MODALS
      ------------------------------------------------ */}

      {modal && (
        <div
          className="availability-modal-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              modal !== "unavailable"
            ) {
              keepEditing();
            }
          }}
        >
          {/* LEAVING PAGE */}

          {modal === "leave" && (
            <div
              className="availability-confirm-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="leave-modal-title"
            >
              <button
                className="modal-close"
                onClick={keepEditing}
                aria-label="Close"
              >
                ×
              </button>

              <div className="modal-icon">!</div>

              <h2 id="leave-modal-title">
                Unsaved changes
              </h2>

              <p>
                You have made changes to your availability.
                If you leave this page without saving, your
                changes will be lost.
              </p>

              <div className="confirm-actions">
                <button onClick={discardAndContinue}>
                  Discard changes
                </button>

                <button
                  className="dark-action"
                  onClick={saveAndContinue}
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save and leave"}
                </button>
              </div>

              <button
                className="text-action"
                onClick={keepEditing}
              >
                Keep editing
              </button>
            </div>
          )}

          {/* SWITCHING TABS */}

          {modal === "tab" && (
            <div
              className="availability-confirm-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="tab-modal-title"
            >
              <button
                className="modal-close"
                onClick={keepEditing}
                aria-label="Close"
              >
                ×
              </button>

              <div className="modal-icon">!</div>

              <h2 id="tab-modal-title">
                Unsaved changes
              </h2>

              <p>
                You changed your availability. Save your changes
                before switching to{" "}
                <strong>
                  {pendingTab === "pricing"
                    ? "Pricing"
                    : "Availability"}
                </strong>
                , or your changes will be lost.
              </p>

              <div className="confirm-actions">
                <button onClick={discardAndContinue}>
                  Discard changes
                </button>

                <button
                  className="dark-action"
                  onClick={saveAndContinue}
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save changes"}
                </button>
              </div>

              <button
                className="text-action"
                onClick={keepEditing}
              >
                Stay on Availability
              </button>
            </div>
          )}

          {/* ADD UNAVAILABLE DAYS */}

          {modal === "unavailable" && (
            <div
              className="unavailable-calendar-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="unavailable-modal-title"
            >
              <button
                className="modal-close"
                onClick={() => setModal(null)}
                aria-label="Close"
              >
                ×
              </button>

              <h2 id="unavailable-modal-title">
                Add unavailable days
              </h2>

              <p>
                Pick the days you're not available. No one can
                book you on these days.
              </p>

              {/* CALENDAR */}

              <div className="calendar-box">
                <div className="calendar-heading">
                  <button
                    onClick={() =>
                      setCalendarMonth(
                        new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth() - 1,
                          1
                        )
                      )
                    }
                    aria-label="Previous month"
                  >
                    ‹
                  </button>

                  <strong>
                    {calendarMonth.toLocaleDateString(
                      "en-US",
                      {
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </strong>

                  <button
                    onClick={() =>
                      setCalendarMonth(
                        new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth() + 1,
                          1
                        )
                      )
                    }
                    aria-label="Next month"
                  >
                    ›
                  </button>
                </div>

                <div className="calendar-grid">
                  {[
                    "Su",
                    "Mo",
                    "Tu",
                    "We",
                    "Th",
                    "Fr",
                    "Sa",
                  ].map((day) => (
                    <span
                      className="calendar-weekday"
                      key={day}
                    >
                      {day}
                    </span>
                  ))}

                  {calendarDays.map((date, index) => {
                    if (!date) {
                      return <span key={`empty-${index}`} />;
                    }

                    const selectedStart =
                      rangeStart &&
                      toLocalISO(date) === toLocalISO(rangeStart);

                    const selectedEnd =
                      rangeEnd &&
                      toLocalISO(date) === toLocalISO(rangeEnd);

                    const inRange =
                      rangeStart &&
                      rangeEnd &&
                      date > rangeStart &&
                      date < rangeEnd;

                    const unavailable =
                      isDateUnavailable(date);

                    return (
                      <button
                        key={toLocalISO(date)}
                        className={[
                          selectedStart || selectedEnd
                            ? "selected"
                            : "",
                          inRange ? "in-range" : "",
                          unavailable ? "calendar-unavailable" : "",
                        ].join(" ")}
                        disabled={unavailable}
                        onClick={() =>
                          chooseCalendarDate(date)
                        }
                      >
                        {date.getDate()}
                      </button>
                    );
                  })}
                </div>

                <small className="calendar-existing">
                  {unavailableDays.length
                    ? `Existing unavailable dates: ${unavailableDays
                        .map((day) => `${day.month} ${day.date}`)
                        .join(", ")}`
                    : "No existing unavailable dates."}
                </small>
              </div>

              {/* SELECTED RANGE */}

              <div className="selected-range">
                ▦ &nbsp;{rangeLabel}

                {rangeStart && (
                  <span>
                    {" "}· {selectedRangeDays} day(s) unavailable
                  </span>
                )}
              </div>

              {/* OPTIONAL NOTE */}

              <label className="note-label">
                Note for yourself (optional)
              </label>

              <input
                className="unavailable-note-input"
                value={unavailableNote}
                onChange={(event) =>
                  setUnavailableNote(event.target.value)
                }
                placeholder="e.g. Goa shoot"
              />

              {/* BOOKED CALL WARNING */}

              {rangeStart && (
                <div className="booked-call-warning">
                  <strong>
                    ⚠ &nbsp;2 booked calls may fall on these days
                  </strong>

                  {bookedCallWarning.map((call) => (
                    <p key={call.name}>
                      <b>{call.name}</b>
                      <span>
                        {call.date} · {call.type}
                      </span>
                    </p>
                  ))}

                  <small>
                    These calls stay booked. If you can't make
                    one, cancel it from Upcoming — they'll get
                    your booking link to pick another time.
                  </small>
                </div>
              )}

              {/* ACTIONS */}

              <div className="calendar-modal-actions">
                <button onClick={() => setModal(null)}>
                  Cancel
                </button>

                <button
                  className="dark-action"
                  disabled={!rangeStart}
                  onClick={addUnavailableRange}
                >
                  Add unavailable days
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
