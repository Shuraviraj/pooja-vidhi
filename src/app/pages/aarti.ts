import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { content } from '../core/content';
import { htmlLang, link, t, ui, type Lang } from '../core/i18n';
import { seo } from './seo';

const normalize = (value: string) =>
  value.normalize('NFC').toLowerCase()
    .replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966))
    .replace(/[\u200c\u200d]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();

const aartiyan = Object.values(content.texts)
  .filter((text) => text.kind === 'aarti')
  .map((text) => ({
    text,
    search: normalize([
      text.title.hinglish,
      text.title.hi,
      text.subtitle?.hinglish,
      text.subtitle?.hi,
      ...(text.aka ?? []),
      ...(text.parts[0]?.verses[0] ?? []),
      'arti aarti आरती',
    ].join(' ')),
  }));

@Component({
  selector: 'app-aarti-page',
  imports: [RouterLink],
  template: `
    <main class="wrap" [attr.lang]="htmlLang(lang())">
      <section class="hero">
        <h1>{{ t(ui.aartiCollection, lang()) }}</h1>
        <p class="muted">{{ t(ui.aartiDescription, lang()) }}</p>
      </section>

      <div class="aarti-search">
        <label for="aarti-query">{{ lang() === 'hi' ? 'आरती खोजें' : 'Aarti dhoondhein' }}</label>
        <input #search id="aarti-query" type="search" autocomplete="off"
          [placeholder]="lang() === 'hi' ? 'जैसे गणेश, लक्ष्मी, दिन १' : 'Jaise Ganesh, Laxmi, Din 1'"
          [value]="query()" (input)="query.set(search.value)" />
      </div>

      @for (group of groups(); track group.id) {
        @if (group.items.length) {
          <section [attr.aria-labelledby]="'aartiyan-' + group.id">
            <h2 [id]="'aartiyan-' + group.id">{{ t(group.title, lang()) }}</h2>
            <ul class="devotional-grid">
              @for (aarti of group.items; track aarti.slug) {
                <li>
                  <a class="card card-link" [routerLink]="link(lang(), '/aarti/' + aarti.slug)">
                    <div>
                      <h3>{{ t(aarti.title, lang()) }}</h3>
                      @if (aarti.subtitle; as subtitle) {
                        <p class="muted small">{{ t(subtitle, lang()) }}</p>
                      }
                    </div>
                    <span aria-hidden="true">›</span>
                  </a>
                </li>
              }
            </ul>
          </section>
        }
      }
      <div role="status">
        @if (noResults()) {
          <p class="muted">{{ lang() === 'hi' ? 'कोई आरती नहीं मिली। दूसरा नाम लिखकर देखें।' : 'Koi aarti nahi mili. Doosra naam likhkar dekhein.' }}</p>
        }
      </div>
    </main>
  `,
})
export class AartiPage {
  readonly lang = input.required<Lang>();

  protected readonly ui = ui;
  protected readonly htmlLang = htmlLang;
  protected readonly link = link;
  protected readonly t = t;
  protected readonly query = signal('');

  private readonly results = computed(() => {
    const tokens = normalize(this.query()).split(' ');
    return aartiyan.filter(({ search }) => tokens.every((token) => search.includes(token))).map(({ text }) => text);
  });

  protected readonly noResults = computed(() => this.results().length === 0);
  protected readonly groups = computed(() => [
    {
      id: 'pooja',
      title: { hinglish: 'Roz ki pooja', hi: 'रोज़ की पूजा' },
      items: this.results().filter((aarti) => !aarti.day),
    },
    {
      id: 'navratri',
      title: { hinglish: 'Navratri ki nau Deviyan', hi: 'नवरात्रि की नौ देवियाँ' },
      items: this.results().filter((aarti) => aarti.day).sort((a, b) => a.day!.day - b.day!.day),
    },
  ]);

  constructor() {
    seo(() => {
      const lang = this.lang();
      const title = t(ui.aartiCollection, lang);
      return {
        lang,
        path: '/aarti',
        title: lang === 'hi'
          ? 'आरती संग्रह — गणेश, दुर्गा, सरस्वती, लक्ष्मी और नवदुर्गा | पूजा विधि'
          : 'Aarti Sangrah — Ganesh, Durga, Saraswati, Lakshmi & Navdurga | Pooja Vidhi',
        description: t(ui.aartiDescription, lang),
        crumbs: [
          { name: t(ui.siteName, lang), path: '/' },
          { name: title, path: '/aarti' },
        ],
      };
    });
  }
}
