import styles from "./Segmented.module.css";

/** Tab berbentuk pil. "md" putih untuk di pita kuning, "lg" sama besar tapi abu untuk di dalam kartu, "sm" versi kecilnya. */
export default function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  size = "md",
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  size?: "md" | "lg" | "sm";
}) {
  return (
    <div className={styles.group} data-size={size} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
