"use client";

import { useEffect, useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { useAuth } from "@/providers/AuthProvider";

const formattedDate = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric"
}).format(new Date());

export default function HeaderBar({ meta, theme, onToggleTheme }) {
  const isDark = theme === "dark";
  const { user, logout, updateProfile } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [activeTab, setActiveTab] = useState("view");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!user) return;

    setForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      password: ""
    });
  }, [user]);

  const openProfile = () => {
    setErrorMsg("");
    setSuccessMsg("");
    setActiveTab("view");
    setShowPassword(false);
    setShowProfileModal(true);
  };

  const handleUpdateProfile = async (event) => {
    event.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email
      };

      if (form.password) {
        payload.password = form.password;
      }

      await updateProfile(payload);
      setSuccessMsg("Profile updated successfully.");
      setForm((prev) => ({ ...prev, password: "" }));

      window.setTimeout(() => {
        setActiveTab("view");
        setSuccessMsg("");
      }, 1500);
    } catch (error) {
      setErrorMsg(error.message || "Failed to update profile.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar__content">
          <p className="section-kicker">{meta.eyebrow}</p>
          <h1 className="topbar__title">{meta.title}</h1>
          <p className="topbar__copy">{meta.description}</p>
        </div>

        <div className="topbar__actions">
          <label className="search-field">
            <Icon name="search" className="search-field__icon" />
            <input
              className="search-field__input"
              type="search"
              placeholder="Search projects, workers, requests"
            />
          </label>

          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
          >
            <span className="theme-toggle__icon">{isDark ? "☀️" : "🌙"}</span>
            {isDark ? "Light" : "Dark"}
          </button>

          <div className="topbar__profile-block">
            <button
              type="button"
              className="profile-trigger"
              onClick={openProfile}
              title="Admin profile"
            >
              <span className="profile-trigger__icon">
                <Icon name="user" />
              </span>
              <span className="profile-trigger__label">Profile</span>
            </button>
            <span className="topbar__date">{formattedDate}</span>
          </div>
        </div>
      </header>

      {showProfileModal && (
        <div
          className="profile-modal"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowProfileModal(false);
            }
          }}
        >
          <div className="profile-modal__panel">
            <div className="profile-modal__header">
              <div>
                <p className="profile-modal__eyebrow">Workspace Admin</p>
                <h2 className="profile-modal__title">Administrative Profile</h2>
              </div>
              <button
                type="button"
                className="profile-modal__close"
                onClick={() => setShowProfileModal(false)}
                aria-label="Close profile modal"
              >
                x
              </button>
            </div>

            <div className="profile-modal__tabs">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("view");
                  setErrorMsg("");
                  setSuccessMsg("");
                  setShowPassword(false);
                }}
                className={
                  activeTab === "view"
                    ? "profile-modal__tab profile-modal__tab--active"
                    : "profile-modal__tab"
                }
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("edit");
                  setErrorMsg("");
                  setSuccessMsg("");
                  setShowPassword(false);
                }}
                className={
                  activeTab === "edit"
                    ? "profile-modal__tab profile-modal__tab--active"
                    : "profile-modal__tab"
                }
              >
                Edit Details
              </button>
            </div>

            {successMsg ? (
              <div className="profile-modal__notice profile-modal__notice--success">
                {successMsg}
              </div>
            ) : null}

            {errorMsg ? (
              <div className="profile-modal__notice profile-modal__notice--error">
                {errorMsg}
              </div>
            ) : null}

            {activeTab === "view" ? (
              <div className="stack-md">
                <div className="profile-details-card">
                  <div className="profile-details-card__avatar">
                    <Icon name="user" />
                  </div>
                  <div className="profile-details-card__body">
                    <div className="profile-detail">
                      <span className="profile-detail__label">Full Name</span>
                      <p className="profile-detail__value">
                        {[user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Admin"}
                      </p>
                    </div>
                    <div className="profile-detail">
                      <span className="profile-detail__label">Email Address</span>
                      <p className="profile-detail__value">{user?.email || "Not available"}</p>
                    </div>
                    <div className="profile-detail">
                      <span className="profile-detail__label">Role Type</span>
                      <p className="profile-detail__value">
                        <Badge>{user?.role || "Admin"}</Badge>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="profile-modal__actions">
                  <Button
                    variant="danger"
                    onClick={handleLogout}
                    icon={<Icon name="logout" className="button__icon" />}
                  >
                    Log Out
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpdateProfile} className="stack-md">
                <div className="profile-form-grid">
                  <Field label="First Name" required>
                    <input
                      className="input"
                      value={form.firstName}
                      onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                      disabled={submitting}
                      required
                    />
                  </Field>
                  <Field label="Last Name" required>
                    <input
                      className="input"
                      value={form.lastName}
                      onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                      disabled={submitting}
                      required
                    />
                  </Field>
                  <Field label="Email Address" required>
                    <input
                      className="input"
                      type="email"
                      value={form.email}
                      onChange={(event) => setForm({ ...form, email: event.target.value })}
                      disabled={submitting}
                      required
                    />
                  </Field>
                  <Field label="New Password">
                    <div className="password-field">
                      <input
                        className="input password-field__input"
                        type={showPassword ? "text" : "password"}
                        placeholder="Leave blank to keep current password"
                        value={form.password}
                        onChange={(event) => setForm({ ...form, password: event.target.value })}
                        disabled={submitting}
                      />
                      <button
                        type="button"
                        className="password-field__toggle"
                        onClick={() => setShowPassword((current) => !current)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        <Icon name={showPassword ? "eyeOff" : "eye"} />
                      </button>
                    </div>
                  </Field>
                </div>

                <div className="profile-modal__actions">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setActiveTab("view")}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
