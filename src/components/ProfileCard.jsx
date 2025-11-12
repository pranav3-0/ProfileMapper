import { Link } from "react-router-dom";
import styles from "./ProfileCard.module.css";

export default function ProfileCard({ profile, onShowSummary }) {
  return (
    <div className={styles.card}>
      <img src={profile.photo} alt={profile.name} className={styles.photo} />
      <h3>{profile.name}</h3>
      <p>{profile.description}</p>
      <small>{profile.address}</small>
      <div className={styles.actions}>
        <button onClick={() => onShowSummary(profile)}>Summary</button>
        <Link to={`/profiles/${profile.id}`}><button>View</button></Link>
      </div>
    </div>
  );
}
