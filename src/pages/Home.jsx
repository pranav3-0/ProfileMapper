import { useEffect, useState } from "react";
import { profilesAPI } from "../services/api";
import ProfileCard from "../components/ProfileCard";
import MapComponent from "../components/MapComponent";
import styles from "./Home.module.css";

export default function Home() {
  const [profiles, setProfiles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    profilesAPI.getAll().then(res => setProfiles(res.data));
  }, []);

  const filtered = profiles.filter(p =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.address.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className={styles.container}>
      <h1>Profile Explorer</h1>
      <input
        className={styles.search}
        placeholder="Search profiles..."
        value={query}
        onChange={e => setQuery(e.target.value)}
      />

      <div className={styles.grid}>
        {filtered.map(profile => (
          <ProfileCard key={profile.id} profile={profile} onShowSummary={setSelected} />
        ))}
      </div>

      {selected && (
        <div className={styles.mapSection}>
          <h2>{selected.name}'s Location</h2>
          <MapComponent latitude={selected.latitude} longitude={selected.longitude} name={selected.name} />
        </div>
      )}
    </div>
  );
}
