import { LoginForm } from "./LoginForm";
import styles from "../admin.module.css";

export default function LoginPage() {
  return (
    <div className={styles.loginBox}>
      <h1 className={styles.h1}>Detecto admin</h1>
      <div className={styles.panel}>
        <LoginForm />
      </div>
    </div>
  );
}
