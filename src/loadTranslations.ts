import es from '../public/_gt/es.json';
import zh from '../public/_gt/zh.json';
import ja from '../public/_gt/ja.json';
import fr from '../public/_gt/fr.json';
import de from '../public/_gt/de.json';
import ptBR from '../public/_gt/pt-BR.json';
import it from '../public/_gt/it.json';
import tr from '../public/_gt/tr.json';

const translations: Record<string, Record<string, unknown>> = {
  es, zh, ja, fr, de, 'pt-BR': ptBR, it, tr,
};

export default async function loadTranslations(locale: string) {
  return translations[locale] ?? {};
}
