import { useEffect } from 'react';

/** La página está en inglés: se lo dice al navegador y a los lectores de pantalla (<html lang="en">) mientras se ve. */
export function useEnglish() {
  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = 'en';
    return () => {
      document.documentElement.lang = prev;
    };
  }, []);
}
