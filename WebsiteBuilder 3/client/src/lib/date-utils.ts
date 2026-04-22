import { format } from "date-fns";
import { es } from "date-fns/locale";

/**
 * Formats a date string (YYYY-MM-DD) for display without timezone conversion issues
 */
export function formatDateForDisplay(dateString: string | null | undefined, formatStr: string = "dd/MM/yyyy"): string {
  if (!dateString || !dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return "N/A";
  }

  // Parse date components manually to avoid timezone issues
  const [year, month, day] = dateString.split('-').map(Number);
  
  // Create date in local timezone (not UTC)
  const localDate = new Date(year, month - 1, day);
  
  return format(localDate, formatStr, { locale: es });
}

/**
 * Formats a date string for display with Spanish locale
 */
export function formatDateForDisplaySpanish(dateString: string | null | undefined): string {
  return formatDateForDisplay(dateString, "dd 'de' MMMM 'de' yyyy");
}