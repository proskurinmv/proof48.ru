import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = dirname(fileURLToPath(import.meta.url));
const main = readFileSync(join(base, '../main/index.html'), 'utf8');
const records = JSON.parse(readFileSync(join(base, 'technologies.json'), 'utf8'));
const escape = s => String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const svg = id => `<svg aria-hidden="true"><use href="#${id}"></use></svg>`;
const header = main.match(/<header class="header"[\s\S]*?<\/header>/)[0]
    .replace(/(<a[^>]*?\s)href="#([^"]+)"/g, (_, prefix, id) => `${prefix}href="${id === 'consultation' ? '#technology-lead' : '../../main/index.html#'+id}"`);
const footer = main.match(/<footer class="footer"[\s\S]*?<\/footer>/)[0]
    .replace(/(<a[^>]*?\s)href="#([^"]+)"/g, (_, prefix, id) => `${prefix}href="../../main/index.html#${id}"`);
const cta = () => `<a class="button button_primary button_arrow technology-page__cta" href="#technology-lead"><span>Получить расчёт</span>${svg('icon_arrow_right_3')}</a>`;
const img = (src,alt,cls='',hero=false) => `<img class="${cls}" src="${escape(src)}" alt="${escape(alt)}" ${hero?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`;
const h2 = (text,id) => `<h2 class="technology-page__heading" id="${id}">${escape(text)}</h2>`;
const table = ([heads,...rows],className) => `<table class="technology-page__table ${className}"><thead><tr>${heads.map(x=>`<th scope="col">${escape(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(([name,desc])=>`<tr><th scope="row">${escape(name)}</th><td>${escape(desc)}</td></tr>`).join('\n')}</tbody></table>`;
const iconIds = {'Дата-центры':'icon_settings_2','Сельскохозяйственные комплексы':'icon_wheat','Аэропорты и инфраструктурные объекты':'icon_plane'};
const sprite=readFileSync(join(base,'../custom/svg_icons.html'),'utf8');
function project(p) {
 const tag = p.url ? 'a' : 'div';
 const icon = iconIds[p.category];
 return `<${tag} class="projects-gallery__card"${p.url ? ` href="${escape(p.url)}"` : ''}>
 ${img(p.image,p.title,'projects-gallery__image')}
 <span class="projects-gallery__shade" aria-hidden="true"></span>
 <div class="projects-gallery__badge">${icon && sprite.includes('id="'+icon+'"') ? `<svg class="projects-gallery__badge-icon" aria-hidden="true"><use href="#${icon}"></use></svg>` : ''}<span>${escape(p.category)}</span></div>
 <div class="projects-gallery__body">
 <h3 class="projects-gallery__card-title">${escape(p.title)}</h3>
 <p class="projects-gallery__card-text">${escape(p.description)}</p>
 <div class="projects-gallery__footer"><span class="projects-gallery__link"${p.url?'':' aria-disabled="true" title="Страница объекта ещё не опубликована"'}>Подробнее ${svg('icon_arrow_right_3')}</span>
 <span class="projects-gallery__location">${svg('map-20')}<span>${escape(p.location)}</span></span></div>
 </div></${tag}>`;
}
const styles = ['custom/color.css','custom/ui.css','custom/buttons.css','custom/scroll.css','header/header.css','footer/footer.css','component/copy/style.css','main/projects-gallery.css'];
const scripts = ['custom/svg-loader.js','custom/scroll.js','header/header.js','component/copy/copy.js'];
function render(d) {
 return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(d.title)} — ПРУФ</title>
<meta name="description" content="${escape(d.heroDescription)}">
${styles.map(x=>`<link rel="stylesheet" href="../../${x}">`).join('\n')}
<link rel="stylesheet" href="../technology-page.css">
${scripts.map(x=>`<script src="../../${x}" defer></script>`).join('\n')}
<script src="../technology-page.js" defer></script>
</head>
<body>
<div class="scroll-progress" aria-hidden="true"><span class="scroll-progress__bar"></span></div>
${header}
<main class="technology-page">
<section class="technology-page__hero" aria-labelledby="technology-title">
 ${img(d.hero,'','technology-page__hero-image',true)}
 <div class="main-container technology-page__hero-content">
  <h1 class="technology-page__title" id="technology-title">${escape(d.title)}</h1>
  <p class="technology-page__hero-description">${escape(d.heroDescription)}</p>
  ${cta()}
  <p class="technology-page__hero-note">${escape(d.heroNote)}</p>
 </div>
</section>
<section class="technology-page__section technology-page__advantages main-container" aria-labelledby="technology-advantages">
 ${h2(d.advantageHeading,'technology-advantages')}
 <div class="technology-page__advantages-layout">
  <ol class="technology-page__advantage-list">
   ${d.advantageItems.map((item,index)=>`<li class="technology-page__advantage"><span class="technology-page__number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><div><h3 class="technology-page__subheading">${escape(item.title)}</h3><p>${escape(item.description)}</p></div></li>`).join('\n')}
  </ol>
  <div class="technology-page__advantage-media">${d.advantages.map((src,i)=>img(src,d.advantageItems[i].title,'technology-page__advantage-image')).join('\n')}</div>
 </div>
</section>
<section class="projects-gallery technology-page__projects" aria-labelledby="technology-projects">
 <div class="main-container">
  ${h2(d.projectHeading,'technology-projects')}
  ${d.projectIntro?`<p class="technology-page__intro">${escape(d.projectIntro)}</p>`:''}
  <div class="projects-gallery__viewport"><div class="projects-gallery__grid">${d.projects.map(project).join('\n')}</div></div>
 </div>
</section>
<section class="technology-page__section main-container" aria-labelledby="technology-materials">
 ${h2(d.materialHeading,'technology-materials')}
 <div class="technology-page__cards">
  ${d.materialItems.map((item,i)=>`<div class="technology-page__card"><figure class="technology-page__figure">${img(d.materials[i],d.materialCaptions[i]||item.title,'technology-page__photo')}${d.materialCaptions[i]?`<figcaption>${escape(d.materialCaptions[i])}</figcaption>`:''}</figure><h3 class="technology-page__subheading">${escape(item.title)}</h3><p>${escape(item.description)}</p></div>`).join('\n')}
 </div>
 <div class="technology-page__callout"><div><h3 class="technology-page__subheading">${escape(d.callout[0])}</h3><p>${escape(d.callout[1])}</p></div>${cta()}</div>
</section>
<section class="technology-page__section main-container" aria-labelledby="technology-applications">
 ${h2(d.applicationHeading,'technology-applications')}
 ${table(d.application,'technology-page__table_application')}
</section>
<section class="technology-page__section technology-page__section_brand" aria-labelledby="technology-process">
 <div class="main-container">
  ${h2(d.processHeading,'technology-process')}
  <p class="technology-page__intro">${escape(d.processIntro)}</p>
  <div class="technology-page__cards">
   ${d.processItems.map((item,i)=>`<div class="technology-page__card"><figure class="technology-page__figure"><div class="technology-page__photo-wrap">${img(d.process[i],d.processCaptions[i],'technology-page__photo')}${d.annotation===i?'<span class="technology-page__seams" aria-hidden="true"><span></span><span></span></span>':''}</div><figcaption>${escape(d.processCaptions[i])}</figcaption></figure><h3 class="technology-page__subheading">${escape(item.title)}</h3><p>${escape(item.description)}</p></div>`).join('\n')}
  </div>
 </div>
</section>
<section class="technology-page__section main-container" aria-labelledby="technology-prices">
 ${h2(d.priceHeading,'technology-prices')}
 ${table(d.prices,'technology-page__table_prices')}
 <div class="technology-page__price-details"><p>${escape(d.priceNote)}</p><p class="technology-page__conditions">${escape(d.priceConditions)}</p>${cta()}</div>
</section>
<section class="technology-page__section technology-page__section_brand" id="technology-lead" aria-labelledby="technology-lead-title">
 <div class="main-container technology-page__lead">
  <div>${h2(d.leadHeading,'technology-lead-title')}<p class="technology-page__lead-description">${escape(d.leadDescription)}</p></div>
  <form class="technology-page__form" data-technology-form>
   <div class="technology-page__field"><label for="technology-phone">Телефон *</label><input id="technology-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+7 (___) ___-__-__" required></div>
   <div class="technology-page__field"><label for="technology-area">Площадь кровли, м²</label><input id="technology-area" name="area" type="number" min="0" step="any" inputmode="decimal" placeholder="Например, 1 500"></div>
   <div class="technology-page__field"><label for="technology-comment">Комментарий</label><textarea id="technology-comment" name="comment" rows="3" placeholder="${escape(d.comment)}"></textarea></div>
   <div class="technology-page__file"><label class="technology-page__file-label" for="technology-file">${svg('consultation-paperclip')}<span>Приложить фото или план кровли</span></label><input class="technology-page__file-input" id="technology-file" name="attachment" type="file" accept="image/*,.pdf"><span class="technology-page__filename" data-file-name aria-live="polite"></span><button class="technology-page__remove" type="button" data-remove-file hidden>Удалить файл</button></div>
   <label class="technology-page__consent"><input name="consent" type="checkbox" required><span>Согласен на обработку персональных данных</span></label>
   <button class="button button_primary button_arrow technology-page__submit" type="submit" disabled><span>Получить расчёт</span>${svg('icon_arrow_right_3')}</button>
   <p class="technology-page__form-note">${escape(d.leadNote)}</p>
   <p class="technology-page__form-status" role="status" data-form-status hidden></p>
  </form>
 </div>
</section>
</main>
${footer}
</body>
</html>
`;
}
for (const d of records) {
 const target = join(base,d.slug);
 mkdirSync(target,{recursive:true});
 writeFileSync(join(target,'index.html'),render(d));
}
console.log(`Generated ${records.length} static pages from a single template.`);
