// Template dipasang ulang setiap pindah halaman → animasi masuk halaman berjalan lagi.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
