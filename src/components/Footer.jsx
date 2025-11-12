import { Link } from "react-router-dom";
import styles from "./Footer.module.css";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.content}>
          <div className={styles.section}>
            <h3>ProfileMapper</h3>
            <p>Explore profiles and locations on an interactive map.</p>
          </div>
          <div className={styles.section}>
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/profiles">Profiles</Link></li>
            </ul>
          </div>
          <div className={styles.section}>
            <h4>About</h4>
            <p>Built by Pranav</p>
          </div>
        </div>
        <div className={styles.bottom}>
          <p>&copy; {currentYear} ProfileMapper by Pranav</p>
        </div>
      </div>
    </footer>
  );
}

