import { forwardRef } from "react";
import { Input } from "@/components/ui/input";

interface DateInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type'> {
  value?: string;
  onChange?: (value: string) => void;
}

const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
  ({ value, onChange, ...props }, ref) => {
    
    // Fix timezone interpretation by ensuring the date is treated as local
    const getLocalDateString = (dateStr: string | undefined): string => {
      if (!dateStr || !dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return "";
      }

      // The issue: browser interprets "1991-02-21" as UTC, then converts to local time
      // Solution: Add timezone offset to counteract browser's UTC interpretation
      
      const [year, month, day] = dateStr.split('-').map(Number);
      
      // Create date as if it were UTC (this is what the browser does internally)
      const utcDate = new Date(Date.UTC(year, month - 1, day));
      
      // Get timezone offset in minutes (positive for timezones behind UTC)
      const timezoneOffsetMinutes = new Date().getTimezoneOffset();
      
      // Add the offset to counteract the browser's automatic conversion
      const adjustedDate = new Date(utcDate.getTime() + (timezoneOffsetMinutes * 60000));
      
      // Format back to YYYY-MM-DD
      const adjustedYear = adjustedDate.getUTCFullYear();
      const adjustedMonth = String(adjustedDate.getUTCMonth() + 1).padStart(2, '0');
      const adjustedDay = String(adjustedDate.getUTCDate()).padStart(2, '0');
      
      return `${adjustedYear}-${adjustedMonth}-${adjustedDay}`;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      
      if (inputValue && inputValue.match(/^\d{4}-\d{2}-\d{2}$/)) {
        // Reverse the timezone adjustment when saving
        const [year, month, day] = inputValue.split('-').map(Number);
        const inputDate = new Date(Date.UTC(year, month - 1, day));
        const timezoneOffsetMinutes = new Date().getTimezoneOffset();
        const originalDate = new Date(inputDate.getTime() - (timezoneOffsetMinutes * 60000));
        
        const originalYear = originalDate.getUTCFullYear();
        const originalMonth = String(originalDate.getUTCMonth() + 1).padStart(2, '0');
        const originalDay = String(originalDate.getUTCDate()).padStart(2, '0');
        
        const storageValue = `${originalYear}-${originalMonth}-${originalDay}`;
        onChange?.(storageValue);
      } else {
        onChange?.(inputValue);
      }
    };

    return (
      <Input
        {...props}
        ref={ref}
        type="date"
        value={getLocalDateString(value)}
        onChange={handleChange}
      />
    );
  }
);

DateInput.displayName = "DateInput";

export { DateInput };