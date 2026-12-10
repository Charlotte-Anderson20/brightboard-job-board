
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import type { JobRow } from "@/lib/types";

// Allowed employment types
const employmentTypes = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
] as const;

// Job form validation schema
const jobSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Job title must contain at least 3 characters.")
    .max(100, "Job title cannot exceed 100 characters."),

  location: z
    .string()
    .trim()
    .min(2, "Please enter a valid job location.")
    .max(120, "Location cannot exceed 120 characters."),

  employment_type: z.enum(employmentTypes, {
    error: "Please select a valid employment type.",
  }),

  salary_range: z
    .string()
    .trim()
    .max(100, "Salary range cannot exceed 100 characters."),

  description: z
    .string()
    .trim()
    .min(20, "Job description must contain at least 20 characters.")
    .max(10000, "Job description cannot exceed 10,000 characters."),

  is_remote: z.boolean(),
});

type JobFormProps = {
  organizationId: string | null;
  job?: JobRow | null;
};

export function JobForm({ organizationId, job }: JobFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(job?.title || "");
  const [location, setLocation] = useState(job?.location || "");
  const [type, setType] = useState(job?.employment_type || "Full-time");
  const [salary, setSalary] = useState(job?.salary_range || "");
  const [description, setDescription] = useState(
    job?.description || ""
  );
  const [remote, setRemote] = useState(job?.is_remote || false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Check organization profile
    if (!organizationId) {
      setError("Please create an organization profile first.");
      return;
    }

    // Validate all fields before sending to Supabase
    const validation = jobSchema.safeParse({
      title,
      location,
      employment_type: type,
      salary_range: salary,
      description,
      is_remote: remote,
    });

    if (!validation.success) {
      setError(
        validation.error.issues[0]?.message || "Please check your input."
      );
      return;
    }

    setBusy(true);

    try {
      const supabase = createClient();

      const payload = {
        title: validation.data.title,
        location: validation.data.location,
        employment_type: validation.data.employment_type,
        salary_range: validation.data.salary_range || null,
        description: validation.data.description,
        is_remote: validation.data.is_remote,
        organization_id: organizationId,
        is_active: true,
      };

      // Create a new job or update an existing job
      const result = job
        ? await supabase
            .from("jobs")
            .update(payload)
            .eq("id", job.id)
        : await supabase
            .from("jobs")
            .insert(payload);

      if (result.error) {
        console.error("Supabase job request failed:", result.error);

        setError(
          result.error.message ||
            "Unable to save your job. Please try again."
        );
        return;
      }

      setSuccess(
        job
          ? "Your job listing has been updated successfully!"
          : "Your job listing has been published successfully!"
      );

      // Navigate to dashboard after successful save
      router.push("/dashboard");
      router.refresh();

    } catch (err) {
      console.error("Unexpected job form error:", err);

      setError(
        "Unable to connect to the server. Please check your internet connection and try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="panel"
      style={{ maxWidth: 760, marginBottom: 70 }}
      noValidate
    >
      {/* Error notification */}
      {error && (
        <div
          role="alert"
          aria-live="assertive"
          className="form-message"
          style={{
            background: "#fff0ef",
            color: "#a33",
            border: "1px solid #f5c6c2",
            padding: 14,
            borderRadius: 8,
            marginBottom: 20,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error message"
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "inherit",
              fontSize: 18,
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Success notification */}
      {success && (
        <div
          role="status"
          aria-live="polite"
          className="form-message"
          style={{
            background: "#eaf8ef",
            color: "#176b35",
            border: "1px solid #b8e4c6",
            padding: 14,
            borderRadius: 8,
            marginBottom: 20,
          }}
        >
          {success}
        </div>
      )}

      {/* Job title */}
      <div className="field">
        <label htmlFor="job-title">Job title</label>

        <input
          id="job-title"
          required
          minLength={3}
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Product Designer"
        />
      </div>

      {/* Location */}
      <div className="field">
        <label htmlFor="job-location">Location</label>

        <input
          id="job-location"
          required
          maxLength={120}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Bangkok, Thailand"
        />
      </div>

      {/* Employment type */}
      <div className="field">
        <label htmlFor="employment-type">Employment type</label>

        <select
          id="employment-type"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          {employmentTypes.map((employmentType) => (
            <option key={employmentType} value={employmentType}>
              {employmentType}
            </option>
          ))}
        </select>
      </div>

      {/* Salary range */}
      <div className="field">
        <label htmlFor="salary-range">
          Salary range (optional)
        </label>

        <input
          id="salary-range"
          maxLength={100}
          value={salary}
          onChange={(e) => setSalary(e.target.value)}
          placeholder="e.g. ฿80,000–฿110,000 / month"
        />

        <small style={{ color: "#777" }}>
          Enter a salary range, amount, or negotiable.
        </small>
      </div>

      {/* Job description */}
      <div className="field">
        <label htmlFor="job-description">Job description</label>

        <textarea
          id="job-description"
          required
          minLength={20}
          maxLength={10000}
          rows={9}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Responsibilities, qualifications, benefits…"
        />

        <small style={{ color: "#777" }}>
          {description.length}/10,000 characters
        </small>
      </div>

      {/* Remote option */}
      <label className="filter-option">
        <input
          type="checkbox"
          checked={remote}
          onChange={(e) => setRemote(e.target.checked)}
        />{" "}
        This role can be remote
      </label>

      {/* Form actions */}
      <div
        style={{
          display: "flex",
          gap: 10,
          marginTop: 24,
          flexWrap: "wrap",
        }}
      >
        <button
          type="submit"
          className="btn btn-primary"
          disabled={busy}
        >
          {busy
            ? "Saving..."
            : job
              ? "Save changes"
              : "Publish job"}
        </button>

        <button
          type="button"
          className="btn btn-outline"
          disabled={busy}
          onClick={() => router.back()}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
