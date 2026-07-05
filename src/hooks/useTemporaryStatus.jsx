import { useState, useEffect, useRef, useCallback } from "react";

export default function useTemporaryStatus(initial = "not_saved", duration = 3000) {
    const [status, setStatus] = useState(initial);
    const timeoutRef = useRef(null);

    const setTemporaryStatus = useCallback(
        (newStatus) => {
            setStatus(newStatus);

            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            timeoutRef.current = setTimeout(() => {
                setStatus(initial);
                timeoutRef.current = null;
            }, duration);
        },
        [duration, initial]
    );

    // Limpiar timeout si el componente que use este hook se desmonta
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    return [status, setTemporaryStatus];
}
