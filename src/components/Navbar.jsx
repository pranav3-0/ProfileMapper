import { Link, useLocation } from "react-router-dom";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>🗺️</span>
          <span className={styles.logoText}>ProfileMapper</span>
        </Link>
        <ul className={styles.navLinks}>
          <li>
            <Link 
              to="/" 
              className={`${styles.navLink} ${location.pathname === "/" ? styles.active : ""}`}
            >
              Home
            </Link>
          </li>
          <li>
            <Link 
              to="/admin" 
              className={`${styles.navLink} ${location.pathname === "/admin" ? styles.active : ""}`}
            >
              Admin
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

