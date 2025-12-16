/**
 * Reusable input field component
 */
export default function Field({ label, value, onChange, type = 'text', placeholder, disabled, required }) {
  return (
    <label className="field">
      <span>
        {label}
        {required && <span className="required">*</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
      />
    </label>
  );
}

