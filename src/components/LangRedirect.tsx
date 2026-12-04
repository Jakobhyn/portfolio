import { LANG_STORAGE_KEY, shouldRedirectToEn } from "../lib/lang";

/**
 * Inline-Skript nur für die deutsche Startseite: läuft vor dem Rendern und leitet
 * nicht-deutsche Browser nach `/en/` weiter, sofern keine Sprache gewählt wurde.
 * Ohne JavaScript oder bei gesperrtem Speicher bleibt die Seite deutsch.
 */
export function LangRedirect() {
  const script = `(function(){try{var s=null;try{s=localStorage.getItem(${JSON.stringify(
    LANG_STORAGE_KEY,
  )})}catch(e){}var l=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""];if((${shouldRedirectToEn.toString()})(l,s)){location.replace("/en/"+location.hash)}}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
