
"use client";

import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import getCroppedImage from "./cropImage";

interface PhotoCropperProps {
  image: string;
  onCancel: () => void;
  onSave: (file: File) => void;
}

export default function PhotoCropper({
  image,
  onCancel,
  onSave,
}: PhotoCropperProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<Area | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const onCropComplete = useCallback(
    (_: Area, croppedPixels: Area) => {
      setCroppedAreaPixels(croppedPixels);
    },
    []
  );

  const handleSave = async () => {
    if (!croppedAreaPixels) {
      setError("Please select an image area.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const croppedBlob = await getCroppedImage(
        image,
        croppedAreaPixels
      );

      const croppedFile = new File(
        [croppedBlob],
        "profile-photo.png",
        {
          type: "image/png",
          lastModified: Date.now(),
        }
      );

      onSave(croppedFile);
    } catch {
      setError("Unable to crop your photo. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="crop-overlay">
      <div
        className="crop-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-title"
      >
        <div className="crop-header">
          <h2 id="crop-title">Crop your photo</h2>

          <p>
            For best results, use a PNG or JPG image
            at least 300 × 300px.
          </p>
        </div>

        <div className="crop-image-container">
          <Cropper
            image={image}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            minZoom={1}
            maxZoom={3}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>

        <div className="crop-controls">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="8.5" cy="9" r="1.5" />
            <path d="m21 15-5-5L5 20" />
          </svg>

          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) =>
              setZoom(Number(e.target.value))
            }
            aria-label="Zoom photo"
          />

          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M3 15 8 10l4 4 4-4 5 5" />
          </svg>
        </div>

        {error && (
          <p className="crop-error">{error}</p>
        )}

        <div className="crop-footer">
          <button
            type="button"
            className="crop-cancel"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="button"
            className="crop-save"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Photo"}
          </button>
        </div>
      </div>
    </div>
  );
}
