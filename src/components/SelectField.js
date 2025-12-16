/**
 * Reusable select field component for enum values
 */
export default function SelectField({ label, value, onChange, options, placeholder, disabled, loading = false }) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="field-wrapper">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="field-select"
          disabled={disabled || loading}
        >
          {loading ? (
            <option value="">Loading...</option>
          ) : (
            <>
              {placeholder && (
                <option value="" disabled>
                  {placeholder}
                </option>
              )}
              {options.map((opt) => {
                const value = typeof opt === 'string' ? opt : opt.value;
                const label = typeof opt === 'string' ? opt : opt.label;
                return (
                  <option key={value} value={value}>
                    {label}
                  </option>
                );
              })}
            </>
          )}
        </select>
        {loading && <span className="field-loading">⏳</span>}
      </div>
    </label>
  );
}

