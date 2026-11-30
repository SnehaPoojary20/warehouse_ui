import "./Loader.css";

type LoaderProps = {
  label?: string;
};

export default function Loader({ label = "Loading…" }: LoaderProps) {
  return (
    <div className="loader" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}