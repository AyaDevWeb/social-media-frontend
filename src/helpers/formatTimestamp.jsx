import { format, isToday, isYesterday } from "date-fns";
import { es } from "date-fns/locale";

/**
 * Formatea cualquier tipo de fecha (Date, string, timestamp numérico)
 * Ej: "2025-07-18T14:23:52Z", new Date(), 1721199832000
 */
export const formatTimestamp = (value) => {
    // Normaliza a objeto Date
    const date =
        typeof value === "string" || typeof value === "number"
            ? new Date(value)
            : value;

    if (!date || isNaN(date.getTime())) return "fecha inválida";

    if (isToday(date)) {
        return format(date, "HH:mm", { locale: es });
    }

    if (isYesterday(date)) {
        return "ayer a las " + format(date, "HH:mm", { locale: es });
    }

    return format(date, "eeee 'a las' HH:mm", { locale: es });
};
