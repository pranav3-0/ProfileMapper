import styles from "./ErrorAlert.module.css";

export default function ErrorAlert({ message }) {
  if (!message) return null;
  return <div className={styles.errorBox}>⚠️ {message}</div>;
}
