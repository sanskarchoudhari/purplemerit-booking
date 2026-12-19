
"use client";

import "./auth.css";
import PhotoCropper from "./PhotoCropper";
import { useRouter } from "next/navigation";

import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
    type KeyboardEvent,
} from "react";

type AuthStep =
    | "email"
    | "create-password"
    | "login-password"
    | "forgot-password"
    | "reset-password"
    | "mobile"
    | "otp"
    | "profile";

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const DEMO_OTP = "482916";
const DEMO_PASSWORD = "Creator@123";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function AuthModal({
    isOpen,
    onClose,
}: AuthModalProps) {
    const router = useRouter();

    // =====================================
    // AUTHENTICATION STATES
    // =====================================

    const [step, setStep] = useState<AuthStep>("email");
    const isWelcomeStep = step === "email" || step === "mobile";
    const isCompactPasswordStep =
        step === "create-password" || step === "login-password";

    const [profilePreviousStep, setProfilePreviousStep] =
        useState<AuthStep>("email");

    const [email, setEmail] = useState("");
    const [mobile, setMobile] = useState("");
    const [password, setPassword] = useState("");

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState("");

    const [isExistingUser, setIsExistingUser] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // =====================================
    // VALIDATION STATES
    // =====================================

    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [otpError, setOtpError] = useState("");
    const [mobileError, setMobileError] = useState("");
    const [profileError, setProfileError] = useState("");
    const [usernameError, setUsernameError] = useState("");

    // =====================================
    // OTP STATES
    // =====================================

    const [otp, setOtp] = useState("");

    const [otpDigits, setOtpDigits] = useState([
        "", "", "", "", "", "",
    ]);

    const [resendTimer, setResendTimer] = useState(30);

    const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

    // =====================================
    // PROFILE PHOTO STATES
    // =====================================

    const [photo, setPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState("");

    const [selectedImage, setSelectedImage] = useState("");
    const [showCropper, setShowCropper] = useState(false);

    const [uploadError, setUploadError] = useState("");
    const [uploadFailed, setUploadFailed] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // =====================================
    // RESET VALIDATION
    // =====================================

    const resetErrors = () => {
        setEmailError("");
        setPasswordError("");
        setOtpError("");
        setMobileError("");
        setProfileError("");
        setUsernameError("");
        setUploadError("");
    };

    // =====================================
    // CLEANUP IMAGE URLS
    // =====================================

    const releaseImageUrls = () => {
        if (photoPreview) {
            URL.revokeObjectURL(photoPreview);
        }

        if (selectedImage) {
            URL.revokeObjectURL(selectedImage);
        }
    };

    // =====================================
    // RESET MODAL
    // =====================================

    const resetModal = () => {
        releaseImageUrls();

        setStep("email");
        setProfilePreviousStep("email");

        setEmail("");
        setMobile("");
        setPassword("");
        setOtp("");

        setOtpDigits(["", "", "", "", "", ""]);

        setFirstName("");
        setLastName("");
        setUsername("");

        setIsExistingUser(false);

        setPhoto(null);
        setPhotoPreview("");

        setSelectedImage("");
        setShowCropper(false);

        setUploadError("");
        setUploadFailed(false);
        setIsUploading(false);

        setResendTimer(30);
        setShowPassword(false);

        resetErrors();
    };

    const closeModal = () => {
        resetModal();
        onClose();
    };

    // =====================================
    // ESCAPE KEY & BODY SCROLL
    // =====================================

    useEffect(() => {
        if (!isOpen) return;

        const handleEscape = (event: globalThis.KeyboardEvent) => {
            if (event.key === "Escape") {
                closeModal();
            }
        };

        window.addEventListener("keydown", handleEscape);

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            window.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen, onClose]);


    // =====================================
    // OTP TIMER
    // =====================================

    useEffect(() => {
        if (!isOpen || step !== "otp" || resendTimer <= 0) {
            return;
        }

        const timer = window.setTimeout(() => {
            setResendTimer((previous) => previous - 1);
        }, 1000);

        return () => window.clearTimeout(timer);
    }, [isOpen, step, resendTimer]);

    // =====================================
    // PHOTO PREVIEW CLEANUP
    // =====================================

    useEffect(() => {
        return () => {
            if (photoPreview) {
                URL.revokeObjectURL(photoPreview);
            }
        };
    }, [photoPreview]);

    // =====================================
    // BACK NAVIGATION
    // =====================================

    const handleGoBack = () => {
        resetErrors();

        switch (step) {
            case "create-password":
            case "login-password":
            case "mobile":
                setStep("email");
                break;

            case "forgot-password":
                setStep("login-password");
                break;

            case "reset-password":
                setStep("forgot-password");
                break;

            case "otp":
                setStep("mobile");
                break;

            case "profile":
                setStep(profilePreviousStep);
                break;

            default:
                break;
        }
    };

    // =====================================
    // EMAIL VALIDATION
    // =====================================

    const handleEmailContinue = (event: FormEvent) => {
        event.preventDefault();
        resetErrors();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {
            setEmailError("Please enter a valid email address.");
            return;
        }

        const normalizedEmail = email.trim().toLowerCase();

        setEmail(normalizedEmail);

        // Frontend demo account lookup
        const existing =
            normalizedEmail === "aanya@example.com";

        setIsExistingUser(existing);
        setPassword("");
        setShowPassword(false);

        setStep(
            existing ? "login-password" : "create-password"
        );
    };

    // =====================================
    // EDIT EMAIL
    // =====================================

    const editEmail = () => {
        resetErrors();
        setPassword("");
        setShowPassword(false);
        setStep("email");
    };

    // =====================================
    // PASSWORD VALIDATION
    // =====================================

    const handlePasswordSubmit = (event: FormEvent) => {
        event.preventDefault();
        resetErrors();

        if (step === "create-password") {
            const validPassword =
                /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/;

            if (!validPassword.test(password)) {
                setPasswordError(
                    "Password must be 8+ characters and include a letter, a number, and a symbol."
                );
                return;
            }

            setProfilePreviousStep("create-password");
            setStep("profile");
            return;
        }

        // Demo existing-account login
        if (password !== DEMO_PASSWORD) {
            setPasswordError(
                "Incorrect password. Try again or reset it."
            );
            return;
        }

        // Existing user login success
        closeModal();
        router.push("/dashboard/bookings");
    };

    // =====================================
    // FORGOT PASSWORD
    // =====================================

    const handleForgotPassword = () => {
        resetErrors();
        setStep("forgot-password");
    };

    const handleResendResetLink = () => {
        resetErrors();
        setStep("reset-password");
    };

    const handleSendResetLink = () => {
        resetErrors();

        // Demo: simulate sending reset link
        setStep("forgot-password");
    };

    const handleEditEmail = () => {
        resetErrors();
        setPassword("");
        setShowPassword(false);
        setStep("email");
    };

    const handleBackToLogin = () => {
        resetErrors();
        setPassword("");
        setStep("login-password");
    };

    // =====================================
    // MOBILE VALIDATION
    // =====================================

    const handleMobileSubmit = (event: FormEvent) => {
        event.preventDefault();
        resetErrors();

        const normalized = mobile.replace(/\D/g, "");

        if (!/^[6-9]\d{9}$/.test(normalized)) {
            setMobileError(
                "Please enter a valid 10-digit mobile number."
            );
            return;
        }

        setMobile(normalized);
        setOtp("");
        setOtpDigits(["", "", "", "", "", ""]);
        setResendTimer(30);

        setStep("otp");
    };

    // =====================================
    // OTP INPUT HANDLING
    // =====================================

    const handleOtpChange = (
        index: number,
        value: string
    ) => {
        const digit = value.replace(/\D/g, "").slice(-1);

        const updated = [...otpDigits];
        updated[index] = digit;

        setOtpDigits(updated);
        setOtp(updated.join(""));
        setOtpError("");

        if (digit && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (
        index: number,
        event: KeyboardEvent<HTMLInputElement>
    ) => {
        if (
            event.key === "Backspace" &&
            !otpDigits[index] &&
            index > 0
        ) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    const handleOtpSubmit = (event: FormEvent) => {
        event.preventDefault();

        const enteredOtp = otpDigits.join("");

        if (enteredOtp.length !== 6) {
            setOtpError(
                "Please enter the complete 6-digit code."
            );
            return;
        }

        if (enteredOtp !== DEMO_OTP) {
            setOtpError("That code didn't match. Try again.");
            return;
        }

        setOtpError("");

        // Successful mobile verification
        setProfilePreviousStep("otp");
        setStep("profile");
    };

    const resendOtp = () => {
        if (resendTimer > 0) return;

        setOtpDigits(["", "", "", "", "", ""]);
        setOtp("");
        setOtpError("");
        setResendTimer(30);

        otpRefs.current[0]?.focus();
    };

    // =====================================
    // PROFILE PHOTO UPLOAD
    // =====================================

    const handlePhotoChange = (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        setUploadError("");
        setUploadFailed(false);

        const allowedTypes = [
            "image/png",
            "image/jpeg",
        ];

        // File type validation
        if (!allowedTypes.includes(file.type)) {
            setUploadError(
                "Please use a PNG or JPG image."
            );

            event.target.value = "";
            return;
        }

        // File size validation
        if (file.size >= MAX_FILE_SIZE) {
            setUploadError(
                "This file is too large. Please use a PNG or JPG under 5MB."
            );

            event.target.value = "";
            return;
        }

        const imageUrl = URL.createObjectURL(file);

        // Image dimension validation
        const image = new Image();

        image.onload = () => {
            if (image.width < 300 || image.height < 300) {
                URL.revokeObjectURL(imageUrl);

                setUploadError(
                    "For best results, use an image at least 300 × 300px."
                );

                return;
            }

            // Open cropper only after validation
            setSelectedImage(imageUrl);
            setShowCropper(true);
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageUrl);

            setUploadError(
                "Unable to read this image. Please try another."
            );
        };

        image.src = imageUrl;

        event.target.value = "";
    };

    // =====================================
    // SAVE CROPPED PHOTO
    // =====================================

    const handleCropSave = (croppedFile: File) => {
        if (photoPreview) {
            URL.revokeObjectURL(photoPreview);
        }

        const croppedUrl = URL.createObjectURL(croppedFile);

        setPhoto(croppedFile);
        setPhotoPreview(croppedUrl);

        setShowCropper(false);
        setUploadError("");
        setUploadFailed(false);

        if (selectedImage) {
            URL.revokeObjectURL(selectedImage);
        }

        setSelectedImage("");
    };

    // =====================================
    // CANCEL PHOTO CROPPING
    // =====================================

    const handleCropCancel = () => {
        if (selectedImage) {
            URL.revokeObjectURL(selectedImage);
        }

        setSelectedImage("");
        setShowCropper(false);
    };

    // =====================================
    // PHOTO UPLOAD RETRY
    // =====================================

    const retryPhotoUpload = () => {
        setUploadFailed(false);
        setUploadError("");
    };

    const cancelPhotoUpload = () => {
        if (photoPreview) {
            URL.revokeObjectURL(photoPreview);
        }

        setPhoto(null);
        setPhotoPreview("");
        setUploadFailed(false);
        setUploadError("");
    };

    // =====================================
    // USERNAME VALIDATION
    // =====================================

    const handleUsernameChange = (value: string) => {
        const normalized = value
            .toLowerCase()
            .replace(/[^a-z0-9._]/g, "");

        setUsername(normalized);
        setUsernameError("");
    };

    const takenUsernames = ["aanya"];

    const suggestions = [
        "aanya.kapoor",
        "aanya_k",
        "itsaanya",
    ];

    // =====================================
    // PROFILE SUBMISSION
    // =====================================

    const handleProfileSubmit = (event: FormEvent) => {
        event.preventDefault();

        resetErrors();

        // Profile photo required
        if (!photo) {
            setProfileError(
                "A profile photo is required."
            );
            return;
        }

        // First name validation
        if (!firstName.trim()) {
            setProfileError(
                "Please enter your first name."
            );
            return;
        }

        // Last name validation
        if (!lastName.trim()) {
            setProfileError(
                "Please enter your last name."
            );
            return;
        }

        // Username format validation
        if (!/^[a-z0-9._]{3,20}$/.test(username)) {
            setUsernameError(
                "Username must be 3–20 characters and use letters, numbers, dots or underscores."
            );
            return;
        }

        // Username availability validation
        if (takenUsernames.includes(username)) {
            setUsernameError(
                "This username is already taken."
            );
            return;
        }

        // Demo profile completion
        // Profile completed – open website customization
        onClose();

        window.location.href = "/onboarding/website";
    };

    // =====================================
    // MODAL VISIBILITY
    // =====================================

    if (!isOpen) return null;

    // =====================================
    // RENDER
    // =====================================

    return (
        <div
            className={`auth-overlay ${
                isWelcomeStep ? "auth-overlay-welcome" : ""
            } ${step === "mobile" ? "auth-overlay-mobile" : ""} ${
                isCompactPasswordStep || step === "profile" || step === "otp"
                    ? "auth-overlay-refined"
                    : ""
            } ${isCompactPasswordStep ? "auth-overlay-password" : ""} ${
                step === "profile" ? "auth-overlay-profile" : ""
            }`}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    closeModal();
                }
            }}
        >
            <section
                className={`auth-modal ${
                    isWelcomeStep ? "auth-modal-welcome" : ""
                } ${
                    isCompactPasswordStep ? "auth-modal-compact" : ""
                } ${
                    isCompactPasswordStep ? "auth-modal-password" : ""
                } ${step === "profile" ? "auth-modal-profile" : ""} ${
                    step === "otp" ? "auth-modal-otp" : ""
                }`}
                role="dialog"
                aria-modal="true"
                aria-label="Creators.app authentication"
            >

                {/* Hidden on welcome and profile screens */}

                {!["email", "mobile", "profile"].includes(step) && (
                    <button
                        type="button"
                        className="auth-back"
                        onClick={handleGoBack}
                        aria-label="Go back"
                    >
                        <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M19 12H5" />
                            <path d="M12 19l-7-7 7-7" />
                        </svg>
                    </button>
                )}

                {/* CLOSE BUTTON */}

                <button
                    type="button"
                    className="auth-close"
                    onClick={closeModal}
                    aria-label="Close authentication"
                >
                    ×
                </button>

                <div
                    className={[
                        "auth-content",
                        isWelcomeStep ? "auth-welcome-content" : "",
                        isCompactPasswordStep ? "auth-compact-content" : "",
                        isCompactPasswordStep ? "auth-password-content" : "",
                        step === "profile" ? "auth-profile-content" : "",
                    ].filter(Boolean).join(" ")}
                >

                    {/* =================================
                        EMAIL SCREEN
                    ================================= */}

                    {step === "email" && (
                        <div className="auth-welcome-screen">
                            <header className="auth-welcome-header">
                                <span
                                    className="auth-welcome-mark"
                                    aria-hidden="true"
                                />
                                <h1>Welcome to Creators.app</h1>
                                <p className="auth-subtitle">
                                    Please sign in or sign up below.
                                </p>
                            </header>

                            <form
                                className="auth-welcome-form"
                                onSubmit={handleEmailContinue}
                            >
                                <div className="auth-welcome-label-row">
                                    <label htmlFor="auth-email">
                                        Email
                                    </label>
                                    <button
                                        type="button"
                                        className="auth-welcome-mobile"
                                        onClick={() => {
                                            resetErrors();
                                            setStep("mobile");
                                        }}
                                    >
                                        <svg
                                            width="14"
                                            height="14"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            aria-hidden="true"
                                        >
                                            <rect
                                                x="6"
                                                y="2"
                                                width="12"
                                                height="20"
                                                rx="2"
                                            />
                                            <path d="M10 18h4" />
                                        </svg>
                                        Use Mobile Number
                                    </button>
                                </div>

                                <input
                                    id="auth-email"
                                    type="email"
                                    placeholder="you@email.com"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        setEmailError("");
                                    }}
                                    autoComplete="email"
                                />

                                {emailError && (
                                    <p className="auth-error">
                                        <span>!</span> {emailError}
                                    </p>
                                )}

                                <button
                                    className="auth-primary"
                                    type="submit"
                                >
                                    Continue with Email
                                </button>
                            </form>

                            <div className="auth-welcome-social">
                                <button
                                    type="button"
                                    className="social-button"
                                >
                                    <svg
                                        viewBox="0 0 48 48"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fill="#4285F4"
                                            d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.1v5h6.6c3.9-3.6 6.1-8.8 6.1-14.8Z"
                                        />
                                        <path
                                            fill="#34A853"
                                            d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.1A20 20 0 0 0 24 44Z"
                                        />
                                        <path
                                            fill="#FBBC05"
                                            d="M12.6 27.8a12 12 0 0 1 0-7.6v-5.1H5.8a20 20 0 0 0 0 17.8l6.8-5.1Z"
                                        />
                                        <path
                                            fill="#EA4335"
                                            d="M24 11.8c3 0 5.6 1 7.7 3l5.8-5.8A19.3 19.3 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.1C14.2 15.4 18.7 11.8 24 11.8Z"
                                        />
                                    </svg>

                                    Sign in with Google
                                </button>

                                <button
                                    type="button"
                                    className="social-button"
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fill="currentColor"
                                            d="M16.37 12.32c.02 2.28 2 3.04 2.02 3.05-.02.05-.32 1.1-1.05 2.18-.63.94-1.29 1.87-2.32 1.89-1.01.02-1.34-.61-2.5-.61-1.17 0-1.53.59-2.48.63-.99.04-1.74-1.01-2.37-1.94-1.29-1.89-2.27-5.34-.95-7.67.65-1.15 1.82-1.88 3.08-1.9.96-.02 1.86.67 2.5.67.63 0 1.81-.83 3.05-.71.52.02 1.99.21 2.93 1.59-.08.05-1.75 1.02-1.91 2.82ZM14.37 5.94c.52-.63.87-1.5.77-2.38-.75.03-1.65.5-2.19 1.13-.48.55-.9 1.43-.79 2.28.84.07 1.69-.42 2.21-1.03Z"
                                        />
                                    </svg>

                                    Sign in with Apple
                                </button>
                            </div>
                        </div>
                    )}

                    {/* =================================
                        CREATE PASSWORD
                    ================================= */}

                    {step === "create-password" && (
                        <>
                            <div className="email-summary">
                                <span>{email}</span>

                                <button
                                    type="button"
                                    onClick={editEmail}
                                >
                                    Edit
                                </button>
                            </div>

                            <h1>Create a password</h1>

                            <p className="auth-subtitle">
                                You're creating a new Creators.app account.
                            </p>

                            <form onSubmit={handlePasswordSubmit}>
                                <div className="password-field">
                                    <input
                                        id="create-password"
                                        aria-label="Create a password"
                                        type={
                                            showPassword ? "text" : "password"
                                        }
                                        placeholder="Create a password"
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            setPasswordError("");
                                        }}
                                        autoComplete="new-password"
                                    />

                                    <button
                                        type="button"
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                    >
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                            aria-hidden="true"
                                        >
                                            <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" />
                                            <circle cx="12" cy="12" r="2.5" />
                                            {showPassword && (
                                                <path d="m3 3 18 18" />
                                            )}
                                        </svg>
                                    </button>
                                </div>

                                <p className="auth-hint">
                                    Use 8+ characters with a mix of letters,
                                    numbers & symbols.
                                </p>

                                {passwordError && (
                                    <p className="auth-error">
                                        <span>!</span> {passwordError}
                                    </p>
                                )}

                                <button
                                    className="auth-primary"
                                    type="submit"
                                >
                                    Create Account
                                </button>
                            </form>
                        </>
                    )}

                    {/* =================================
                        EXISTING USER LOGIN
                    ================================= */}

                    {step === "login-password" && (
                        <>
                            <div className="email-summary">
                                <span>{email}</span>

                                <button
                                    type="button"
                                    onClick={editEmail}
                                >
                                    Edit
                                </button>
                            </div>

                            <h1>Enter your password</h1>

                            <p className="auth-subtitle">
                                Welcome back! Enter your password to continue. Creator@123
                            </p>

                            <form onSubmit={handlePasswordSubmit}>
                                <div className="password-field">
                                    <input
                                        id="login-password"
                                        aria-label="Password"
                                        type={
                                            showPassword ? "text" : "password"
                                        }
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            setPasswordError("");
                                        }}
                                        autoComplete="current-password"
                                    />

                                    <button
                                        type="button"
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                    >
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                            aria-hidden="true"
                                        >
                                            <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" />
                                            <circle cx="12" cy="12" r="2.5" />
                                            {showPassword && (
                                                <path d="m3 3 18 18" />
                                            )}
                                        </svg>
                                    </button>
                                </div>

                                {passwordError && (
                                    <p className="auth-error">
                                        <span>!</span> {passwordError}
                                    </p>
                                )}
        
                                <button
                                    type="button"
                                    className="forgot-password-link"
                                    onClick={handleForgotPassword}
                                >
                                    Forgot password?
                                </button>

                                <button
                                    className="auth-primary"
                                    type="submit"
                                    disabled={!password}
                                >
                                    Log In
                                </button>
                            </form>
                        </>
                    )}

                    {/* =================================
                        FORGOT PASSWORD
                    ================================= */}

                    {step === "forgot-password" && (
                        <>
                            <div className="email-summary">
                                <span>{email}</span>

                                <button
                                    type="button"
                                    onClick={handleEditEmail}
                                >
                                    Edit
                                </button>
                            </div>

                            <h1>Check your inbox</h1>

                            <p className="auth-subtitle">
                                We've sent a password reset link to{" "}
                                <strong>{email}</strong>.
                            </p>

                            <button
                                type="button"
                                className="auth-primary"
                                onClick={handleBackToLogin}
                            >
                                Back to Log In
                            </button>

                            <p className="forgot-resend">
                                Didn't get it?{" "}
                                <button
                                    type="button"
                                    onClick={handleResendResetLink}
                                >
                                    Resend link
                                </button>
                            </p>
                        </>
                    )}

                    {/* =================================
                        RESET PASSWORD
                    ================================= */}

                    {step === "reset-password" && (
                        <>
                            <div className="email-summary">
                                <span>{email}</span>

                                <button
                                    type="button"
                                    onClick={handleEditEmail}
                                >
                                    Edit
                                </button>
                            </div>

                            <h1>Reset your password</h1>

                            <p className="auth-subtitle">
                                We'll send a reset link to the email above.
                            </p>

                            <button
                                type="button"
                                className="auth-primary"
                                onClick={handleSendResetLink}
                            >
                                Send Reset Link
                            </button>
                        </>
                    )}

                    {/* =================================
                        MOBILE NUMBER
                    ================================= */}

                    {step === "mobile" && (
                        <div className="auth-welcome-screen auth-mobile-screen">
                            <header className="auth-welcome-header">
                                <span
                                    className="auth-welcome-mark"
                                    aria-hidden="true"
                                />
                                <h1>Welcome to Creators.app</h1>
                                <p className="auth-subtitle">
                                    Please sign in or sign up below.
                                </p>
                            </header>

                            <form
                                className="auth-welcome-form"
                                onSubmit={handleMobileSubmit}
                            >
                                <div className="auth-welcome-label-row">
                                    <label htmlFor="mobile-number">
                                        Mobile number
                                    </label>
                                    <button
                                        type="button"
                                        className="auth-welcome-mobile"
                                        onClick={() => {
                                            resetErrors();
                                            setStep("email");
                                        }}
                                    >
                                        <svg
                                            width="14"
                                            height="14"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            aria-hidden="true"
                                        >
                                            <rect
                                                x="3"
                                                y="5"
                                                width="18"
                                                height="14"
                                                rx="2"
                                            />
                                            <path d="m3 7 9 6 9-6" />
                                        </svg>
                                        Use Email
                                    </button>
                                </div>

                                <div className="phone-field auth-welcome-phone-field">
                                    <span>+91</span>
                                    <input
                                        id="mobile-number"
                                        type="tel"
                                        inputMode="numeric"
                                        autoComplete="tel-national"
                                        placeholder="98765 43210"
                                        value={mobile}
                                        maxLength={10}
                                        onChange={(e) => {
                                            setMobile(
                                                e.target.value
                                                    .replace(/\D/g, "")
                                                    .slice(0, 10)
                                            );

                                            setMobileError("");
                                        }}
                                    />
                                </div>

                                {mobileError && (
                                    <p className="auth-error">
                                        <span>!</span> {mobileError}
                                    </p>
                                )}

                                <button
                                    className="auth-primary"
                                    type="submit"
                                >
                                    Send Code
                                </button>
                            </form>
                        </div>
                    )}

                    {/* =================================
                        OTP VERIFICATION
                    ================================= */}

                    {step === "otp" && (
                        <>
                            <h2>Enter verification code</h2>

                            {/* <h1>Enter verification code</h1> */}

                            <p className="auth-subtitle">
                                We sent a 6-digit code to +91 {mobile}.
                            </p>

                            <form onSubmit={handleOtpSubmit}>
                                <div className="otp-inputs">
                                    {otpDigits.map((digit, index) => (
                                        <input
                                            key={index}
                                            ref={(element) => {
                                                otpRefs.current[index] = element;
                                            }}
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={1}
                                            value={digit}
                                            aria-label={`Verification digit ${index + 1}`}
                                            onChange={(e) =>
                                                handleOtpChange(
                                                    index,
                                                    e.target.value
                                                )
                                            }
                                            onKeyDown={(e) =>
                                                handleOtpKeyDown(index, e)
                                            }
                                        />
                                    ))}
                                </div>

                                {otpError && (
                                    <p className="auth-error">
                                        <span>!</span> {otpError}
                                    </p>
                                )}

                                <div className="resend-row">
                                    <span>
                                        Didn't get a code?
                                        <p>Demo code: 482916</p>
                                    </span>

                                    {resendTimer > 0 ? (
                                        <span>
                                            Resend in 00:
                                            {String(resendTimer).padStart(2, "0")}
                                        </span>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={resendOtp}
                                        >
                                            Resend code
                                        </button>
                                    )}
                                </div>

                                <button
                                    className="auth-primary"
                                    type="submit"
                                >
                                    Verify
                                </button>
                            </form>
                        </>
                    )}

                    {/* =================================
                        COMPLETE PROFILE
                    ================================= */}

                    {step === "profile" && (
                        <>
                            <h1>Complete your profile</h1>

                            <p className="auth-subtitle">
                                This is how fans will see you.
                            </p>

                            <form onSubmit={handleProfileSubmit}>

                                {/* PROFILE PHOTO */}

                                <div className="photo-upload">
                                    <label
                                        className="avatar-upload"
                                        htmlFor="profile-photo"
                                        aria-label="Upload profile photo"
                                    >
                                        {photoPreview ? (
                                            <img
                                                src={photoPreview}
                                                alt="Profile preview"
                                            />
                                        ) : (
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >
                                                <circle cx="12" cy="8" r="3" />
                                                <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
                                            </svg>
                                        )}
                                        <strong aria-hidden="true">+</strong>
                                    </label>

                                    <input
                                        id="profile-photo"
                                        type="file"
                                        accept="image/png,image/jpeg"
                                        hidden
                                        onChange={handlePhotoChange}
                                    />

                                    <div className="photo-info">
                                        <strong>Profile photo</strong>

                                        <p>
                                            Upload a PNG or JPG under 5MB.
                                        </p>

                                        <label htmlFor="profile-photo">
                                            {photo
                                                ? "Change photo"
                                                : "Upload photo"}
                                        </label>
                                    </div>
                                </div>

                                {/* PHOTO VALIDATION */}

                                {uploadError && (
                                    <p className="auth-error">
                                        <span>!</span> {uploadError}
                                    </p>
                                )}

                                {/* UPLOAD FAILED */}

                                {uploadFailed && (
                                    <div className="upload-error-box">
                                        <strong>Upload failed</strong>

                                        <p>
                                            Check your connection and try again.
                                        </p>

                                        <div>
                                            <button
                                                type="button"
                                                onClick={cancelPhotoUpload}
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                type="button"
                                                onClick={retryPhotoUpload}
                                            >
                                                Try Again
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* PROFILE VALIDATION */}

                                {profileError && (
                                    <p className="auth-error">
                                        <span>!</span> {profileError}
                                    </p>
                                )}

                                {/* FIRST NAME AND LAST NAME */}

                                <div className="profile-name-grid">
                                    <div>
                                        <label htmlFor="first-name">
                                            First Name
                                        </label>

                                        <input
                                            id="first-name"
                                            placeholder="First name"
                                            value={firstName}
                                            onChange={(e) =>
                                                setFirstName(e.target.value)
                                            }
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="last-name">
                                            Last Name
                                        </label>

                                        <input
                                            id="last-name"
                                            placeholder="Last name"
                                            value={lastName}
                                            onChange={(e) =>
                                                setLastName(e.target.value)
                                            }
                                        />
                                    </div>
                                </div>

                                {/* USERNAME */}

                                <label htmlFor="username">
                                    Username
                                </label>

                                <input
                                    id="username"
                                    placeholder="Choose a username"
                                    value={username}
                                    onChange={(e) =>
                                        handleUsernameChange(e.target.value)
                                    }
                                />

                                <div className="username-preview">
                                    creators.app/{username || "username"}
                                </div>

                                {/* USERNAME VALIDATION */}

                                {usernameError && (
                                    <div className="auth-error username-error">
                                        <span>!</span>

                                        <div>
                                            <p>{usernameError}</p>

                                            {takenUsernames.includes(username) && (
                                                <div className="username-suggestions">
                                                    <strong>Try:</strong>

                                                    {suggestions.map(
                                                        (suggestion) => (
                                                            <button
                                                                key={suggestion}
                                                                type="button"
                                                                onClick={() =>
                                                                    handleUsernameChange(
                                                                        suggestion
                                                                    )
                                                                }
                                                            >
                                                                {suggestion}
                                                            </button>
                                                        )
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* CONTINUE */}

                                <button
                                    className="auth-primary"
                                    type="submit"
                                    disabled={isUploading}
                                >
                                    Continue
                                </button>
                            </form>
                        </>
                    )}

                </div>
            </section>

            {/* =================================
                PHOTO CROPPER MODAL
                Displayed above authentication modal
            ================================= */}

            {showCropper && selectedImage && (
                <PhotoCropper
                    image={selectedImage}
                    onCancel={handleCropCancel}
                    onSave={handleCropSave}
                />
            )}

        </div>
    );
}
