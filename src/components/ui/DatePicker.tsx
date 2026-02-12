import { InputHTMLAttributes, forwardRef } from "react";

interface DatePickerProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  error?: string;
}

const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  ({ className = "", label, error, id, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-[#666]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          type="date"
          className={`w-full px-4 py-3 bg-[#F9F9F9] border border-[#E5E7EB] rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#2BB965] focus:border-transparent transition-all duration-200 ${error ? "border-red-500" : ""} ${className}`}
          {...props}
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>
    );
  }
);

DatePicker.displayName = "DatePicker";
export default DatePicker;
