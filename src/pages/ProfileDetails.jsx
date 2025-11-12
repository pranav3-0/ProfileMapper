import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { profilesAPI } from "../services/api";
import MapComponent from "../components/MapComponent";
import styles from "./ProfileDetails.module.css";

export default function ProfileDetails() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    profilesAPI.getById(id).then(res => setProfile(res.data)).catch(() => setProfile(null));
  }, [id]);

  if (!profile) return <div>Profile not found.</div>;

  return (
    <div className={styles.container}>
      <Link to="/">← Back</Link>
      <div className={styles.details}>
        <img src={profile.photo} alt={profile.name} className={styles.photo} />
        <div>
          <h1>{profile.name}</h1>
          <p>{profile.description}</p>
          {profile.contact && <p><b>Contact:</b> {profile.contact}</p>}
          {profile.address && <p><b>Address:</b> {profile.address}</p>}
          {profile.interests && Array.isArray(profile.interests) && profile.interests.length > 0 && (
            <p><b>Interests:</b> {profile.interests.join(", ")}</p>
          )}
        </div>
      </div>
      {profile.latitude && profile.longitude && (
        <MapComponent latitude={profile.latitude} longitude={profile.longitude} name={profile.name} />
      )}
    </div>
  );
}
