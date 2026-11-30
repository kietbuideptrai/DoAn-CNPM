import { useLanguage } from "../context/LanguageContext";
import { languages, isLanguageCode } from "../utils/language";

export function LanguagePicker() {
  const { language, setLanguage } = useLanguage();
  return (
    <div className="language-picker">
      <label htmlFor="language-select">Ngôn ngữ</label>
      <select id="language-select" value={language}
        onChange={(event) => {
          const value = event.currentTarget.value;
          if (isLanguageCode(value)) setLanguage(value);
        }}>
        {languages.map((option) => (
          <option key={option.code} value={option.code}>{option.label}</option>
        ))}
      </select>
    </div>
  );
}
