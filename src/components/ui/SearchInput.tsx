import { InputHTMLAttributes, forwardRef } from "react";

interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className = "", error, ...props }, ref) => {
    return (
      <div className="relative">
        <svg
          aria-hidden="true"
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <input
          ref={ref}
          type="search"
          className={`w-full pl-10 pr-4 py-3 bg-[#F9F9F9] border border-[#E5E7EB] rounded-xl text-black placeholder-[#999] focus:outline-none focus:ring-2 focus:ring-[#2BB965] focus:border-transparent transition-all duration-200 ${error ? "border-red-500" : ""} ${className}`}
          {...props}
        />
        {error && <p className="text-sm text-red-500 mt-1.5">{error}</p>}
      </div>
    );
  }
);

SearchInput.displayName = "SearchInput";
export default SearchInput;
