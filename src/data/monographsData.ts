export interface SourceLink {
  label: string;
  url: string;
  note?: string;
}

export interface LandmarkTimelineItem {
  year: string;
  text: string;
}

export interface LandmarkMapItem {
  label: string;
  imageUrl: string;
  photoId: string;
  caption: string;
}

export interface LandmarkMonograph {
  id: string;
  tabLabel: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  builtPeriod: string;
  style: string;
  locationLabel?: string;
  coordinatesLabel?: string;
  heroImageUrl: string;
  heroPhotoId: string;
  heroCaption: string;
  paragraphs: string[];
  timeline: LandmarkTimelineItem[];
  locationMaps?: LandmarkMapItem[];
  perspectiveTitle?: string;
  perspectiveViews?: LandmarkMapItem[];
  serviceInfo?: {
    clergy: string;
    schedule: { label: string; time: string }[];
  };
  relatedPhotoIds: string[];
  sources: SourceLink[];
}

export const LANDMARK_MONOGRAPHS: LandmarkMonograph[] = [
  {
    id: 'kostel-svyatogo-lavrentiya',
    tabLabel: 'Св. Лаврентия',
    indexLabel: 'Страница 003',
    title: 'Костёл Святого Лаврентия',
    subtitle: 'Памятник архитектуры неоготики, 1908–1913 гг.',
    builtPeriod: '1908–1913 гг.',
    style: 'Неоготика (неоштукатуренный красный кирпич)',
    locationLabel: 'ул. Петруся Бровки / ул. Школьная (южнее пляжа и танцплощадки)',
    coordinatesLabel: '55.177318° N, 28.615005° E',
    heroImageUrl: '/assets/aistudio/_______297d6d0f.JPG',
    heroPhotoId: 'lawrence-modern-restored',
    heroCaption:
      'Современный вид сверху на восстановленный краснокирпичный костёл Святого Лаврентия на углу ул. Петруся Бровки и ул. Школьной.',
    paragraphs: [
      'Костёл Святого Лаврентия — памятник архитектуры неоготики, возведённый в 1908–1913 годах. Первый храм в честь святого Лаврентия в Ушачах появился при доминиканском монастыре, который в 1716 году основал Иероним Жаба с женой Катажиной из рода Протасевичей. После получения Ушачами магдебургского права святой Лаврентий стал покровителем не только костёла, но и всего местечка.',
      'После событий 1830–1831 гг. доминиканский монастырь закрыли, и костёл стал приходским. Вследствие восстания 1863 года приход был ликвидирован, а здание преобразовано в православную церковь.',
      'В 1905 году вышел «Манифест об укреплении начал веротерпимости», и католики Ушачей получили разрешение на восстановление прихода и строительство нового храма из красного неоштукатуренного кирпича. Первоначально главный фасад украшали две башни, которые, к сожалению, не сохранились.',
      'В 1932 году храм закрыли. Католический приход Святого Лаврентия был возрождён только в 1994 году. В 2001-м верующим вернули здание костёла и начали реставрационные работы, которые продолжались три года. Сегодня храм действует и хорошо виден на углу улиц Петруся Бровки и Школьной.',
    ],
    locationMaps: [
      {
        label: 'Старая панорама (нач. XX в.)',
        imageUrl: '/assets/aistudio/image_787e8e6c.png',
        photoId: 'lawrence-panorama-marked',
        caption:
          'Красным контуром справа выделен костёл Святого Лаврентия с двумя утраченными неоготическими шпилями.',
      },
      {
        label: 'Современная карта г.п. Ушачи',
        imageUrl: '/assets/aistudio/image_4ac0c90e.png',
        photoId: 'lawrence-modern-map',
        caption:
          'Сохранившийся действующий храм отмечен на углу ул. Петруся Бровки и ул. Школьной, южнее пляжа и танцплощадки.',
      },
    ],
    perspectiveTitle: 'Этапы жизни храма (1908 г. — сегодня)',
    perspectiveViews: [
      {
        label: '1908–1913 · Строительство',
        imageUrl: '/assets/aistudio/414_b32e480f.jpg',
        photoId: 'lawrence-construction-1910',
        caption:
          '«Budujący się kościół w Uszaczu» — леса вокруг возводимых башен и приходской дом справа.',
      },
      {
        label: '1920–1930-е · Две башни',
        imageUrl: '/assets/aistudio/423715_366781856685679_2016704241_n_3a549732.jpg',
        photoId: 'lawrence-postcard-spires',
        caption:
          'Старая открытка с первоначальным обликом двух высоких островерхих неоготических башен.',
      },
      {
        label: '1990-е · Руины до работ',
        imageUrl: '/assets/aistudio/ushachy-kascel-5282-1328098910_b2_47c4dcbd.jpg',
        photoId: 'lawrence-ruins-diagonal',
        caption:
          'Сохранившийся кирпичный остов без башен и кровли накануне возвращения верующим.',
      },
      {
        label: '2001–2004 · Новая кровля',
        imageUrl: '/assets/aistudio/viususza03-08_75adabce.jpg',
        photoId: 'lawrence-restoration-roof',
        caption:
          'Трёхлетняя реставрация: возведение стропильной системы над краснокирпичными стенами.',
      },
    ],
    timeline: [
      { year: '1716', text: 'Основание доминиканского монастыря и первого католического храма в Ушачах.' },
      { year: '1830–31', text: 'Закрытие доминиканского монастыря; храм становится приходским.' },
      { year: '1863', text: 'Ликвидация прихода, преобразование храма в православную церковь.' },
      { year: '1905', text: 'Манифест о веротерпимости — разрешение на возведение нового костёла.' },
      { year: '1908–13', text: 'Строительство краснокирпичного неоготического храма с двумя башнями.' },
      { year: '1932', text: 'Закрытие храма в советский период.' },
      { year: '1994', text: 'Возрождение католического прихода Святого Лаврентия.' },
      { year: '2001–04', text: 'Возвращение здания верующим и трёхлетняя реставрация.' },
    ],
    serviceInfo: {
      clergy: 'ксендз Алексей Ассон',
      schedule: [
        { label: 'Будние дни', time: '17:30' },
        { label: 'Среда', time: '7:00' },
        { label: 'Воскресенье', time: '11:00' },
      ],
    },
    relatedPhotoIds: [
      'lawrence-construction-1910',
      'lawrence-postcard-spires',
      'lawrence-ruins-river',
      'lawrence-ruins-winter',
      'lawrence-ruins-street',
      'lawrence-ruins-diagonal',
      'lawrence-restoration-front',
      'lawrence-restoration-apse',
      'lawrence-restoration-portal',
      'lawrence-restoration-roof',
      'chapel-st-lawrence-2004',
      'construction-2004',
      'lawrence-modern-restored',
      'ushachy-modern-aerial',
      'river-bridge-panorama',
    ],
    sources: [
      {
        label: 'Википедия — Церковь Святого Лаврентия (Ушачи)',
        url: 'https://ru.wikipedia.org/wiki/%D0%A6%D0%B5%D1%80%D0%BA%D0%BE%D0%B2%D1%8C_%D0%A1%D0%B2%D1%8F%D1%82%D0%BE%D0%B3%D0%BE_%D0%9B%D0%B0%D0%B2%D1%80%D0%B5%D0%BD%D1%82%D0%B8%D1%8F_(%D0%A3%D1%88%D0%B0%D1%87%D0%B8)',
      },
      {
        label: 'Ушачский райисполком — буклет (PDF)',
        url: 'https://ushachi.vitebsk-region.gov.by/uploads/files/2025/Kostel-Lavrentija.pdf',
      },
      {
        label: 'Belarus.travel — Костёл Святого Лаврентия',
        url: 'https://ru.belarus.travel/landmarks/kostel-sviatogo-lavrentiia',
      },
      {
        label: 'Яндекс Карты — расположение храма',
        url: 'https://yandex.by/maps/org/kostyol_svyatogo_lavrentiya/172249500730/?ll=28.615005%2C55.177318&z=16',
      },
      {
        label: 'Poshyk.info — обзор костёла в Ушачах',
        url: 'https://poshyk.info/kostel-ushachi/',
      },
      {
        label: 'CTV.by — история строительства по рассказам старожилов',
        url: 'https://ctv.by/news/obshestvo/kak-vozvodili-velichestvennyj-neogoticheskij-kostyol-v-ushachah-udivitelnaya-istoriya-ot-starozhilov',
      },
      {
        label: 'Vetliva.ru — карточка достопримечательности',
        url: 'https://vetliva.ru/belarus/what-to-see/kostel-svyatogo-lavrentiya-v-gorode-ushachi/',
      },
      {
        label: 'Museum.by — музейная справка',
        url: 'https://museum.by/en/node/85857',
      },
      {
        label: 'Photobelta.by — фоторубрика БЕЛТА',
        url: 'https://photobelta.by/ru/photo-ru/getRubric/77651/?curr_rubric_id=300',
      },
      {
        label: 'Probelarus.by — фото и описание',
        url: 'https://probelarus.by/belarus/sight/kostely/1493729657.html',
      },
      {
        label: 'My-places.by — путеводитель',
        url: 'https://my-places.by/places/ushachi-kostyol-svyatogo-lavrentiya',
      },
      {
        label: 'Глобус Беларуси — архивные фото костёла',
        url: 'https://globustut.by/ushachi/kostel.htm',
      },
    ],
  },
  {
    id: 'kostel-svyatogo-geronima-dominikantsy',
    tabLabel: 'Св. Геронима (доминиканцев)',
    indexLabel: 'Страница 013',
    title: 'Костёл Святого Геронима и кляштор доминиканцев',
    subtitle: 'Двухбашенный барочный комплекс на бывш. Рыночной площади',
    builtPeriod: 'XVIII в. (основан в 1716 г.)',
    style: 'Барокко (белёный камень, две ярусные башни)',
    locationLabel: 'ул. Ленинская, парковка между Музеем им. В.Е. Лобанка и «Европой» (д. 25)',
    heroImageUrl: '/assets/aistudio/U_a_y__Daminikanski.______________________1833___2__3f1066ef.jpg',
    heroPhotoId: 'dominican-facade-drawing-1833',
    heroCaption:
      'Цветной обмерный чертёж главного фасада костёла 1833 года: Всевидящее Око во фронтоне, скульптура на аттике и три колокола в правой башне.',
    paragraphs: [
      'Костёл Святого Геронима и кляштор доминиканцев были главным духовным и градостроительным акцентом старых Ушачей. Двухбашенный побелённый храм возвышался над излучиной реки Ушача и Рыночной площадью (позже — улицей Октябрьской, ныне — улицей Ленинской).',
      'На обмерных чертежах 1833 года сохранился не только облик главного фасада (со Всевидящим Оком во фронтоне, скульптурой на аттике и тремя колоколами в башне), но и детальный генплан всего монастырского комплекса у берега Ушачи: самого костёла, двухэтажного корпуса кляштора, кухни, амбара, бани и сараев.',
      'После закрытия монастыря и восстания 1863 года костёл отобрали и передали православному приходу — на старых открытках начала XX века он подписан как «Церковь м. Ушачи», а знаменитый снимок улицы Октябрьской 1930-х годов выполнил фотограф Залмон Фурман.',
      'По современной карте посёлка точное место храма находится на южной стороне улицы Ленинской, на месте нынешней парковки между Музеем народной славы имени В.Е. Лобанка и зданием «Европа» (дом № 25), к северу от танцплощадки и пляжа, прямо напротив дома № 22А и рынка. В годы войны костёл и соседняя застройка были разрушены — это зафиксировано на редком зимнем кинокадре «Эпохи Барадулина» с той же точки Октябрьской улицы.',
      'Снимки, сделанные с верхней части костёла (и с той же линии обзора после его утраты), помогают точно понять масштаб улицы: на кадрах 1930-х, 1940-х и 1970–1980-х годов просматривается один и тот же коридор улицы Октябрьской (Ленинской) с характерным угловым магазином на переднем плане и рядом одноэтажных лавок за ним. Удивительно, но эта одноэтажная застройка — включая нынешнее здание редакции газеты «Патрыёт» на углу с улицей Советской — сохранилась до наших дней.',
    ],
    locationMaps: [
      {
        label: 'Генплан кляштора (1833 г.)',
        imageUrl: '/assets/aistudio/U_a_y__Daminikanski.______________________1833__054a8486.jpg',
        photoId: 'dominican-plan-1833',
        caption:
          'Архивный чертёж 1833 г.: расположение костёла, кляштора и хозяйственного двора у излучины р. Ушача и моста.',
      },
      {
        label: 'Старая панорама (нач. XX в.)',
        imageUrl: '/assets/aistudio/image_9688e00c.png',
        photoId: 'dominican-panorama-marked',
        caption:
          'В красной рамке слева на холме — костёл Святого Геронима и кляштор доминиканцев; справа на горизонте — костёл Святого Лаврентия.',
      },
      {
        label: 'Карта и направление обзора',
        imageUrl: '/assets/aistudio/image_bc85d68e.png',
        photoId: 'dominican-modern-map',
        caption:
          'Красный контур — место костёла (парковка у Музея им. В.Е. Лобанка); стрелка — направление снимков на восток к рынку и зданию «Патрыёт».',
      },
    ],
    perspectiveViews: [
      {
        label: '1930-е · Угловой магазин',
        imageUrl: '/assets/aistudio/________a6d30aca.JPG',
        photoId: 'corner-shop-cobble',
        caption:
          'Ранний вид вдоль булыжной мостовой на угловой деревянный магазин и побелённый торговый ряд.',
      },
      {
        label: '1940-е · Колонна на улице',
        imageUrl: '/assets/aistudio/AIEnhancer_photo_2026-04-09_14-28-56_f0bb471f.png',
        photoId: 'main-street-1940s',
        caption:
          'Улучшенная ч/б панорама с верхней части костёла: тот же ряд домов и идущая по улице колонна.',
      },
      {
        label: '1970–80-е · Зимняя перспектива',
        imageUrl: '/assets/aistudio/ai-image-2026-04-30-de17fed2_acb4a3fd.jpg',
        photoId: 'winter-street-truck',
        caption:
          'Та же точка обзора спустя десятилетия: бывший угловой магазин перестроен в кирпиче, а позади выросли пятиэтажки.',
      },
      {
        label: 'Сегодня · Сохранившийся ряд',
        imageUrl: '/assets/aistudio/image_d563a916.png',
        photoId: 'leninskaya-surviving-row-modern',
        caption:
          'Обратный вид по ул. Ленинской: обведены уцелевшие одноэтажные здания (редакция газеты «Патрыёт»), стрелкой слева указано место костёла.',
      },
    ],
    timeline: [
      { year: '1716', text: 'Основание кляштора доминиканцев Иеронимом Жабой и Катажиной Протасевич.' },
      { year: '1792', text: 'Комплекс нанесён на рукописный план местечка Ушачи («Mappa Miasta Uszacza»).' },
      { year: '1830–31', text: 'Закрытие доминиканского монастыря.' },
      { year: '1833', text: 'Составлены обмерные планы, фасад и цветной чертёж всего монастырского комплекса.' },
      { year: 'После 1863', text: 'Костёл отобран и передан православным (открытка «Церковь м. Ушачи»).' },
      { year: '1903', text: 'Раннее графическое изображение фасада на Рынке.' },
      { year: '1930-е', text: 'Фотоснимок улицы Октябрьской (Залмон Фурман) и довоенные кадры фасадов.' },
      { year: '1941–44', text: 'Разрушение храма (военные руины и зимний кинокадр «Эпохи Барадулина»); сегодня на этом месте парковка.' },
    ],
    relatedPhotoIds: [
      'dominican-facade-drawing-1833',
      'dominican-plan-1833',
      'dominican-orthodox-postcard',
      'dominican-front-facade',
      'dominican-side-facade',
      'dominican-ruins-war',
      'dominican-winter-ruins',
      'october-cobble-street',
      'october-hill-view',
      'dominican-closeup-1941',
      'dominican-meadow-1941',
      'corner-shop-cobble',
      'main-street-1940s',
      'winter-street-truck',
      'leninskaya-surviving-row-modern',
      'map-ushachy-1792',
    ],
    sources: [],
  },
];
