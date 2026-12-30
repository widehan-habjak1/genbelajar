import Link from "next/link";
import Icon from "./Icon";
import styles from "./JuiFloating.module.css";

/** Tombol Jui di setiap halaman. Untuk sekarang membuka halaman Jui; panel obrolan menyusul di langkah 8. */
export default function JuiFloating() {
  return (
    <Link href="/genjuai" className={styles.button} aria-label="Tanya Jui">
      <Icon code={"\uE65F"} size={28} />
    </Link>
  );
}
