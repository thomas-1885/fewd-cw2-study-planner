export const STATUS_OPTIONS = [
  { value: "not-started", label: "Not started", icon: "○" },
  { value: "underway", label: "Underway", icon: "◐" },
  { value: "completed", label: "Completed", icon: "●" },
];

// A segmented control: three buttons that work like radio buttons.
// Built from real radio inputs, so it works with the keyboard (Tab to it,
// arrow keys to switch) and screen readers announce it as a group.
const StatusSelect = ({ taskId, value, onChange, label = "Task status" }) => (
  <div className="status-select" role="radiogroup" aria-label={label}>
    {STATUS_OPTIONS.map((option) => (
      <label
        key={option.value}
        className={`status-option status-${option.value} ${
          value === option.value ? "selected" : ""
        }`}
      >
        <input
          type="radio"
          name={`status-${taskId}`}
          value={option.value}
          checked={value === option.value}
          onChange={() => onChange(option.value)}
        />
        <span aria-hidden="true">{option.icon}</span> {option.label}
      </label>
    ))}
  </div>
);

export default StatusSelect;