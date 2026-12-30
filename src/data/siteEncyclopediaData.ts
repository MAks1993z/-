import { SourceLink } from './monographsData';

export type EncyclopediaSectionKey =
  | 'history'
  | 'churches'
  | 'architecture'
  | 'crosses'
  | 'documents'
  | 'ghetto';

export interface EncyclopediaImage {
  url: string;
  caption: string;
  aspect?: 'landscape' | 'portrait' | 'square';
}

export interface EncyclopediaHighlightGroup {
  heading: string;
  items: string[];
}

export interface EncyclopediaTable {
  heading: string;
  columns: string[];
  rows: string[][];
}

export interface EncyclopediaEntry {
  id: string;
  section: EncyclopediaSectionKey;
  pageCode: string;
  shortTitle: string;
  title: string;
  subtitle?: string;
  period: string;
  location?: string;
  coordinates?: string;
  coordinatesUrl?: string;
  feastDay?: string;
  clergy?: string;
  serviceSchedule?: { label: string; time: string }[];
  style?: string;
  statusNote?: string;
  provenanceNote?: string;
  heroImageUrl?: string;
  heroCaption?: string;
  galleryImages?: EncyclopediaImage[];
  paragraphs: string[];
  highlights?: EncyclopediaHighlightGroup[];
  tables?: EncyclopediaTable[];
  timeline?: { year: string; text: string }[];
  sources: SourceLink[];
  backupPdfUrl: string;
}

export interface EncyclopediaSectionMeta {
  key: EncyclopediaSectionKey;
  label: string;
  shortLabel: string;
  description: string;
  coverImageUrl: string;
  countLabel: string;
}

export interface HomeTileItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  sectionKey?: EncyclopediaSectionKey;
  directEntryId?: string;
  pendingNote?: string;
}

export const HOME_HERO_IMAGE = '/assets/pdf-images/001_hero.png';

export const HOME_TILES: HomeTileItem[] = [
  {
    id: 'tile-churches',
    title: 'Храмы',
    subtitle: '11 страниц · PDF 003–013',
    imageUrl: '/assets/pdf-images/001_0.jpg',
    sectionKey: 'churches',
  },
  {
    id: 'tile-crosses',
    title: 'Каменные кресты',
    subtitle: '4 страницы · PDF 027–030',
    imageUrl: '/assets/pdf-images/001_1.jpg',
    sectionKey: 'crosses',
  },
  {
    id: 'tile-architecture',
    title: 'Архитектура',
    subtitle: '13 страниц · PDF 014–026',
    imageUrl: '/assets/pdf-images/001_2.jpg',
    sectionKey: 'architecture',
  },
  {
    id: 'tile-documents',
    title: 'Исторические документы',
    subtitle: '3 дела · PDF 031–034',
    imageUrl: '/assets/pdf-images/001_3.jpg',
    sectionKey: 'documents',
  },
  {
    id: 'tile-ghetto',
    title: 'Ушачское гетто',
    subtitle: 'Страница памяти · PDF 035',
    imageUrl: '/assets/pdf-images/001_5.jpg',
    sectionKey: 'ghetto',
    directEntryId: 'ghetto-035-ushachy',
  },
  {
    id: 'tile-old-photos',
    title: 'Старые фото',
    subtitle: 'Отдельный PDF пока не передан',
    imageUrl: '/assets/pdf-images/001_4.jpg',
    pendingNote:
      'Плитка раздела присутствует на главной странице сайта (PDF 001), но отдельная страница раздела в архиве PDF пока отсутствует.',
  },
  {
    id: 'tile-streets',
    title: 'Имена в памяти улиц',
    subtitle: 'Отдельный PDF пока не передан',
    imageUrl: '/assets/pdf-images/001_6.jpg',
    pendingNote:
      'Плитка раздела присутствует на главной странице сайта (PDF 001), но отдельный PDF со статьями пока не загружен.',
  },
];

export const SITE_SECTIONS: EncyclopediaSectionMeta[] = [
  {
    key: 'history',
    label: 'История Ушачей',
    shortLabel: 'История',
    description:
      'Очерк с главной страницы: спор о 1458 и 1552 годах, магдебургское право 1758 года, война 1812 года, переписи населения и XX век.',
    coverImageUrl: '/assets/pdf-images/001_hero.png',
    countLabel: 'PDF 001–002',
  },
  {
    key: 'churches',
    label: 'Храмы',
    shortLabel: 'Храмы',
    description:
      'Костёлы и православные церкви г.п. Ушачи и Ушачского района: действующие, руинированные и утраченные святыни.',
    coverImageUrl: '/assets/pdf-images/001_0.jpg',
    countLabel: '11 страниц',
  },
  {
    key: 'architecture',
    label: 'Архитектура',
    shortLabel: 'Архитектура',
    description:
      'Усадебные комплексы, кирпичные и водяные мельницы, хозяйственные постройки, школа в Завечелье и дом-музей Василя Быкова.',
    coverImageUrl: '/assets/pdf-images/001_2.jpg',
    countLabel: '13 страниц',
  },
  {
    key: 'crosses',
    label: 'Каменные кресты',
    shortLabel: 'Кресты',
    description:
      'Позднесредневековые каменные кресты и гранитные жальники в Великих Дольцах, Гомылево, Глыбочке и Замошье.',
    coverImageUrl: '/assets/pdf-images/001_1.jpg',
    countLabel: '4 страницы',
  },
  {
    key: 'documents',
    label: 'Исторические документы',
    shortLabel: 'Документы',
    description:
      'Расшифровки архивных документов: Ушачское доминиканское училище (1791–1802 гг.) и губернские торги 1864 и 1883 гг.',
    coverImageUrl: '/assets/pdf-images/001_3.jpg',
    countLabel: '3 документа',
  },
  {
    key: 'ghetto',
    label: 'Ушачское гетто',
    shortLabel: 'Гетто',
    description:
      'Страница памяти о еврейской общине местечка Ушачи и событиях октября 1941 — января 1942 года.',
    coverImageUrl: '/assets/pdf-images/001_5.jpg',
    countLabel: '1 страница',
  },
];

export const SITE_ENCYCLOPEDIA_ENTRIES: EncyclopediaEntry[] = [
  // ======================== ИСТОРИЯ (001–002) ========================
  {
    id: 'history-ushachy',
    section: 'history',
    pageCode: '001–002',
    shortTitle: 'История Ушачей',
    title: 'Ушачи: исторический очерк',
    subtitle: 'По материалам главной страницы сайта «Память» и заключению Института истории НАН Беларуси',
    period: '1552 — 1966 гг.',
    location: 'г.п. Ушачи, Витебская область',
    heroImageUrl: '/assets/pdf-images/001_hero.png',
    heroCaption: 'Обложка главной страницы сайта «Память» (PDF 001): костёл Святого Лаврентия и излучина реки Ушача.',
    provenanceNote:
      'В самих PDF встречается разночтение даты основания доминиканского монастыря: на главной странице (001) указан 1761 г. (подвоевода В. Жаба), а на странице костёла Св. Лаврентия (003) — 1716 г. (Иероним Жаба и Катажина Протасевич).',
    paragraphs: [
      'Принято считать, что Ушачи впервые упоминаются в «Полоцкой ревизии 1552 года» как село в Полоцком воеводстве — владение А. Селявы и его сыновей. Вместе с тем в «Полоцких грамотах XIII–XVI вв.» (Т. 1, стр. 190 / № 140) есть указная грамота великого князя литовского и короля польского Казимира от 2 марта 1458 года об освобождении владений полоцкого мещанина Евлашки Кошчича от повинностей по постою и предоставлению транспорта.',
      'В документе о первом упоминании от Института истории НАН Беларуси указано, что грамота 2 марта 1458 года не относится к современному посёлку Ушачи. В тексте «…изъ его села з Ушачи изъ Лодыжинич на станъ не ходит(и), а ни подводъ не дават(и), хотя бы з нашими листы хто бег» (Полоцкие грамоты XIII — начала XVI в., Т. 1, М., 2015, с. 246–247, № 140) речь идёт об одном селе — Лодыжиничи, а предлог «з» («з Ушачи») означает географическую привязку к реке Ушача. Кроме того, в XVI веке Ушачи были боярским (шляхетским) владением, тогда как род мещан Кошчичей в 1552 году всё ещё владел землями «на Ушачи».',
      'С 1594 года Ушачи — центр волости; в 1624 году — владение полоцкого стольника Ю. Кленовского. В 1667 году имение состояло из 3 деревень, имелись пристань, церковь, монастырь, корчма, проводились 2 ярмарки в год. С 1672 года — собственность Д. Радзиминского-Францкевича, построен монастырь базилиан. В XVII–XVIII веках принадлежали Щитам, Жабам и Плятерам.',
      '23 июня 1758 года местечку Ушачи даны магдебургское право и герб — изображение святого Лаврентия в белом поле у золотой реки. С 1776 года Ушачи считались центром Полоцкого воеводства. После 2-го раздела Речи Посполитой (1793 г.) край вошёл в состав Российской империи: заштатный город, местечко, до 1805 г. — центр Лепельского уезда Витебской губернии, затем волости.',
      'Война 1812 года принесла большие людские потери и разрушения. В Ушачах некоторое время размещался штаб генерала П. Х. Витгенштейна, а с 22 на 23 июля 1812 года ночевал император Наполеон Бонапарт.',
      'В середине ноября 1917 года в Ушачской волости установлена советская власть. В 1918 году территория оккупирована немцами (сентябрь–ноябрь), с 25 сентября 1919 года — польскими войсками. В 1919 году Ушаччина вошла в состав РСФСР, в 1921 году на базе имения в Ореховно создан совхоз, в ноябре 1922 года прошли выборы в сельские Советы. С марта 1923 года Ушаччина вошла в состав БССР, 17 июля 1924 года образован Ушачский район.',
      'Большую часть жителей местечка в конце XIX столетия составляли евреи: по переписи 1897 года здесь проживало 1129 евреев (более 77 % всех жителей). После 1917 года и отмены «черты оседлости» численность стала сокращаться: в 1923 году — 861 еврей (63 %), в 1939 году — 487 евреев (24 %). Поскольку местечко стояло на двух берегах реки Ушача, а по местному обычаю покойников не перевозили через реку, на каждой стороне действовало своё еврейское кладбище.',
      '3 июля 1941 года Ушачи оккупированы немецко-фашистскими захватчиками. В годы Великой Отечественной войны здесь была столица Полоцко-Лепельской партизанской зоны; посёлок подвергался неоднократным бомбардировкам и обстрелам, значительная его часть была сожжена и разрушена. За один год было уничтожено 1200 человек, 900 из них — евреи. 29 июня 1944 года район освободили войска 1-го Прибалтийского фронта в ходе Полоцкой операции.',
    ],
    highlights: [
      {
        heading: 'По переписям XIX века',
        items: [
          '1846 г.: 95 жителей, 22 двора, водяная мельница, 2 корчмы.',
          '1857 г.: построена деревянная церковь.',
          '1880 г.: винокуренный завод, водяная мельница, 18 лавок, 2 церкви, костёл, 3 еврейские молитвенные школы.',
          '1890 г.: открыта церковно-приходская школа.',
          '1897 г.: 1268 жителей, 170 домов, кожевенный и поташный заводы, водяная мельница, лечебница, аптека, 2 заезжих дома, 16 лавок.',
        ],
      },
      {
        heading: 'Административные изменения 1944–1966 гг.',
        items: [
          '20 сентября 1944 г. — в составе Полоцкой области.',
          '8 января 1954 г. — в составе Витебской области.',
          '17 декабря 1956 г. — присоединены Глыбочанский, Дубровский, Зарачанский и Усвейский сельсоветы упразднённого Ульского района.',
          '20 января 1960 г. — Бобыничский и Вороничский сельсоветы Ветринского района.',
          '25 декабря 1962 г. — район упразднён, территория передана Лепельскому и Полоцкому районам.',
          '30 июня 1966 г. — район восстановлен в составе 10 сельсоветов.',
        ],
      },
    ],
    timeline: [
      { year: '1458', text: 'Грамота Казимира (№ 140) о селе Лодыжиничи «з Ушачи» — привязка к реке.' },
      { year: '1552', text: 'Первое подтверждённое упоминание Ушачей в «Полоцкой ревизии».' },
      { year: '1594', text: 'Ушачи становятся центром волости.' },
      { year: '1667', text: '3 деревни, пристань, церковь, монастырь, корчма, 2 ярмарки в год.' },
      { year: '1716 / 1761', text: 'Основание костёла и доминиканского монастыря родом Жаба.' },
      { year: '23.06.1758', text: 'Магдебургское право и герб (св. Лаврентий у золотой реки).' },
      { year: '1812', text: 'Штаб П. Х. Витгенштейна; ночёвка Наполеона (22–23 июля).' },
      { year: '1924', text: 'Образование Ушачского района (17 июля).' },
      { year: '1941–1944', text: 'Оккупация, партизанская зона и освобождение 29 июня 1944 г.' },
      { year: '1966', text: 'Восстановление района (30 июня).' },
    ],
    sources: [
      {
        label: 'Оригинал главной страницы «Память» (Google Sites)',
        url: 'https://sites.google.com/view/ushachi/%D0%B3%D0%BB%D0%B0%D0%B2%D0%BD%D0%B0%D1%8F-%D1%81%D1%82%D1%80%D0%B0%D0%BD%D0%B8%D1%86%D0%B0',
      },
    ],
    backupPdfUrl: '/assets/aistudio/001__________________bebb815e.pdf',
  },

  // ======================== ХРАМЫ (003–013) ========================
  {
    id: 'church-003-lawrence',
    section: 'churches',
    pageCode: '003',
    shortTitle: 'Костёл Св. Лаврентия',
    title: 'Костёл Святого Лаврентия',
    subtitle: 'Памятник архитектуры неоготики, 1908–1913 гг.',
    period: '1908–1913 гг.',
    location: 'г.п. Ушачи, ул. Петруся Бровки / ул. Школьная',
    coordinates: '55.177318° N, 28.615005° E',
    coordinatesUrl:
      'https://yandex.by/maps/org/kostyol_svyatogo_lavrentiya/172249500730/?ll=28.615005%2C55.177318&z=16',
    style: 'Неоготика (неоштукатуренный красный кирпич)',
    clergy: 'ксендз Алексей Ассон',
    serviceSchedule: [
      { label: 'Будние дни', time: '17:30' },
      { label: 'Среда', time: '7:00' },
      { label: 'Воскресенье', time: '11:00' },
    ],
    heroImageUrl: '/assets/pdf-images/003_0.jpg',
    heroCaption: 'Главное фото со страницы PDF 003: современный облик костёла Святого Лаврентия.',
    paragraphs: [
      'Костёл Святого Лаврентия — памятник архитектуры неоготики, возведённый в 1908–1913 годах. Первый храм в честь святого Лаврентия в Ушачах появился при доминиканском монастыре, который в 1716 году основал Иероним Жаба с женой Катажиной из рода Протасевичей. После получения Ушачами магдебургского права святой Лаврентий стал покровителем не только костёла, но и всего местечка.',
      'После событий 1830–1831 гг. доминиканский монастырь закрыли, и костёл стал приходским. Вследствие восстания 1863 года приход был ликвидирован, а здание преобразовано в православную церковь.',
      'В 1905 году вышел «Манифест об укреплении начал веротерпимости», и католики Ушачей получили разрешение на восстановление прихода и строительство нового храма из красного неоштукатуренного кирпича. Первоначально главный фасад украшали две башни, которые, к сожалению, не сохранились.',
      'В 1932 году храм закрыли. Католический приход Святого Лаврентия был возрождён только в 1994 году. В 2001-м верующим вернули здание костёла и начали реставрационные работы, которые продолжались три года.',
    ],
    timeline: [
      { year: '1716', text: 'Основание доминиканского монастыря и первого храма св. Лаврентия.' },
      { year: '1830–31', text: 'Закрытие монастыря; храм становится приходским.' },
      { year: '1863', text: 'Ликвидация прихода, преобразование в православную церковь.' },
      { year: '1905', text: 'Манифест о веротерпимости — разрешение на строительство нового храма.' },
      { year: '1908–13', text: 'Возведение краснокирпичного костёла с двумя башнями.' },
      { year: '1932', text: 'Закрытие храма.' },
      { year: '1994', text: 'Возрождение католического прихода.' },
      { year: '2001–04', text: 'Возвращение здания и трёхлетняя реставрация.' },
    ],
    sources: [
      {
        label: 'Википедия — Церковь Святого Лаврентия (Ушачи)',
        url: 'https://ru.wikipedia.org/wiki/%D0%A6%D0%B5%D1%80%D0%BA%D0%BE%D0%B2%D1%8C_%D0%A1%D0%B2%D1%8F%D1%82%D0%BE%D0%B3%D0%BE_%D0%9B%D0%B0%D0%B2%D1%80%D0%B5%D0%BD%D1%82%D0%B8%D1%8F_(%D0%A3%D1%88%D0%B0%D1%87%D0%B8)',
      },
      { label: 'Ушачский райисполком — буклет (PDF)', url: 'https://ushachi.vitebsk-region.gov.by/uploads/files/2025/Kostel-Lavrentija.pdf' },
      { label: 'Belarus.travel — Костёл Святого Лаврентия', url: 'https://ru.belarus.travel/landmarks/kostel-sviatogo-lavrentiia' },
      { label: 'Яндекс Карты', url: 'https://yandex.by/maps/org/kostyol_svyatogo_lavrentiya/172249500730/?ll=28.615005%2C55.177318&z=16' },
      { label: 'Poshyk.info — обзор костёла', url: 'https://poshyk.info/kostel-ushachi/' },
      { label: 'CTV.by — рассказы старожилов', url: 'https://ctv.by/news/obshestvo/kak-vozvodili-velichestvennyj-neogoticheskij-kostyol-v-ushachah-udivitelnaya-istoriya-ot-starozhilov' },
      { label: 'Vetliva.ru', url: 'https://vetliva.ru/belarus/what-to-see/kostel-svyatogo-lavrentiya-v-gorode-ushachi/' },
      { label: 'Museum.by', url: 'https://museum.by/en/node/85857' },
      { label: 'Photobelta.by', url: 'https://photobelta.by/ru/photo-ru/getRubric/77651/?curr_rubric_id=300' },
      { label: 'Probelarus.by', url: 'https://probelarus.by/belarus/sight/kostely/1493729657.html' },
      { label: 'My-places.by', url: 'https://my-places.by/places/ushachi-kostyol-svyatogo-lavrentiya' },
      { label: 'Глобус Беларуси — архивные фото', url: 'https://globustut.by/ushachi/kostel.htm' },
    ],
    backupPdfUrl: '/assets/aistudio/003_____________-_______-_________-_-_______a9e2942f.pdf',
  },
  {
    id: 'church-004-minodora',
    section: 'churches',
    pageCode: '004',
    shortTitle: 'Минодоры, Митродоры, Нимфодоры',
    title: 'Храм святых мучениц Минодоры, Митродоры и Нимфодоры в Ушачах',
    subtitle: 'Действующий православный храм райцентра',
    period: '2009–2016 гг.',
    location: 'г.п. Ушачи, ул. Советская',
    coordinates: '55.182110° N, 28.615052° E',
    coordinatesUrl:
      'https://yandex.by/maps/org/khram_svyatykh_muchenits_minodory_nimfodory_mitrodory/43562099509/?ll=28.615052%2C55.182110&z=16',
    feastDay: '23 сентября (по новому стилю)',
    clergy: 'протоиерей Вячеслав Лобец, благочинный Ушачского района',
    style: 'Традиции древнерусского православного зодчества',
    heroImageUrl: '/assets/pdf-images/004_0.jpg',
    heroCaption: 'Фото со страницы PDF 004: храм святых мучениц Минодоры, Митродоры и Нимфодоры в Ушачах.',
    paragraphs: [
      'С 2005 года прежде единственный в Ушачах православный храм размещался в небольшом приспособленном помещении. Там провели ремонт и освятили его в честь святых мучениц Минодоры, Нимфодоры и Митродоры.',
      'В 2007 году было решено начать возведение здания церкви на средства прихожан и спонсоров, а первый камень заложили спустя два года. В октябре 2016 года в новом храме прошло первое богослужение и освящение архиепископом Полоцким и Глубокским Феодосием; после литургии и крестного хода прошла акция «Украсим храм вместе» — на территории высадили хвойные деревья.',
      'Сейчас церковь с двумя куполами и отдельной колокольней является главным православным храмом райцентра. Внутреннее убранство частично перенесли из прежнего приспособленного здания, где теперь проходят занятия воскресной школы.',
    ],
    highlights: [
      {
        heading: 'Архитектура и жизнь прихода',
        items: [
          'Купола с православными крестами и отдельная звонница',
          'Литургии, таинства, молебны, панихиды и престольный праздник 23 сентября',
          'Воскресная школа, социальное служение, лекции и экскурсии для школьников и паломников',
        ],
      },
    ],
    sources: [
      { label: 'Планета Беларусь', url: 'https://planetabelarus.by/sights/tserkov-sv-muchenits-minodory-mitrodory-nimfodory-v-ushachakh/' },
      { label: 'Sobory.ru (объект 30674)', url: 'https://sobory.ru/article/?object=30674' },
      { label: 'Яндекс Карты', url: 'https://yandex.by/maps/org/khram_svyatykh_muchenits_minodory_nimfodory_mitrodory/43562099509/?ll=28.615052%2C55.182110&z=16' },
      { label: 'YouTube — видео о храме', url: 'https://www.youtube.com/watch?v=xd6j9xHA3UU' },
      { label: 'Ушачский райисполком (PDF)', url: 'https://ushachi.vitebsk-region.gov.by/uploads/files/Xram-Svjatyx-muchenits-Minodory.pdf' },
      { label: 'Полоцкая епархия — экскурсия', url: 'https://eparhia992.by/ushachimain/item/12780-ekskursiya-v-khram-svyatykh-muchenits-minodory-mitrodory-nimfodory-g-p-ushachi' },
      { label: 'Полоцкая епархия — престольный праздник', url: 'https://eparhia992.by/ushachimain/item/1623-prestolnyj-prazdnik-khrama-svyatykh-muchenits-minodory-mitrodory-i-nimfodory-g-p-ushachi' },
      { label: 'Газета «Патрыёт» (belpatriot.by)', url: 'https://www.belpatriot.by/?p=1022' },
    ],
    backupPdfUrl: '/assets/aistudio/004______________-__-_______-________-_________-_________-_-_____8dbc44ad.pdf',
  },
  {
    id: 'church-005-orekhovno',
    section: 'churches',
    pageCode: '005',
    shortTitle: 'Параскевы Пятницы (Ореховно)',
    title: 'Церковь святой великомученицы Параскевы Пятницы в агрогородке Ореховно',
    subtitle: 'Поздний классицизм, рядом с усадьбой Гребницких',
    period: '1819 / 1884 гг.',
    location: 'аг. Ореховно, Ушачский район',
    coordinates: '55.201767° N, 28.677584° E',
    coordinatesUrl:
      'https://yandex.by/maps/org/tserkov_svyatoy_paraskevy_pyatnitsy/211042197081/?ll=28.677584%2C55.201767&z=16',
    feastDay: '10 ноября',
    clergy: 'протоиерей Вячеслав Иванович Лобец',
    style: 'Поздний классицизм / ретроспективно-русский стиль',
    heroImageUrl: '/assets/pdf-images/005_0.jpg',
    heroCaption: 'Фото со страницы PDF 005: церковь Параскевы Пятницы в аг. Ореховно.',
    paragraphs: [
      'История церкви берёт начало в 1819 году, когда Николай Гребницкий построил здесь униатскую церковь. После запрета униатства в Российской империи храм стал православным.',
      'В 1884 году на месте старой церкви возвели новую — в стиле позднего классицизма (ретроспективно-русского стиля). Это здание сохранилось до наших дней. В советское время храм не действовал: здание использовали как колхозный склад и зернохранилище.',
      'Возрождение духовной жизни прихода началось в 1993 году, когда после ремонта церковь вновь открыла двери для прихожан. Храм расположен рядом с исторической усадьбой Гребницких.',
    ],
    timeline: [
      { year: '1819', text: 'Николай Гребницкий строит первую униатскую церковь.' },
      { year: '1884', text: 'Возведение сохранившегося здания храма.' },
      { year: 'XX в.', text: 'Использование под колхозный склад и зернохранилище.' },
      { year: '1993', text: 'Ремонт и возобновление богослужений.' },
    ],
    sources: [
      { label: 'Планета Беларусь', url: 'https://planetabelarus.by/sights/tserkov-paraskevy-pyatnitsy-v-orekhovno/' },
      { label: 'Ушачский райисполком (PDF)', url: 'https://ushachi.vitebsk-region.gov.by/uploads/files/Tserkov-svjatoj-Paraskevy-Pjatnitsy.pdf' },
      { label: 'Яндекс Карты', url: 'https://yandex.by/maps/org/tserkov_svyatoy_paraskevy_pyatnitsy/211042197081/?ll=28.677584%2C55.201767&z=16' },
      { label: 'Radzima.org (объект 5264)', url: 'https://www.radzima.org/ru/object-photo/5264.html' },
      { label: 'Fotobel.by', url: 'https://www.fotobel.by/vitebskaya-oblast/orexovno-cerkov/' },
      { label: 'Полоцкая епархия — престольный праздник', url: 'https://eparhia992.by/ushachimain/item/3065-prestolnyj-prazdnik-khrama-svyatoj-velikomuchenitsy-paraskevy-a-g-orekhovno' },
      { label: 'Газета «Патрыёт» (belpatriot.by)', url: 'https://www.belpatriot.by/?p=22077' },
    ],
    backupPdfUrl: '/assets/aistudio/005______________-_________-_______-_-_________9ce5a0d6.pdf',
  },
  {
    id: 'church-006-vashkovo',
    section: 'churches',
    pageCode: '006',
    shortTitle: 'Николая Чудотворца (Вашково)',
    title: 'Храм-часовня святителя Николая Чудотворца в деревне Вашково',
    subtitle: 'Жарский сельсовет, дом 12',
    period: '2014 г.',
    location: 'Витебская обл., Ушачский р-н, Жарский с/с, д. Вашково, д. 12',
    coordinates: '55.097004° N, 28.601226° E',
    feastDay: '22 мая и 19 декабря',
    clergy: 'протоиерей Вячеслав Лобец',
    style: 'Ретроспективно-русский стиль (луковичные главки)',
    heroImageUrl: '/assets/pdf-images/006_hero.png',
    heroCaption: 'Главное фото со страницы PDF 006: храм-часовня в д. Вашково.',
    paragraphs: [
      'Храм был освящён 22 мая 2014 года. Его облик отличается простотой, однако луковичные главки над колокольней и основным объёмом придают сооружению черты ретроспективно-русского стиля.',
      '29 августа 2025 года епископ Полоцкий и Глубокский Игнатий возглавил чин Великого освящения и Божественную литургию в храме. В дар освящённому храму он преподнёс икону преподобной Евфросинии Полоцкой и священномученика Константина Жданова, а протоиерей Вячеслав Лобец был удостоен права ношения наперсного креста с украшениями.',
    ],
    timeline: [
      { year: '22.05.2014', text: 'Освящение храма-часовни в д. Вашково.' },
      { year: '29.08.2025', text: 'Чин Великого освящения епископом Игнатием.' },
    ],
    sources: [
      { label: 'Планета Беларусь', url: 'https://planetabelarus.by/sights/tserkov-nikolaya-chudotvortsa-v-vashkovo/' },
      { label: 'Ушачский райисполком (PDF)', url: 'https://ushachi.vitebsk-region.gov.by/uploads/files/Xram-chasovnja-Svjatitelja-Nikolaja-Chudotvortsa.pdf' },
      { label: 'Church.by — Великое освящение 29.08.2025', url: 'http://church.by/news/episkop-polockij-i-glubokskij-ignatij-sovershil-chin-osvjashenija-hrama-svjatitelja-nikolaja-chudotvorca-derevni-vashkovo-ushachskogo-blagochinija' },
      { label: 'Sobory.ru (объект 55210)', url: 'https://sobory.ru/article/?object=55210' },
      { label: 'Газета «Патрыёт» (belpatriot.by)', url: 'https://www.belpatriot.by/?p=13665' },
      { label: 'YouTube — видеорепортаж', url: 'https://www.youtube.com/watch?v=dpZjdzv8_ts' },
    ],
    backupPdfUrl: '/assets/aistudio/006______________-_______-__________-_-________0cae11d6.pdf',
  },
  {
    id: 'church-007-kublichi',
    section: 'churches',
    pageCode: '007',
    shortTitle: 'Петра и Павла (Кубличи)',
    title: 'Храм святых апостолов Петра и Павла в Кубличах',
    subtitle: 'Бывший каменный костёл 1783 г. (сохранились руины)',
    period: '1642 / 1783 гг.',
    location: 'аг. Кубличи, Ушачский район',
    statusNote: 'Закрыт в 1933 г.; сохранились остатки кирпичной кладки.',
    heroImageUrl: '/assets/pdf-images/007_1.jpg',
    heroCaption: 'Иллюстрация со страницы PDF 007: исторический облик храма в Кубличах.',
    galleryImages: [
      {
        url: '/assets/pdf-images/007_0.jpg',
        caption: 'Архивный снимок храма с тремя куполами (PDF 007, верх).',
      },
      {
        url: '/assets/pdf-images/007_2.jpg',
        caption: 'Старый снимок руин храма (PDF 007, стр. 2).',
      },
    ],
    paragraphs: [
      'В 1593 году Кубличи — центр волости, в которой располагался православный храм Козьмы и Демьяна. 20 мая 1642 года полоцкий стольник Иосиф Кленовский основал в Кубличах храм Благовещения Девы Марии. С 1667 года имение находилось во владении полоцкого городничего И. Кублицкого, с 1719 года — во владении Гущей.',
      'Петро-Павловская церковь упоминается в 1731 году. В 1783 году на месте ветхой деревянной возвели новую каменную католическую святыню (сохранились руины). В 1846 году в Кубличах открылось народное училище с интернатом на 44 учеников; имелась церковно-приходская школа.',
      'В 1867 году храм передали православным, а католикам разрешили забрать икону и утварь; всё это в траурной процессии под звон колоколов перенесли в Селищанский костёл. 18 августа 1868 года храм освятили в честь апостолов Петра и Павла, а 11 октября 1898 года снова освятили после ремонта и устройства купола. Со временем храм начал приходить в упадок и был окончательно закрыт в 1933 году.',
    ],
    timeline: [
      { year: '1593', text: 'Православный храм Козьмы и Демьяна в центре волости.' },
      { year: '20.05.1642', text: 'Основание храма Благовещения Девы Марии.' },
      { year: '1783', text: 'Возведение каменного костёла.' },
      { year: '1867–1868', text: 'Передача православным; перенос утвари в Селище; освящение 18.08.1868.' },
      { year: '11.10.1898', text: 'Повторное освящение после ремонта и устройства купола.' },
      { year: '1933', text: 'Окончательное закрытие храма.' },
    ],
    sources: [
      { label: 'Глобус Беларуси', url: 'https://globustut.by/kublichi/index.htm#church' },
      { label: 'Radzima.org (объект 7430)', url: 'https://www.radzima.org/ru/object-photo/7430.html' },
      { label: 'Orda.of.by — фотогалерея', url: 'https://orda.of.by/.add/gallery.php?kublichi/church' },
      { label: 'Fotobel.by', url: 'https://www.fotobel.by/vitebskaya-oblast/kublichi/' },
      { label: 'Ушачский райисполком (PDF)', url: 'https://ushachi.vitebsk-region.gov.by/uploads/files/Xram-svjatyx-apostolov-Petra-i-Pavla-Drazets.pdf' },
    ],
    backupPdfUrl: '/assets/aistudio/007______________-____-______-_________-____-_-______da3a8fe0.pdf',
  },
  {
    id: 'church-008-dubrovka',
    section: 'churches',
    pageCode: '008',
    shortTitle: 'Покрова (Дубровка)',
    title: 'Храм Покрова Пресвятой Богородицы в деревне Дубровка',
    subtitle: 'Деревянный приход начала XX века',
    period: '1903 г.',
    location: 'д. Дубровка, Ушачский район',
    coordinates: '55.183647° N, 29.039631° E',
    coordinatesUrl:
      'https://yandex.by/maps/org/prikhod_khrama_pokrova_presvyatoy_bogoroditsy_d_dubrovka_ushachskogo_rayona_polotskoy_yeparkhii_belorusskoy_pravoslavnoy_tserkvi/4052680153/?ll=29.039631%2C55.183647&z=16',
    feastDay: '14 октября',
    style: 'Традиционное деревянное зодчество с элементами русского стиля',
    heroImageUrl: '/assets/pdf-images/008_0.jpg',
    heroCaption: 'Фото со страницы PDF 008: храм Покрова Пресвятой Богородицы в д. Дубровка.',
    paragraphs: [
      'Храм Покрова Пресвятой Богородицы был построен в 1903 году в традиционном для православных церквей стиле с элементами русского зодчества. В советский период храм был закрыт и использовался в хозяйственных целях.',
      'Возрождение духовной жизни прихода началось в 1990-х годах, когда храм вернули верующим и провели реставрационные работы. Сегодня это действующий приход Полоцкой епархии с воскресной школой и просветительской деятельностью.',
    ],
    sources: [
      { label: 'Яндекс Карты', url: 'https://yandex.by/maps/org/prikhod_khrama_pokrova_presvyatoy_bogoroditsy_d_dubrovka_ushachskogo_rayona_polotskoy_yeparkhii_belorusskoy_pravoslavnoy_tserkvi/4052680153/?ll=29.039631%2C55.183647&z=16' },
      { label: 'Ушачский райисполком (PDF)', url: 'https://ushachi.vitebsk-region.gov.by/uploads/files/Tserkov-Pokrova-Presvjatoj-Bogoroditsy.pdf' },
    ],
    backupPdfUrl: '/assets/aistudio/008______________-_______-_________-__________-_-_________51ff01df.pdf',
  },
  {
    id: 'church-009-uspeniya',
    section: 'churches',
    pageCode: '009',
    shortTitle: 'Успения Божией Матери',
    title: 'Церковь Успения Божией Матери. Ушачи',
    subtitle: 'Утраченная церковь 1857 г.',
    period: '1857 г.',
    location: 'г.п. Ушачи',
    statusNote: 'Утраченный памятник; сохранились архивные фотографии.',
    heroImageUrl: '/assets/pdf-images/009_0.jpg',
    heroCaption: 'Архивный снимок со страницы PDF 009: «старая церковь м. Ушачи».',
    paragraphs: [
      'Церковь Успения Пресвятой Богородицы (1857 г.) в местечке Ушачи. На странице PDF 009 сохранились архивные фотографии храма (image39.jpg, image44.jpg и общий вид горизонта местечка) и ссылки на материалы административного описания Витебской губернии и репозиторий БНТУ.',
    ],
    sources: [
      { label: 'Pomnirod.ru — описание прихода', url: 'https://pomnirod.ru/materialy-k-statyam/administrativno-territorialnoe-delenie-rossijskoj-imperii/gubernii-rossii/vitebskaya-guberniya/naselennye-mesta-gubernii-po-uezdam-i-volostyam6/lepelskij-uezd/ushachskaya-volost-lepelskij-uezd-vitebskoj-gubernii/ushachi-mest.-ushach-ushachskaya-volost-lepelskij-uezd-vitebskoj-gubernii/cerkov-uspeniya-bozhiej-materi-mest.-ushachi-ushachskaya-volost-lepelskij-uezd-vitebskoj-gubernii.html' },
      { label: 'Shtetlinks / JewishGen', url: 'http://www.shtetlinks.jewishgen.org/ushachi/ushatz.html' },
      { label: 'Репозиторий БНТУ (материал 5843)', url: 'https://rep.bntu.by/handle/data/5843' },
    ],
    backupPdfUrl: '/assets/aistudio/009______________-_______-______-______-______a6b5f0cb.pdf',
  },
  {
    id: 'church-010-selishche',
    section: 'churches',
    pageCode: '010',
    shortTitle: 'Св. Вероники (Селище)',
    title: 'Костёл Св. Вероники и монастырь бернардинцев в д. Селище',
    subtitle: 'Позднее барокко, 1726 г.',
    period: '1726 г.',
    location: 'д. Селище, Ушачский район',
    coordinates: '55.19027° N, 28.431733° E',
    coordinatesUrl:
      'https://yandex.by/maps/org/kostel_svyatoy_veroniki_i_monastyr_bernardintsev_v_derevne_selishche/60451484262/reviews/?ll=28.431733%2C55.19027&z=14',
    style: 'Позднее барокко (трёхнефная базилика с трансептом)',
    statusNote: 'Разрушен во время Великой Отечественной войны; стоят руины.',
    heroImageUrl: '/assets/pdf-images/010_0.jpg',
    heroCaption: 'Фото со страницы PDF 010: главный фасад руин костёла Св. Вероники.',
    paragraphs: [
      'Этот костёл был построен в 1726 году и вошёл в комплекс бернардинского монастыря. Финансированием занимались полоцкий ротмистр Ян Иссак Рогоза, а также полоцкий подсудник Антоний Селява и его жена Элеонора.',
      'Трёхнефная базилика позднего барокко имеет трансепт и прямоугольную снаружи, но полукруглую внутри алтарную часть. Четыре массивных столба поддерживают цилиндрические своды; на мощной арке располагались хоры с барочным органом. В храме было пять алтарей (особенно выделялся алтарь св. Антония). Под костёлом — сводчатые подвалы, повторяющие планировку храма.',
      'С севера к храму примыкает двухэтажный Г-образный монастырский корпус (закрыт в 1823 г.). В 1867 году после закрытия костёла в Кубличах сюда перенесли его убранство. Тотальное разрушение началось во время Великой Отечественной войны, когда была разрушена крыша и верх башен.',
    ],
    timeline: [
      { year: '1726', text: 'Строительство костёла и монастыря бернардинцев.' },
      { year: '1823', text: 'Закрытие монастырского корпуса.' },
      { year: '1867', text: 'Перенос убранства из закрытого костёла в Кубличах.' },
      { year: '1941–44', text: 'Разрушение крыши и верхней части башен.' },
    ],
    sources: [
      { label: 'Планета Беларусь', url: 'https://planetabelarus.by/sights/kostel-svyatoy-veroniki-i-monastyr-bernardintsev-v-selishche/' },
      { label: 'Hawat.by', url: 'https://hawat.by/zabrosennyi-kostel-svatoi-veroniki' },
      { label: 'Meridian28 — отчёт', url: 'https://meridian28.com/report/selishche.html' },
      { label: 'Poshyk.info', url: 'https://poshyk.info/razvalini-kostela-selishe/' },
      { label: 'БелТА — фотоистория', url: 'https://belta.by/photonews/view/pamjatniki-arhitektury-kostel-svveroniki-i-monastyr-bernardintsev-v-ushachskom-rajone-37758/' },
      { label: 'Полоцкий госуниверситет (PDF)', url: 'https://elib.psu.by/bitstream/123456789/35723/1/11-13.pdf' },
    ],
    backupPdfUrl: '/assets/aistudio/010_____________-______-________-_-_________-____________-_-_____2a880095.pdf',
  },
  {
    id: 'church-011-matyrino',
    section: 'churches',
    pageCode: '011',
    shortTitle: 'Петра и Павла (Матырино)',
    title: 'Матырино, церковь св. Петра и Павла',
    subtitle: 'Руины деревянного храма (начало XIX в.?)',
    period: 'начало XIX в. (?)',
    location: 'д. Матырино, Ушачский район',
    heroImageUrl: '/assets/pdf-images/011_0.jpg',
    heroCaption: 'Фото со страницы PDF 011: сохранившийся деревянный сруб церкви в Матырино.',
    paragraphs: [
      'Деревянная церковь святых Петра и Павла в деревне Матырино (на исходной странице датирована предположительно началом XIX века). Сохранился бревенчатый остов храма с лучковым оконным проёмом.',
    ],
    sources: [
      { label: 'Глобус Беларуси', url: 'https://globustut.by/matyrino/index.htm#church' },
      { label: 'Orda.of.by — фотогалерея', url: 'https://orda.of.by/.add/gallery.php?matyrino/church' },
      { label: 'Fotobel.by', url: 'https://www.fotobel.by/vitebskaya-oblast/matyrino/' },
    ],
    backupPdfUrl: '/assets/aistudio/011______________-__-_____-_-_____-________-______-xix-__7a323dec.pdf',
  },
  {
    id: 'church-012-mosar',
    section: 'churches',
    pageCode: '012',
    shortTitle: 'Сретенская (Мосар)',
    title: 'Церковь Сретенская в деревне Мосар',
    subtitle: 'Каменные руины середины XIX века',
    period: '1860 (или 1869) г.',
    location: 'д. Мосар, Ушачский район',
    coordinates: '55.100546° N, 28.803037° E',
    coordinatesUrl:
      'https://yandex.by/maps/org/tserkov_sreteniya_gospodnya_xix_vek/210228729191/?ll=28.803037%2C55.100546&z=14',
    style: 'Псевдорусский стиль / неоклассицизм / эклектика',
    statusNote: 'Официального статуса памятника нет; здание не законсервировано.',
    heroImageUrl: '/assets/pdf-images/012_0.jpg',
    heroCaption: 'Фото со страницы PDF 012: руины Сретенской церкви в д. Мосар.',
    paragraphs: [
      'Деревня Мосар упоминается с XVI века как село в составе Полоцкого воеводства; принадлежала Гребницким, Кублицким, Щит-Корсакам и Забелло. Каменная Сретенская церковь была возведена в 1860 году (по некоторым данным — в 1869 году), когда в селе имелись мельница, хлебозапасный магазин, корчма и ярмарки.',
      'Храм заброшен ориентировочно в 1914–1917 годах. В советские годы здание приспособили под зернохранилище — металлические конструкции видны внутри и сегодня. Форма плана — крест; по-видимому, ранее существовали башня и один купол. Частично сохранилась штукатурка XIX века.',
    ],
    sources: [
      { label: 'Belarus.travel', url: 'https://ru.belarus.travel/landmarks/sretenskaia-tcerkov-v-d-mosor-ser-xix-v' },
      { label: 'Ушачский райисполком (PDF)', url: 'https://ushachi.vitebsk-region.gov.by/uploads/files/2025/Sretenskaja-tserkov.pdf' },
      { label: 'Глобус Беларуси', url: 'https://globustut.by/mosor/church.htm' },
      { label: 'Orda.of.by — фотогалерея', url: 'https://orda.of.by/.add/gallery.php?mosor/church' },
      { label: 'Sobory.ru (объект 25007)', url: 'https://sobory.ru/article/?object=25007' },
      { label: 'Яндекс Карты', url: 'https://yandex.by/maps/org/tserkov_sreteniya_gospodnya_xix_vek/210228729191/?ll=28.803037%2C55.100546&z=14' },
    ],
    backupPdfUrl: '/assets/aistudio/012____________-_______-__________-______f744bd08.pdf',
  },
  {
    id: 'church-013-jerome',
    section: 'churches',
    pageCode: '013',
    shortTitle: 'Св. Геронима (доминиканцев)',
    title: 'Костёл Святого Геронима и кляштор доминиканцев',
    subtitle: 'Утраченный двухбашенный комплекс на бывшей Рыночной площади',
    period: 'XVIII в. (утрачен в 1941–44)',
    location: 'г.п. Ушачи, бывш. Рыночная пл. / ул. Октябрьская (Ленинская)',
    style: 'Барокко',
    statusNote: 'Утрачен во время Великой Отечественной войны.',
    heroImageUrl: '/assets/pdf-images/013_0.jpg',
    heroCaption: 'Фото со страницы PDF 013: вид на костёл Святого Геронима со стороны улицы.',
    paragraphs: [
      'Костёл Святого Геронима и кляштор доминиканцев в Ушачах — утраченный двухбашенный храм, возвышавшийся над рекой и бывшей Рыночной площадью (позднее улицей Октябрьской).',
      'Страница PDF 013 в резервной копии сайта содержит подборку архивных снимков, обмерный чертёж 1833 года и план монастырского комплекса.',
    ],
    sources: [],
    backupPdfUrl: '/assets/aistudio/013_____________-_______-________-_-_______-_____________d7173ed3.pdf',
  },

  // ======================== АРХИТЕКТУРА (014–026) ========================
  {
    id: 'arch-014-orekhovno',
    section: 'architecture',
    pageCode: '014',
    shortTitle: 'Усадьба Гребницких',
    title: 'Усадьба Гребницких в Ореховно',
    subtitle: 'Образец позднего классицизма, 1840 г.',
    period: '1840 г.',
    location: 'аг. Ореховно, Ушачский район',
    style: 'Поздний классицизм',
    heroImageUrl: '/assets/pdf-images/014_0.jpg',
    heroCaption: 'Фото со страницы PDF 014: усадебный дом Гребницких в Ореховно.',
    paragraphs: [
      'Усадьба Гребницких в Ореховно датируется XIX веком и рассматривается как образец позднего классицизма. Ядром служит симметричный усадебный дом, построенный в 1840 году.',
      'Главным украшением является фронтон над главным фасадом, один из входов украшает колоннада. Также сохранились остатки пейзажного парка и некоторые хозяйственные постройки.',
    ],
    sources: [
      { label: 'Belarus.travel', url: 'https://ru.belarus.travel/landmarks/usadebnyi-dom-grebnitckikh' },
      { label: 'Планета Беларусь', url: 'https://planetabelarus.by/sights/usadba-grebnitskikh-v-orekhovno/' },
      { label: 'Poshyk.info', url: 'https://poshyk.info/usadba-grebnickih-orehovno/' },
      { label: 'Витебские вести — продажа на аукционе', url: 'https://vitvesti.by/kultura/usadba-grebnitckikh-v-ushachskom-raione-prodana-na-auktcione-za-bazovuiu-velichinu.html' },
      { label: 'Газета «Патрыёт» (belpatriot.by)', url: 'https://www.belpatriot.by/?p=65488' },
    ],
    backupPdfUrl: '/assets/aistudio/014____________________-__________-_-_________36e8a27b.pdf',
  },
  {
    id: 'arch-015-mill-korenevskogo',
    section: 'architecture',
    pageCode: '015',
    shortTitle: 'Мельница на Кореневского',
    title: 'Мельница в Ушачах на ул. Кореневского',
    subtitle: 'Построена в конце XIX — начале XX века',
    period: 'кон. XIX — нач. XX в.',
    location: 'г.п. Ушачи, ул. Кореневского',
    style: 'Кирпичный стиль',
    heroImageUrl: '/assets/pdf-images/015_0.jpg',
    heroCaption: 'Фото со страницы PDF 015: краснокирпичное здание мельницы на ул. Кореневского.',
    paragraphs: [
      'Кирпичное здание мельницы на улице Кореневского в Ушачах построено в конце XIX — начале XX века неподалёку от реки Ушача. На странице PDF 015 собраны виды фасадов и внутренних деревянных конструкций.',
    ],
    sources: [],
    backupPdfUrl: '/assets/aistudio/015_____________________-__-_____________c93f8079.pdf',
  },
  {
    id: 'arch-016-stable',
    section: 'architecture',
    pageCode: '016',
    shortTitle: 'Конюшня на Кореневского',
    title: 'Руины. Конюшня на ул. Кореневского',
    subtitle: 'Напротив общежития',
    period: 'кон. XIX — нач. XX в.',
    location: 'г.п. Ушачи, ул. Кореневского',
    heroImageUrl: '/assets/pdf-images/016_0.jpg',
    heroCaption: 'Фото со страницы PDF 016: кирпичное здание конюшни на ул. Кореневского.',
    paragraphs: [
      'Протяжённое кирпичное здание бывшей конюшни на улице Кореневского (напротив общежития). Опубликовано в фотогалерее orda.of.by.',
    ],
    sources: [
      { label: 'Orda.of.by — фотогалерея', url: 'https://orda.of.by/.add/gallery.php?ushachi/kk_hoz' },
    ],
    backupPdfUrl: '/assets/aistudio/016____________________-________-__________b5cb0d4d.pdf',
  },
  {
    id: 'arch-017-malye-doltsy',
    section: 'architecture',
    pageCode: '017',
    shortTitle: 'Имение «Малые Дольцы»',
    title: 'Бывшее имение «Малые Дольцы» в д. Новая Жизнь',
    subtitle: 'Усадьба Веренько и Сущинских',
    period: 'XIX — нач. XX в.',
    location: 'д. Новая Жизнь, Ушачский район',
    style: 'Эклектика',
    statusNote: 'С августа 2013 г. здание пустует; включено в перечень неиспользуемых культурных ценностей области.',
    heroImageUrl: '/assets/pdf-images/017_0.jpg',
    heroCaption: 'Фото со страницы PDF 017: бывшее имение «Малые Дольцы» сверху.',
    paragraphs: [
      'Усадебный дом построен в стиле эклектики: центральный фасад и углы украшены пилястрами, вдоль крыши выделен карниз, со стороны парка имеется цокольный этаж. Рядом частично сохранился парк с липой, ясенем, серебристым тополем и двумя круглыми искусственными прудами.',
      'Предположительно с 1848 года имение принадлежало семейству Веренько (5 населённых пунктов; в 1880 г. — 18 подворий, 198 жителей, православная церковь, винокуренный завод и школа). В начале XX века усадьбой владел род Сущинских — в 1909 году здесь была поставлена одна из первых белорусских пьес «Михалка».',
      'В послевоенные годы здание использовалось как общежитие, затем пострадало от пожара. С 1976 года здесь работали контора колхоза «Новая жизнь», сельский клуб, библиотека, почта и мастерская по изготовлению упряжи в подвалах. В 2011–2013 годах учреждения закрылись.',
    ],
    sources: [
      { label: 'Ушачский райисполком (PDF)', url: 'https://ushachi.vitebsk-region.gov.by/uploads/files/2025/Byvshee-imenie-Malye-Doltsy.pdf' },
      { label: 'Onliner.by (2026)', url: 'https://realt.onliner.by/2026/01/23/usadba-malye-dolcy' },
      { label: 'Планета Беларусь', url: 'https://www.by.planetabelarus.by/sights/byvshee-imenie-v-novoy-zhizni/' },
      { label: 'Глобус Беларуси', url: 'https://globustut.by/nov_zhizn/' },
      { label: 'Realt.by', url: 'https://realt.by/news/article/41667/' },
    ],
    backupPdfUrl: '/assets/aistudio/017___________________-______-_________-_-_____-______a7e5fbf9.pdf',
  },
  {
    id: 'arch-018-vechelye-mill',
    section: 'architecture',
    pageCode: '018',
    shortTitle: 'Паровая мельница (Вечелье)',
    title: 'Здание паровой мельницы (Вечелье)',
    subtitle: 'Снесено 13 июля 2023 года',
    period: 'прибл. 1905–1910 гг. (снесена 13.07.2023)',
    location: 'Вечелье, Ушачский район',
    style: 'Кирпичный стиль',
    statusNote: 'Взорвано силами МЧС 13 июля 2023 года из-за угрозы обрушения.',
    provenanceNote:
      'В исходной странице вашего сайта (PDF 018) указана пометка: «ИНФОРМАЦИЯ ВЗЯТА ИЗ ИИ так как официальных статей не найдено».',
    heroImageUrl: '/assets/pdf-images/018_tower.png',
    heroCaption: 'Кадр со страницы PDF 018: кирпичная башня паровой мельницы до сноса.',
    galleryImages: [
      {
        url: '/assets/pdf-images/018_0.jpg',
        caption: 'Кадр видео МЧС Беларуси: контролируемый снос 13 июля 2023 г. (PDF 018, стр. 2).',
      },
    ],
    paragraphs: [
      'Здание паровой мельницы, построенное в начале XX века (приблизительно 1905–1910 гг.) в промышленной архитектуре «кирпичного стиля». Из-за многоэтажной конструкции местные жители часто называли её просто «башней».',
      'Объект взорвали 13 июля 2023 года. Решение о сносе приняло МЧС после обследования: здание десятилетиями стояло без крыши и перекрытий, кирпичная кладка деградировала и возникла угроза самопроизвольного обрушения.',
    ],
    sources: [],
    backupPdfUrl: '/assets/aistudio/018_____________________-________0d4244ba.pdf',
  },
  {
    id: 'arch-019-zamoshye-mill',
    section: 'architecture',
    pageCode: '019',
    shortTitle: 'Водяная мельница (Замошье)',
    title: 'Водяная мельница в д. Замошье',
    subtitle: 'Каменная мельница на берегу реки',
    period: 'кон. XIX — нач. XX в.',
    location: 'д. Замошье, Ушачский район',
    coordinates: '55.034951° N, 28.468429° E',
    coordinatesUrl:
      'https://yandex.by/maps/org/vodyanaya_melnitsa/57447012157/?ll=28.468429%2C55.034951&z=16',
    heroImageUrl: '/assets/pdf-images/019_0.jpg',
    heroCaption: 'Фото со страницы PDF 019: каменная водяная мельница и мост в д. Замошье.',
    paragraphs: [
      'В деревне Замошье на самом берегу реки расположена водяная мельница, построенная в конце XIX — начале XX веков из камня и хорошо сохранившаяся до наших дней. Место известно среди рыбаков; здание используется до сих пор.',
      'В фотоподборке исходного PDF 019 также присутствует старый снимок с подписью от 3 сентября 1989 года («Замошша. Гэта мельнiца перастала працаваць...»).',
    ],
    sources: [
      { label: 'Ушачский райисполком (PDF)', url: 'https://ushachi.vitebsk-region.gov.by/uploads/files/2025/Melnitsa-v-Zamoshje.pdf' },
      { label: 'Глобус Беларуси', url: 'https://globustut.by/zamoshe_us/mlyn.htm' },
      { label: 'СБ. Беларусь сегодня', url: 'https://www.sb.by/articles/peremeletsya-uyut-budet.html' },
      { label: 'Orda.of.by — фотогалерея', url: 'https://orda.of.by/.add/gallery.php?zamoshe_us/mlyn' },
      { label: 'Fotobel.by', url: 'https://www.fotobel.by/vitebskaya-oblast/zamoshe-ush/' },
      { label: 'Яндекс Карты', url: 'https://yandex.by/maps/org/vodyanaya_melnitsa/57447012157/?ll=28.468429%2C55.034951&z=16' },
    ],
    backupPdfUrl: '/assets/aistudio/019____________________-________-_-________b282f461.pdf',
  },
  {
    id: 'arch-020-dvor-plino',
    section: 'architecture',
    pageCode: '020',
    shortTitle: 'Двор-Плино (хозпостройка)',
    title: 'Двор-Плино, усадьба: хозпостройка',
    subtitle: 'XIX — начало XX вв., у дороги Н-3700',
    period: 'XIX — нач. XX в.',
    location: 'д. Двор-Плино (у дороги Н-3700)',
    heroImageUrl: '/assets/pdf-images/020_0.jpg',
    heroCaption: 'Фото со страницы PDF 020: оштукатуренная хозпостройка бывшей усадьбы Двор-Плино.',
    paragraphs: [
      'Хозяйственная постройка XIX — начала XX века бывшей усадьбы Двор-Плино, расположенная севернее автодороги Н-3700. Снимки объекта опубликованы на портале orda.of.by.',
    ],
    sources: [
      { label: 'Orda.of.by — фотогалерея', url: 'https://orda.of.by/.add/gallery.php?dvor-plino/hoz' },
    ],
    backupPdfUrl: '/assets/aistudio/020_________________-_____-_______-____________-xix-______-xx-___3f24f8b8.pdf',
  },
  {
    id: 'arch-021-cherepovshchina',
    section: 'architecture',
    pageCode: '021',
    shortTitle: 'Усадьба Малиновских',
    title: 'Усадьба Малиновских. д. Череповщина',
    subtitle: 'Конец XIX века (пожары 2014–2016 гг.)',
    period: '1890 г.',
    location: 'д. Череповщина (бывший Лепельский уезд)',
    coordinates: '55.159948° N, 28.425867° E',
    coordinatesUrl:
      'https://yandex.by/maps/org/usadebno_parkovy_kompleks_malinovskikh/43751071178/reviews/?ll=28.425867%2C55.159948&z=15',
    statusNote: 'Официального охранного статуса нет; сохранились каменный первый этаж и подвалы с колодцем.',
    heroImageUrl: '/assets/pdf-images/021_0.jpg',
    heroCaption: 'Фото со страницы PDF 021: усадьба Малиновских до пожаров 2014–2016 гг.',
    paragraphs: [
      'Построенный в 1890 году дом рода Малиновских представлял собой редкое сочетание: первый этаж возвели из камня, а второй — из дерева. Имение считалось административным и культурным центром округи, связанным с Кубличским приходом Петро-Павловской церкви.',
      'Фасады украшали ажурное резное крыльцо, фронтон и деревянные потолки; внутри были две винтовые лестницы, массивные дверные порталы и колодец прямо в подвальных помещениях.',
      'Серия пожаров 2014–2016 годов уничтожила деревянный второй этаж и кровлю. Сегодня остались каменный остов первого этажа, заброшенная хозпостройка, фрагменты парка и подвалы с колодцем.',
    ],
    sources: [
      { label: 'Планета Беларусь', url: 'https://planetabelarus.by/sights/usadba-malinovskikh-v-cherepovshchine/' },
      { label: 'Глобус Беларуси', url: 'https://globustut.by/cherepovsc/' },
      { label: 'Orda.of.by — хозпостройка', url: 'https://orda.of.by/.add/gallery.php?cherepovsc/hoz' },
      { label: 'Urban3p (объект 18127)', url: 'https://urban3p.ru/object18127' },
      { label: 'Яндекс Карты', url: 'https://yandex.by/maps/org/usadebno_parkovy_kompleks_malinovskikh/43751071178/reviews/?ll=28.425867%2C55.159948&z=15' },
    ],
    backupPdfUrl: '/assets/aistudio/021____________________-___________-_-____________b874d966.pdf',
  },
  {
    id: 'arch-022-beloye',
    section: 'architecture',
    pageCode: '022',
    shortTitle: 'Усадьба Корсаков (Белое)',
    title: 'Усадьба в д. Белое Ушачского района',
    subtitle: 'Владение Корсаков, Щиттов и Забелло (до 1917 г.)',
    period: 'XVI в. — 1917 г.',
    location: 'д. Белое (между оз. Белое и оз. Троща)',
    statusNote: 'Утрачена после 1917 года; сохранились старые фотографии.',
    heroImageUrl: '/assets/pdf-images/022_0.jpg',
    heroCaption: 'Архивный снимок со страницы PDF 022: усадьба Корсаков в д. Белое.',
    paragraphs: [
      'Имение Белое принадлежало знатному дворянскому роду Корсаков. В 1573 году Анна Корсак вышла замуж за Николая Немировича-Щитта и завещала ему свои владения. Позже имение унаследовал сын Кристоф Щитт, который в 1620 году построил здесь церковь.',
      'В 1848 году имение перешло к Марии Корсак, а позднее — к её дочери Юзефе Забелле. Усадьба располагалась между озёрами Белое и Троща и существовала до 1917 года.',
    ],
    sources: [],
    backupPdfUrl: '/assets/aistudio/022____________________-________-_-_______-______0a0cb734.pdf',
  },
  {
    id: 'arch-023-zerchenitsy',
    section: 'architecture',
    pageCode: '023',
    shortTitle: 'Зерченицы (усадьба)',
    title: 'Зерченицы, усадьба',
    subtitle: 'Руины деревянного усадебного дома',
    period: 'XIX — нач. XX в.',
    location: 'д. Зерченицы, Ушачский район',
    heroImageUrl: '/assets/pdf-images/023_0.jpg',
    heroCaption: 'Фото со страницы PDF 023: зимний вид на руины деревянного дома в Зерченицах.',
    paragraphs: [
      'Руины деревянного усадебного дома XIX — начала XX века. В галерее orda.of.by собраны зимние фотографии фасада и обрушившихся внутренних конструкций.',
    ],
    sources: [
      { label: 'Orda.of.by — фотогалерея', url: 'https://orda.of.by/.add/gallery.php?zerchenicy/mhouse' },
    ],
    backupPdfUrl: '/assets/aistudio/023______________________-_______-_________-____aefa57c6.pdf',
  },
  {
    id: 'arch-024-paulie',
    section: 'architecture',
    pageCode: '024',
    shortTitle: 'Усадьба Селявы (Паулье)',
    title: 'Усадьба Селявы в Паулье',
    subtitle: 'Классицизм, 1-я половина XIX века',
    period: '1-я пол. XIX в.',
    location: 'д. Паулье (бывший Лепельский уезд)',
    style: 'Классицизм',
    heroImageUrl: '/assets/pdf-images/024_0.jpg',
    heroCaption: 'Архивный снимок со страницы PDF 024: главный фасад усадьбы Селявы в Паулье.',
    paragraphs: [
      'В первой половине XIX века Антоний Селява на месте древней постройки оборонительного типа возвёл большую одноэтажную усадьбу в стиле классицизма с двускатной гонтовой крышей, балконом и просторной террасой. Перед Первой мировой войной к правому крылу добавили пристройку.',
      'Дом имел 20 комнат, включая просторный холл-вестибюль, столовую с узорчатым паркетом и два салона. На стенах висели портреты рода работы известных итальянских художников, комнаты украшали разноцветные кафельные печи, а будуар хозяйки — мраморный камин.',
    ],
    sources: [],
    backupPdfUrl: '/assets/aistudio/024____________________-______-_-_______646541ea.pdf',
  },
  {
    id: 'arch-025-zavechelye-school',
    section: 'architecture',
    pageCode: '025',
    shortTitle: 'Школа в Завечелье',
    title: 'Старое здание школы и библиотеки. д. Завечелье',
    subtitle: '1886 / 1903 гг.',
    period: '1886 / 1903 гг.',
    location: 'д. Завечелье, Ушачский район',
    provenanceNote:
      'В исходной странице вашего сайта (PDF 025) текст помечен заголовком «Обзор от ИИ».',
    heroImageUrl: '/assets/pdf-images/025_0.jpg',
    heroCaption: 'Фото со страницы PDF 025: кирпичное здание старой школы в д. Завечелье.',
    paragraphs: [
      'В 1886 году при местной Завечельской Свято-Николаевской церкви (закрыта в 1923 г., разобрана в 1960-х) была открыта церковно-приходская школа. 16 октября 1903 года с разрешения Святейшего Синода её преобразовали во второклассную и возвели двухэтажное здание (кирпичный первый этаж и деревянный второй).',
      'В 1918 году на базе дореволюционного учебного заведения открыли начальную школу для детей из 13 окрестных деревень и хуторов. С 1 сентября 1925 года она продолжила работу как Завечельская семилетка. В отличие от утраченной церкви, школьная постройка уцелела и долгие годы использовалась под учебные классы и библиотеку.',
    ],
    sources: [
      { label: 'Видео о здании (ссылка из PDF)', url: 'https://www.tiktok.com/@elena_laban79/video/7693061150581230869?r=1&t=ZS-9Alcqnlhrdd' },
    ],
    backupPdfUrl: '/assets/aistudio/025___________________-______-_____-_-__________-_-_-__________e5dc9bfd.pdf',
  },
  {
    id: 'arch-026-bykov-museum',
    section: 'architecture',
    pageCode: '026',
    shortTitle: 'Дом-музей Василя Быкова',
    title: 'Дом-музей Василя Быкова',
    subtitle: 'Мемориальная изба писателя',
    period: 'XX в. (восстановлен)',
    location: 'Ушачский район',
    heroImageUrl: '/assets/pdf-images/026_0.jpg',
    heroCaption: 'Фото со страницы PDF 026: восстановленный дом-музей Василя Быкова.',
    paragraphs: [
      'На странице PDF 026 собраны архивные фотографии избы Василя Быкова (dom_bykova.jpg и hata.jpg) и современные снимки восстановленного дома-музея.',
    ],
    sources: [],
    backupPdfUrl: '/assets/aistudio/026________________-_____-______-_______b1224a1d.pdf',
  },

  // ======================== КАМЕННЫЕ КРЕСТЫ (027–030) ========================
  {
    id: 'cross-027-velikie-doltsy',
    section: 'crosses',
    pageCode: '027',
    shortTitle: 'Великие Дольцы',
    title: 'Каменный крест в Великих Дольцах',
    subtitle: 'Юго-восточная окраина населённого пункта',
    period: 'Позднее Средневековье (?)',
    location: 'аг. Великие Дольцы (у магазина № 46)',
    heroImageUrl: '/assets/pdf-images/027_0.jpg',
    heroCaption: 'Фото со страницы PDF 027: каменный крест на кирпичном постаменте в Великих Дольцах.',
    paragraphs: [
      'Каменный крест в Великих Дольцах находится на юго-восточной окраине населённого пункта. Он установлен на кирпичном постаменте и обнесён оградой. Точных данных о дате изготовления не сохранилось; некоторые исследователи относят его к позднему Средневековью.',
    ],
    sources: [
      { label: 'Планета Беларусь', url: 'https://planetabelarus.by/sights/kamennyy-krest-v-velikikh-doltsakh/' },
      { label: 'Ушачский райисполком (PDF)', url: 'https://ushachi.vitebsk-region.gov.by/uploads/files/2025/Kamennye-kresty.pdf' },
    ],
    backupPdfUrl: '/assets/aistudio/027_________-_______________-_____-_-_______-________334b6a3c.pdf',
  },
  {
    id: 'cross-028-gomylevo',
    section: 'crosses',
    pageCode: '028',
    shortTitle: 'Гомылево',
    title: 'Каменные кресты около Гомылево',
    subtitle: 'Местное православное кладбище',
    period: 'Позднее Средневековье (?)',
    location: 'окрестности д. Гомылево',
    heroImageUrl: '/assets/pdf-images/028_0.jpg',
    heroCaption: 'Фото со страницы PDF 028: каменный крест на кладбище около Гомылево.',
    galleryImages: [
      {
        url: '/assets/pdf-images/028_1.jpg',
        caption: 'Камень с высеченным крестом на том же кладбище (PDF 028).',
      },
    ],
    paragraphs: [
      'Неподалёку от д. Гомылево на местном православном кладбище расположены сразу несколько каменных крестов. Точная дата их создания неизвестна; по мнению некоторых учёных, они относятся к позднему Средневековью.',
    ],
    sources: [
      { label: 'Планета Беларусь', url: 'https://planetabelarus.by/sights/kamennye-kresty-okolo-gomylevo/' },
    ],
    backupPdfUrl: '/assets/aistudio/028_________-_______________-______-_____-_________5278e68e.pdf',
  },
  {
    id: 'cross-029-glybochka',
    section: 'crosses',
    pageCode: '029',
    shortTitle: 'Глыбочка',
    title: 'Каменные кресты в Глыбочке',
    subtitle: 'Гранитные жальники старинного некрополя',
    period: 'Средневековье',
    location: 'д. Глыбочка, Ушачский район',
    heroImageUrl: '/assets/pdf-images/029_0.jpg',
    heroCaption: 'Фото со страницы PDF 029: каменные кресты в д. Глыбочка.',
    galleryImages: [
      {
        url: '/assets/pdf-images/029_1.jpg',
        caption: 'Архивный снимок экспедиции 1981 года («Памятныя надмагільныя камяні-крыжы, жальнікі»).',
      },
    ],
    paragraphs: [
      'Не сохранилось точных сведений о времени установки каменных крестов в Глыбочке. Они представляют собой гранитные надгробные памятники (так называемые жальники), входившие в старинный некрополь, возникший предположительно в Средневековье.',
    ],
    sources: [
      { label: 'Планета Беларусь', url: 'https://planetabelarus.by/sights/kamennye-kresty-v-glybochke/' },
      { label: 'Форум Глобуса Беларуси', url: 'https://fgb.by/viewtopic.php?p=60239&sid=5889c0153dc989bdd3950d7f98798a27' },
    ],
    backupPdfUrl: '/assets/aistudio/029_________-_____________-_________97f22923.pdf',
  },
  {
    id: 'cross-030-zamoshye',
    section: 'crosses',
    pageCode: '030',
    shortTitle: 'Замошье («живые» кресты)',
    title: 'Каменные кресты в деревне Замошье',
    subtitle: 'Группа «живых» крестов XV–XVI веков',
    period: 'XV–XVI вв.',
    location: 'д. Замошье, Ушачский район',
    statusNote: 'Включены в список памятников местного значения и охраняются государством.',
    heroImageUrl: '/assets/pdf-images/030_0.jpg',
    heroCaption: 'Фото со страницы PDF 030: каменный крест среди хвойного леса у д. Замошье.',
    paragraphs: [
      'Неподалёку от деревни Замошье на территории древнего захоронения стоит группа каменных крестов разной величины без сложных орнаментов и надписей. По оценкам исследователей, они датируются примерно XV–XVI веками.',
      'Местные жители называют их «живыми» или «растущими» — видимая часть камней со временем будто увеличивается. Учёные объясняют это процессами эрозии почвы и сезонным выталкиванием камней на поверхность.',
    ],
    highlights: [
      {
        heading: 'Легенды и поверья',
        items: [
          'Легенда о наказании — кресты якобы выросли как знак напоминания о покаянии.',
          'Целительная сила — вера в то, что прикосновение приносит исцеление и удачу.',
          'Предсказание погоды — если кресты «поднялись» выше обычного, лето будет дождливым.',
        ],
      },
    ],
    sources: [
      { label: 'Планета Беларусь', url: 'https://planetabelarus.by/sights/kamennye-kresty-v-zamoshe/' },
      { label: 'Belarus.travel', url: 'https://ru.belarus.travel/landmarks/kamennye-kresty-v-d-zamoshe' },
      { label: 'Газета «Патрыёт» (belpatriot.by)', url: 'https://www.belpatriot.by/?p=418' },
      { label: 'Orda.of.by', url: 'https://orda.of.by/.add/gallery.php?zamoshe_us/cross' },
      { label: 'Fotobel.by', url: 'https://www.fotobel.by/vitebskaya-oblast/zamoshe-kresty/' },
      { label: 'Websmi.by (2025)', url: 'https://www.websmi.by/2025/05/kogda-kamni-rastut-iz-zemli-zagadka-zhivyh-krestov-v-derevne-zamoshe/' },
      { label: 'Глобус Беларуси', url: 'https://globustut.by/zamoshe_us/index.htm#cross' },
    ],
    backupPdfUrl: '/assets/aistudio/030_________-_______________-______-_-________e1410cf6.pdf',
  },

  // ======================== ДОКУМЕНТЫ (031–034) ========================
  {
    id: 'doc-032-school-1791',
    section: 'documents',
    pageCode: '031–032',
    shortTitle: 'Ушачское училище (1791–1802)',
    title: 'Материалы для истории Ушачского училища (1791–1802 гг.)',
    subtitle: 'Архив Министерства Народного Просвещения, № 6558, карт. № 167',
    period: '1791–1802 гг.',
    location: 'местечко Ушачи, при монастыре доминиканцев',
    heroImageUrl: '/assets/pdf-images/001_3.jpg',
    heroCaption: 'Фрагмент документа «7. — Ушацкое Доминиканское училище» с обложки PDF 001.',
    paragraphs: [
      'Школа при монастыре существовала с 1786 года. В 1790 году местные дворяне на сеймиках решили просить об открытии полноценного публичного училища. Официальную грамоту выдала в Варшаве 17 сентября 1791 года Экономическая комиссия народного просвещения; выписку внесли в земские книги Полоцкого воеводства 20 октября 1791 года в присутствии Петра Буйницкого, Антония Подвинского и Викентия Корсака. Документ подписан приором монастыря Яцеком Уляновским и регентом Яковом Спасовским.',
      'Учебный год 1802 года начался 8 сентября; к этому моменту собралось 75 учеников. Учителя не получали внешнего жалованья и содержались вместе с монахами из скромного фонда монастыря: ранее средства поступали с фольварка Тумиловичи, но в 1794 году он был отобран в казну. Детей обучали бесплатно.',
      'Пункт 14 описывает местечко: Ушачи расположены на одноимённой реке во владении г-на Жабы; все строения деревянные, кроме каменного костёла и монастыря доминиканцев. Расстояния: до Полоцка — 55 вёрст, до Холопенич — 11, до Березина — 11.',
    ],
    tables: [
      {
        heading: 'Учебная программа по классам (программа 1793 г.)',
        columns: ['Класс', 'Учеников (1802)', 'Предметы и книги'],
        rows: [
          [
            '1-й класс (2 года)',
            '43',
            'Букварь, польская и латинская грамматики, катехизис, наука о добронравии, священная история, начальная арифметика, прописи и выписки из латинских авторов.',
          ],
          [
            '2-й класс (2 года)',
            '22',
            'Высшая арифметика, геометрия, алгебра, садоводство и земледелие, естественная история, история древних народов с географией, красноречие и стихотворство.',
          ],
          [
            '3-й класс (2 года)',
            '10',
            'Высшая алгебра, землемерие и чертежи, логика, физика, описание зверей, труды Виргилия и Цицерона, Римская и Российская история, право, астрономия.',
          ],
        ],
      },
    ],
    highlights: [
      {
        heading: 'Распорядок и экзамены',
        items: [
          'Учебный год длится с 29 сентября по 29 июля (каникулы в августе–сентябре).',
          'Занятия в понедельник, среду, пятницу и субботу: 8:00–10:00 и 14:00–16:00. Вторник и четверг свободны.',
          'Публичные экзамены — каждые три месяца и в конце года; награды — похвала, духовные книги и эстампы.',
        ],
      },
    ],
    sources: [],
    backupPdfUrl: '/assets/aistudio/032_____________-___________________-___-_______-_________-______56a17669.pdf',
  },
  {
    id: 'doc-033-kublichi-1864',
    section: 'documents',
    pageCode: '033',
    shortTitle: 'Торги 1864 г. (Кубличи)',
    title: 'Торги 1864 года по имению Кубличи помещика Эдуарда Селяво',
    subtitle: 'Витебское Губернское Правление · Объявление № 2439',
    period: '4 мая 1864 г.',
    location: 'Витебская губерния, Лепельский уезд, 3-й стан',
    paragraphs: [
      'Витебское Губернское Правление объявляет о назначенных на 4 мая 1864 года торгах (с переторжкой через три дня) на продажу имения Кубличи помещика Эдуарда Селяво. Общая площадь — 2298 десятин 639 саженей. Имение оценено по 10-летней сложности годового дохода в 31 980 рублей.',
    ],
    tables: [
      {
        heading: 'Земельные владения и доходы',
        columns: ['Статья', 'Размер / доход'],
        rows: [
          ['Крестьянский надел (215 временно-обязанных)', '862 дес. (оброк 1634 руб./год)'],
          ['Церковная земля', '58 дес.'],
          ['Еврейские кладбища', '420 саженей'],
          ['Собственность владельца', '1377 дес.'],
          ['Аренда земли в местечке (евреи / 22 крестьянина)', '285 руб. 87 коп. / 62 руб. 17½ коп.'],
        ],
      },
      {
        heading: 'Частные долги Эдуарда Селяво',
        columns: ['Кредитор', 'Сумма'],
        rows: [
          ['Жена владельца, Эмилия Селяво', '20 000 руб.'],
          ['Купец Василий Варли (с неустойкой)', '8 000 руб.'],
          ['Поручик Дмитрий Бернардаки', '6 000 руб.'],
          ['София Довнарова', '2 120 руб.'],
          ['Дворянка Анна Дашкевичева', '2 000 руб.'],
          ['Евангелическое Воспитательное Заведение', '1 400 руб. (с %)'],
          ['Помещица Евфимия Селявина', '1 025 руб.'],
          ['Купец Фогельсон', '800 руб.'],
          ['Юзефина Довмонт и Виктория Шепелевичева', '750 руб.'],
          ['Подполковник Никифор Юров', '600 руб.'],
        ],
      },
    ],
    highlights: [
      {
        heading: 'Казённые долги и штрафы',
        items: [
          'Недоимки по продаже вина в Кубличах — 240 руб. 45 коп.',
          'Рекрутские повинности и пени — около 83 руб.',
          'Долг за содержание корчм — 105 руб.',
          'Штрафы за гербовые пошлины, акцизные свидетельства и недоимки по Уездному казначейству.',
        ],
      },
    ],
    sources: [],
    backupPdfUrl: '/assets/aistudio/033_____________-_______________-1864-____-__-______-_______-____09455bd2.pdf',
  },
  {
    id: 'doc-034-auctions-1883',
    section: 'documents',
    pageCode: '034',
    shortTitle: 'Торги 1883 г. (Лепельский уезд)',
    title: 'Публичные торги в Лепельском уезде (1883 г.)',
    subtitle: 'Витебское Губернское Правление · Объявление № 3441',
    period: '5 августа 1883 г.',
    location: 'Лепельский уезд, 4-й стан',
    paragraphs: [
      'Торги по обоим фольваркам назначены на 5 августа 1883 года в присутствии Витебского Губернского Правления (с переторжкой через три дня) для удовлетворения долговых исков владельцев.',
    ],
    tables: [
      {
        heading: 'Фольварк Заглинники и фольварк Станиславово',
        columns: ['Параметр', 'Заглинники', 'Станиславово'],
        rows: [
          [
            'Владельцы',
            'Наследники Фомы Свирщевского — Игнатий и Аркадий',
            'Наследники дворянина Ивана Николаевича Самуйло',
          ],
          [
            'Местоположение',
            'Лепельский уезд, 4-й стан',
            '4-й стан, 1 верста от м. Кубличи (120 вёрст до Витебска, 40 до Лепеля, 50 до Полоцка)',
          ],
          ['Земля', '45 дес. (16 дес. неудобной)', '40 дес. (1 дес. неудобной)'],
          ['Строения / аренда', 'Жилые, хозпостройки и сад', 'Постройки; аренда Франца Реутта (с 1876 г., 12 лет, 50 руб./год)'],
          ['Оценка', '1 426 руб.', '1 140 руб.'],
          [
            'Долги',
            'С. Рыжи — 185 руб. 78 коп.; хлеб — 38 руб. 88 коп.; К. Берлин — 1 460 руб. 56 коп.; казённые — ~12 руб.',
            'Иск дворянки Сусанны Самуйло — 1 700 руб. и прочие взыскания',
          ],
        ],
      },
    ],
    sources: [],
    backupPdfUrl: '/assets/aistudio/034_____________-___________________-_____-_-__________-_____-18_da7c6aa7.pdf',
  },

  // ======================== УШАЧСКОЕ ГЕТТО (035) ========================
  {
    id: 'ghetto-035-ushachy',
    section: 'ghetto',
    pageCode: '035',
    shortTitle: 'Ушачское гетто',
    title: 'Ушачское гетто',
    subtitle: 'Еврейская община местечка и события 1941–1942 годов',
    period: 'октябрь 1941 — январь 1942 гг.',
    location: 'г.п. Ушачи (бывшая улица с синагогой)',
    heroImageUrl: '/assets/pdf-images/035_0.jpg',
    heroCaption: 'Фото со страницы PDF 035: территория бывшего гетто в Ушачах (фото: Александр Литин, 2012 г., архив Yad Vashem).',
    paragraphs: [
      'Евреи впервые поселились в Ушачах в середине XVII века. В начале советского периода здесь действовала школа идиша; часть жителей работала в местном колхозе, другие были ремесленниками. В 1923 году в Ушачах проживал 861 еврей (63 % населения), а в конце 1930-х годов оставалось около 500 человек. После начала Второй мировой войны сюда прибыли еврейские беженцы из Польши.',
      'Немцы оккупировали Ушачи 3 июля 1941 года. На восток успели эвакуироваться лишь десять еврейских семей. Оставшихся обязали носить жёлтую звезду Давида на груди и спине, запретили покупки на рынке и заставляли выполнять изнурительную работу.',
      'В октябре 1941 года 460 евреев из Ушачей были сосредоточены в гетто на улице, где располагалась синагога. Примерно через месяц его окружили колючей проволокой и взяли под охрану белорусской полиции. Условия жизни были тяжёлыми: многие умирали от голода или замерзали насмерть. Старейшиной немцы назначили человека по имени Азриэль.',
      'Когда несколько белорусов предупредили жителей о подготовке ям накануне ликвидации гетто, немногим удалось бежать. Оставшиеся евреи были убиты 12 января 1942 года возле местного православного кладбища. Через несколько дней около 200 евреев из Кубличей доставили в то же гетто; они подожгли дом и попытались бежать — одни погибли в пожаре, другие были расстреляны.',
      'Ушачи были освобождены Красной Армией 29 июня 1944 года.',
    ],
    timeline: [
      { year: 'сер. XVII в.', text: 'Первое поселение евреев в Ушачах.' },
      { year: '1923', text: '861 еврей (63 % населения местечка).' },
      { year: '03.07.1941', text: 'Оккупация Ушачей немецкими войсками.' },
      { year: 'окт. 1941', text: 'Создание гетто (460 узников) на улице с синагогой.' },
      { year: '12.01.1942', text: 'Ликвидация гетто возле православного кладбища; вскоре гибель ~200 евреев из Кубличей.' },
      { year: '29.06.1944', text: 'Освобождение Ушачей.' },
    ],
    sources: [
      {
        label: 'Yad Vashem — Untold Stories: Ushachi (14622028)',
        url: 'https://collections.yadvashem.org/en/untold-stories/community/14622028',
      },
    ],
    backupPdfUrl: '/assets/aistudio/035_________-______2d6082f6.pdf',
  },
];
