import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { content } from '../core/content';
import { htmlLang, link, t, ui, type Lang } from '../core/i18n';
import { seo } from './seo';

@Component({
  selector: 'app-chalisa-page',
  imports: [RouterLink],
  template: `
    <main class="wrap" [attr.lang]="htmlLang(lang())">
      <section class="hero">
        <h1>{{ t(ui.chalisaCollection, lang()) }}</h1>
      </section>

      <ul class="devotional-grid">
        @for (entry of chalisas; track entry.chalisa.slug) {
          <li>
            <a class="card card-link" [routerLink]="link(lang(), '/chalisa/' + entry.chalisa.slug)">
              <div>
                <h2>{{ t(entry.chalisa.title, lang()) }}</h2>
                @if (entry.opening) {
                  <p class="muted small" lang="hi">{{ entry.opening }}</p>
                }
              </div>
              <span aria-hidden="true">›</span>
            </a>
          </li>
        }
      </ul>
    </main>
  `,
})
export class ChalisaPage {
  readonly lang = input.required<Lang>();

  protected readonly chalisas = Object.values(content.texts)
    .filter((text) => text.kind === 'chalisa')
    .sort((a, b) => Number(b.slug === 'hanuman') - Number(a.slug === 'hanuman'))
    .map((chalisa) => ({ chalisa, opening: chalisa.parts[0]?.verses[0]?.[0] }));
  protected readonly ui = ui;
  protected readonly htmlLang = htmlLang;
  protected readonly link = link;
  protected readonly t = t;

  constructor() {
    seo(() => {
      const lang = this.lang();
      return {
        lang,
        path: '/chalisa',
        title: lang === 'hi'
          ? 'चालीसा संग्रह — हनुमान, शिव, गणेश, दुर्गा और अन्य | पूजा विधि'
          : 'Chalisa Sangrah — Hanuman, Shiv, Ganesh, Durga & More | Pooja Vidhi',
        description: lang === 'hi'
          ? 'हनुमान, शिव, गणेश, दुर्गा, लक्ष्मी और सरस्वती चालीसा का पूरा पाठ देवनागरी में पढ़ें।'
          : 'Hanuman, Shiv, Ganesh, Durga, Lakshmi aur Saraswati Chalisa ka poora paath Devanagari mein padhein.',
        crumbs: [
          { name: t(ui.siteName, lang), path: '/' },
          { name: t(ui.chalisaCollection, lang), path: '/chalisa' },
        ],
      };
    });
  }
}
