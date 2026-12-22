import Icon from "./Icon.jsx";
import "./MonthPicker.css";

export default function MonthPicker({ label, onChangeMonth, onGoToToday, isCurrentMonth }) {
  return (
    <div className="month-picker">
      <div className="month-picker-label">
        <span className="month-picker-icon"><Icon name="calendar" size={18} /></span>
        <h2>{label}</h2>
      </div>
      <div className="month-picker-actions">
        {!isCurrentMonth && (
          <button className="month-today" type="button" onClick={onGoToToday}>
            This month
          </button>
        )}
        <button
          className="month-step"
          type="button"
          aria-label="Previous month"
          onClick={() => onChangeMonth(-1)}
        >
          <Icon name="arrowLeft" size={17} />
        </button>
        <button
          className="month-step"
          type="button"
          aria-label="Next month"
          onClick={() => onChangeMonth(1)}
        >
          <Icon name="arrowRight" size={17} />
        </button>
      </div>
    </div>
  );
}
