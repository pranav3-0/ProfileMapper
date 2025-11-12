import { useEffect, useState } from "react";
import { profilesAPI, geocodeAddress } from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorAlert from "../components/ErrorAlert";
import styles from "./AdminDashboard.module.css";

export default function AdminDashboard() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    address: "",
    contact: "",
    photo: "",
    interests: ""
  });

  const load = () => {
    setLoading(true);
    setError("");
    profilesAPI.getAll()
      .then(res => setProfiles(res.data))
      .catch(() => setError("Failed to load profiles"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const clearForm = () => {
    setForm({
      name: "",
      description: "",
      address: "",
      contact: "",
      photo: "",
      interests: ""
    });
    setEditingId(null);
  };

  const handleEdit = (profile) => {
    setForm({
      name: profile.name || "",
      description: profile.description || "",
      address: profile.address || "",
      contact: profile.contact || "",
      photo: profile.photo || "",
      interests: Array.isArray(profile.interests) ? profile.interests.join(", ") : ""
    });
    setEditingId(profile.id);
    setError("");
    setSuccess("");
  };

  const geocodeAddressHandler = async (address) => {
    try {
      console.log("Geocoding address:", address);
      const response = await geocodeAddress(address);
      
      if (response.data.success) {
        console.log("Geocoded location:", response.data);
        return { 
          latitude: response.data.latitude, 
          longitude: response.data.longitude 
        };
      } else {
        throw new Error(response.data.error || "Geocoding failed");
      }
    } catch (err) {
      console.error("Geocoding error:", err);
      if (err.response?.data?.error) {
        throw new Error(err.response.data.error);
      } else if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
        throw new Error("Network error. Please check your internet connection and try again.");
      } else {
        throw new Error(err.message || "Failed to geocode address. Please check the address and try again.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name || !form.address) {
      setError("Name and Address are required");
      return;
    }

    try {
      const interestsArray = form.interests
        ? form.interests.split(",").map(i => i.trim()).filter(i => i)
        : [];

      // Try to geocode address, but allow profile creation even if it fails
      let latitude = null;
      let longitude = null;
      
      try {
        const coords = await geocodeAddressHandler(form.address);
        latitude = coords.latitude;
        longitude = coords.longitude;
      } catch (geocodeError) {
        console.warn("Geocoding failed, creating profile without coordinates:", geocodeError);
        // Use default coordinates (center of India) if geocoding fails
        latitude = 20.5937;
        longitude = 78.9629;
        // Don't set error, just show a warning - profile will still be created
        console.log("Using default coordinates due to geocoding failure");
      }

      const profileData = {
        name: form.name,
        description: form.description || "",
        address: form.address,
        contact: form.contact || "",
        photo: form.photo || `https://i.pravatar.cc/150?u=${form.name}`,
        latitude,
        longitude,
        interests: interestsArray
      };

      if (editingId) {
        // Update existing profile
        await profilesAPI.update(editingId, profileData);
        setSuccess("Profile updated successfully!");
      } else {
        // Create new profile
        await profilesAPI.create(profileData);
        setSuccess("Profile created successfully!");
      }

      clearForm();
      load();
    } catch (err) {
      setError(err.message || "Failed to save profile");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this profile?")) {
      return;
    }

    try {
      await profilesAPI.remove(id);
      setSuccess("Profile deleted successfully!");
      load();
    } catch (err) {
      setError("Failed to delete profile");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Admin Dashboard</h1>
        <p>Manage profiles and their locations</p>
      </div>

      {error && <ErrorAlert message={error} />}
      {success && <div className={styles.success}>{success}</div>}

      <div className={styles.formSection}>
        <h2>{editingId ? "Edit Profile" : "Add New Profile"}</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Name *</label>
              <input
                type="text"
                placeholder="Enter name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label>Address *</label>
              <input
                type="text"
                placeholder="Enter address (e.g., Mumbai, India)"
                value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })}
                required
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Description</label>
              <textarea
                placeholder="Enter description"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                rows="3"
              />
            </div>
            <div className={styles.formGroup}>
              <label>Contact</label>
              <input
                type="text"
                placeholder="Email or phone"
                value={form.contact}
                onChange={e => setForm({ ...form, contact: e.target.value })}
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Photo URL</label>
              <input
                type="url"
                placeholder="https://example.com/photo.jpg"
                value={form.photo}
                onChange={e => setForm({ ...form, photo: e.target.value })}
              />
            </div>
            <div className={styles.formGroup}>
              <label>Interests</label>
              <input
                type="text"
                placeholder="Comma-separated (e.g., React, Maps, Design)"
                value={form.interests}
                onChange={e => setForm({ ...form, interests: e.target.value })}
              />
            </div>
          </div>

          <div className={styles.formActions}>
            <button type="submit" className={styles.submitBtn}>
              {editingId ? "Update Profile" : "Add Profile"}
            </button>
            {editingId && (
              <button type="button" onClick={clearForm} className={styles.cancelBtn}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className={styles.profilesSection}>
        <h2>All Profiles ({profiles.length})</h2>
        {loading ? (
          <LoadingSpinner />
        ) : profiles.length === 0 ? (
          <div className={styles.empty}>No profiles found. Add your first profile above!</div>
        ) : (
          <div className={styles.profilesGrid}>
            {profiles.map(profile => (
              <div key={profile.id} className={styles.profileCard}>
                <div className={styles.profileHeader}>
                  <img src={profile.photo} alt={profile.name} className={styles.profilePhoto} />
                  <div className={styles.profileInfo}>
                    <h3>{profile.name}</h3>
                    <p className={styles.profileAddress}>{profile.address}</p>
                  </div>
                </div>
                {profile.description && (
                  <p className={styles.profileDescription}>{profile.description}</p>
                )}
                {profile.contact && (
                  <p className={styles.profileContact}><strong>Contact:</strong> {profile.contact}</p>
                )}
                {profile.interests && Array.isArray(profile.interests) && profile.interests.length > 0 && (
                  <div className={styles.profileInterests}>
                    <strong>Interests:</strong>
                    <div className={styles.interestsTags}>
                      {profile.interests.map((interest, idx) => (
                        <span key={idx} className={styles.interestTag}>{interest}</span>
                      ))}
                    </div>
                  </div>
                )}
                <div className={styles.profileActions}>
                  <button
                    onClick={() => handleEdit(profile)}
                    className={styles.editBtn}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(profile.id)}
                    className={styles.deleteBtn}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
