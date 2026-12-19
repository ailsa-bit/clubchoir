import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * Makes French pages reachable by address: /fr/register opens /register with
 * French selected, keeping the query string and hash.
 */
const FrenchRedirect = () => {
  const { pathname, search, hash } = useLocation();
  const { setLanguage } = useLanguage();

  useEffect(() => {
    setLanguage("fr");
  }, [setLanguage]);

  const rest = pathname.replace(/^\/fr(?=\/|$)/, "") || "/";
  return <Navigate to={`${rest}${search}${hash}`} replace />;
};

export default FrenchRedirect;
