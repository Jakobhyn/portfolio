import { LANG_STORAGE_KEY, shouldRedirectToEn } from "../lib/lang";

/**
 * Inline-Skript nur für die deutsche Startseite: läuft vor dem Rendern und leitet
 * nicht-deutsche Browser nach `/en/` weiter, sofern keine Sprache gewählt wurde.
 * Ohne JavaScript oder bei gesperrtem Speicher bleibt die Seite deutsch.
 *
 * Das Skript entsteht einmal beim Build aus Konstanten im Quelltext – es fließt
 * kein Wert von außen hinein. Der Schlüssel wird deshalb nur eingesetzt, wenn er
 * ein einfacher Bezeichner ist.
 */
const SAFE_KEY = /^[a-z][a-z0-9_-]*$/i;

if (!SAFE_KEY.test(LANG_STORAGE_KEY)) {
  throw new Error(`LANG_STORAGE_KEY must be a simple identifier, got: ${LANG_STORAGE_KEY}`);
}

export const LANG_REDIRECT_SCRIPT =
  "(function(){try{var s=null;try{s=localStorage.getItem('" +
  LANG_STORAGE_KEY +
  "')}catch(e){}" +
  "var l=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];" +
  "if((" +
  shouldRedirectToEn.toString() +
  ")(l,s)){location.replace('/en/'+location.hash)}}catch(e){}})();";

export function LangRedirect() {
  return <script dangerouslySetInnerHTML={{ __html: LANG_REDIRECT_SCRIPT }} />;
}
