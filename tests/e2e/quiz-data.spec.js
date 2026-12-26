const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect, test } = require('@playwright/test');

const entryPoint = pathToFileURL(path.resolve(__dirname, '../../index.html')).href;
const expectedRounds = [
  { title: 'Узнай персонажа', count: 10, type: 'image' },
  { title: 'Музыкальный', count: 21, type: 'audio' },
  { title: 'Логика и эрудиция', count: 7, type: 'image' },
  { title: 'Видеофрагменты', count: 10, type: 'video' },
  { title: 'Финальный', count: 3, type: 'image' },
];
const extensionsByMediaType = {
  image: ['jpeg'],
  audio: ['mp3', 'mp4'],
  video: ['mp4'],
};
const originalVideoIds = [
  'yXQViqx6GMY', 'wtHra9tFISY', 'OREzZ4_iGJg', 'u7HF4JG1pOg', 'Ff45c0lYj04',
  'CziHrYYSyPc', '4hj8M8XZpis', 'XxxfQ7-aMrE', 'KRVhWPignvU', 'TaV1r341wYk',
  'GPoPKwXybY4', 'KRRoQkkwuJE', 'tO91c8vbT7A', 'xtxjm7ciwmc', '1EozE3URh-8',
  'xJBI_vCheSg', '6eLnnZnXcX8', 'BuYf0taXoNw', 'wDoDYEFIMas', '_GuRXFXDt_o', '-tJYN-eG1zk',
];

async function openQuizData(page) {
  await page.goto(entryPoint);
  const data = await page.evaluate(() => window.QUIZ_DATA ?? null);
  expect(data, 'The offline page must load window.QUIZ_DATA').not.toBeNull();
  return data;
}

test('loads all round records with complete fields and exact local media paths offline', async ({ page }) => {
  const remoteRequests = [];
  const pageErrors = [];
  page.on('request', (request) => {
    if (/^https?:/i.test(request.url())) remoteRequests.push(request.url());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));

  const data = await openQuizData(page);
  expect(Array.isArray(data.rounds)).toBe(true);
  expect(data.rounds).toHaveLength(5);

  const paths = [];
  for (const [index, round] of data.rounds.entries()) {
    const expected = expectedRounds[index];
    expect(round.id).toBe(index + 1);
    expect(round.title).toBe(expected.title);
    expect(round.mediaType).toBe(expected.type);
    expect(round.questions).toHaveLength(expected.count);
    for (const [questionIndex, question] of round.questions.entries()) {
      expect(question.round).toBe(index + 1);
      expect(question.position).toBe(questionIndex + 1);
      for (const field of ['prompt', 'hint', 'answer', 'mediaDescription']) {
        expect(typeof question[field], `round ${round.id}, question ${question.position}, ${field}`).toBe('string');
        expect(question[field].trim()).not.toBe('');
      }
      const number = String(questionIndex + 1).padStart(2, '0');
      const mediaType = question.mediaType || round.mediaType;
      expect(extensionsByMediaType).toHaveProperty(mediaType);
      expect(question.mediaPath.startsWith(`media/r${index + 1}/${number}.`)).toBe(true);
      expect(extensionsByMediaType[mediaType]).toContain(path.extname(question.mediaPath).slice(1));
      if (round.id === 2) {
        expect(question.originalUrl).toBe(`https://www.youtube.com/watch?v=${originalVideoIds[questionIndex]}`);
      } else {
        expect(question.originalUrl).toBeUndefined();
      }
      paths.push(question.mediaPath);
    }
  }
  expect(paths).toHaveLength(51);
  expect(new Set(paths).size).toBe(51);
  expect(remoteRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('preserves representative source records, quotation marks, cue times and emoji', async ({ page }) => {
  const { rounds } = await openQuizData(page);
  const samples = [
    {
      round: 1, position: 2,
      prompt: '«Компактный ночной гремлин с длинными острыми ушами-рожками и зигзагом вместо хвоста. Осторожно: при плохом настроении может реально ударить током!»',
      hint: '«Жёлтый и самый известный покемон в мире»',
      answer: 'Пикачу',
      mediaDescription: 'Чёрный силуэт сбоку или анфас с выделенными ушами и молнией-хвостом',
      mediaPath: 'media/r1/02.jpeg',
    },
    {
      round: 2, position: 6,
      prompt: '«Песня-победитель «Евровидения», которая порвала всю Европу. Кто её поёт (певец или певица), на каком языке песня и откуда исполнительница?»',
      hint: '«Запоминается по фирменным «куриным» звукам. Исполнительница победила в 2018 году.»',
      answer: 'Нетта Барзилай (Netta) — «Toy». Певица из Израиля. Песня в основном на английском языке (с фразой на иврите «Ani lo buba» — «я не кукла»).',
      mediaDescription: 'Первые 5 сек (фирменный лупер и "кудахтанье")',
      mediaPath: 'media/r2/06.mp3',
    },
    {
      round: 2, position: 10,
      prompt: '«Культовый трек 80-х из фильма о команде, которая выезжает на очень странные вызовы по всему Нью-Йорку. Назовите фильм — и главное: какой совет даёт песня, если в вашем доме вдруг происходит нечто непонятное?»',
      hint: '«За рулём у них переделанный белый катафалк с сиреной, а за спиной — тяжёлые ранцы, из которых нельзя «скрещивать лучи».»',
      answer: '«Охотники за привидениями» (Ghostbusters, 1984) — Ray Parker Jr. Совет: позвонить им («Who you gonna call?»).',
      mediaDescription: 'Первые 5 сек (бас и клавиши)',
      mediaPath: 'media/r2/10.mp3',
    },
    {
      round: 2, position: 17,
      prompt: '«Самая главная песня на планете для утра 1 января — чуть грустная, но невероятно красивая»',
      hint: '«Шведская четвёрка ABBA»',
      answer: 'ABBA — Happy New Year',
      mediaDescription: 'Первые 5 сек фортепиано',
      mediaPath: 'media/r2/17.mp3',
    },
    {
      round: 2, position: 18,
      prompt: '«Свистать всех наверх! Эта мелодия моментально переносит на палубу легендарного пиратского корабля. Как называется этот корабль — и сколько примерно лет этой мелодии (к Новому 2027 году)?»',
      hint: '«Название корабля состоит из двух слов — цвета и драгоценного камня со дна океана. А первый фильм вышел в начале 2000-х.»',
      answer: '«Чёрная жемчужина» (He\'s a Pirate). Мелодии 23 года — первый фильм вышел в 2003 году (в 2027-м исполнится 24).',
      mediaDescription: 'Первые 5 сек струнных',
      mediaPath: 'media/r2/18.mp3',
    },
    {
      round: 2, position: 20,
      prompt: '«Музыка из нашего детства, которая до сих пор отлично поднимает настроение! Вопрос в честь символа 2027 года: была ли среди этих знаменитых музыкантов коза? И назовите всех четверых зверей из команды.»',
      hint: '«Соберите по памяти весь состав труппы Трубадура — их ровно четверо, и все очень шумные.»',
      answer: 'Нет, козы там не было. В команде «Бременских музыкантов» были осёл, пёс, кот и петух.',
      mediaDescription: 'Первые 5 сек',
      mediaPath: 'media/r2/20.mp3',
    },
    {
      round: 3, position: 4,
      prompt: '«Сколько месяцев в 2027 году имеют 28 дней?»',
      hint: '«Не торопитесь думать только про февраль!»',
      answer: 'Все 12 месяцев (в каждом месяце есть 28-е число)',
      mediaDescription: 'Слайд с красивым календарём 2027 года',
      mediaPath: 'media/r3/04.jpeg',
    },
    {
      round: 4, position: 1,
      prompt: '«Вопрос на реальную физику: если бы этот утюг или банка с краской прилетели в голову по-настоящему, что ударило бы сильнее — этот «привет» от Кевина или коронный удар Майка Тайсона?»',
      hint: '«Вместо мягкой боксёрской перчатки здесь тяжёлый твёрдый металл, который летит сверху прямо в одну точку.»',
      answer: 'Удар утюга / банки с краской сильнее и опаснее удара Тайсона. Жёсткий металл бьёт в малую площадь без амортизации перчатки — в реальной жизни это тяжёлая травма, а не шишка.',
      mediaDescription: '~1:22:00 (ведро с краской или утюг летит в голову бандитам)',
      mediaPath: 'media/r4/01.mp4',
    },
    {
      round: 4, position: 2,
      prompt: '«Вопрос посложнее: как именно это случайное падение на арбузной корке связано с бриллиантами?»',
      hint: '«Дело не в самой травме, а в том, что Семён Семёнович крикнул при падении — и за кого его из-за этого приняли.»',
      answer: 'Падая, он случайно выкрикнул секретный пароль — «Чьёрт побьери!». Его приняли за связного (Гешу Козодоева), которого должны были перехватить и закатать ему бриллианты в гипс вместо обычного перелома.',
      mediaDescription: '~0:22:00 (Семён Семёнович поскальзывается на арбузной корке)',
      mediaPath: 'media/r4/02.mp4',
    },
    {
      round: 4, position: 3,
      prompt: '«А вот каверза: кто на самом деле слепил этого снеговика и зачем Анна вообще пошла в тот лес? И бонусом — назовите всех троих спутников Олафа.»',
      hint: '«Снеговик появился случайно, когда одна королева ушла в горы и пела свой главный хит о свободе. А среди спутников — принцесса, парень-ледоруб и его рогатый напарник (только не перепутайте их имена!).»',
      answer: 'Слепила Эльза (в порыве магии, когда сбежала в горы и пела «Отпусти и забудь»), Анна шла её вернуть и снять вечную зиму, а спутники — Анна, Кристофф и олень Свен.',
      mediaDescription: '~0:38:00 (первая встреча Анны и Кристоффа с Олафом)',
      mediaPath: 'media/r4/03.mp4',
    },
    {
      round: 4, position: 4,
      prompt: '«Урок по правильному произношению. Назовите фильм, а главное — у кого в классе получилось произнести заклинание правильно и что именно удалось сделать с его помощью?»',
      hint: '«Правильное ударение — ЛевиОса. Справилась отличница, которая сидела рядом с Роном, а задачей на уроке было заставить левитировать очень лёгкий предмет.»',
      answer: '«Гарри Поттер и философский камень» (2001). Заклинание получилось у Гермионы Грейнджер — она смогла поднять в воздух (заставить левитировать) перо.',
      mediaDescription: '~1:00:00 (Гермиона поправляет Рона на уроке чар)',
      mediaPath: 'media/r4/04.mp4',
      answerVideo: {
        mediaPath: 'media/r4/04-answer.mp4',
        mediaDescription: 'Продолжение сцены: перо поднимается в воздух у Гермионы',
      },
    },
    {
      round: 4, position: 5,
      prompt: '«Самое честное видео о том, как мы собираемся на семейный ужин 31 декабря. Чем в итоге заканчиваются все его примерки и какой шотландский наряд он примерял?»',
      hint: '«У него сработала самая честная реакция после фразы «мне нечего надеть», а в кадре ещё мелькал очень спорный шотландский наряд.»',
      answer: 'Решил никуда не идти («Всё, я не пойду!»). А среди примерок самым запоминающимся был килт.',
      mediaDescription: '~0:48:00 (Гринч с Джимом Керри примеряет наряд и орёт в зеркало)',
      mediaPath: 'media/r4/05.mp4',
    },
    {
      round: 4, position: 6,
      prompt: '«Лучший способ сэкономить на новогодних пробках — просто разогнаться до 88 миль в час! Вопрос со звёздочкой: в какой год вскоре отправится на этой машине Марти и годом какого животного по восточному календарю он был?»',
      hint: '«Марти попадает на 30 лет назад от 1985-го. А с животным вообще подарок — оно прямо связано с нашим праздником 2027!»',
      answer: '1955 год — и это тоже год Козы (Овцы).',
      mediaDescription: '~0:32:00 (машина исчезает на парковке, оставляя огненные следы)',
      mediaPath: 'media/r4/06.mp4',
    },
    {
      round: 4, position: 7,
      prompt: '«Самый романтичный момент мирового кино. На дворе середина апреля в Северной Атлантике, ночь, на носу встречный ледяной ветер. Примерно какая там температура воздуха и воды — и почему герои одеты так, будто на прогулке весной?»',
      hint: '«Вода на грани замерзания, на воздухе почти морозно, а согревала их явно не куртка.»',
      answer: 'На воздухе около +3…+6 °C, вода примерно 0…–2 °C. Одеты совсем не по погоде — грели их только киномагия и романтика.',
      mediaDescription: '~0:52:00 (Джек и Роза на носу корабля под закатным солнцем)',
      mediaPath: 'media/r4/07.mp4',
    },
    {
      round: 4, position: 8,
      prompt: '«Инструкция, как правильно танцевать на домашней вечеринке после полуночи! Как зовут главного танцора в этой сцене?»',
      hint: '«Он считает себя королём всех лемуров.»',
      answer: 'Король Джулиан.',
      mediaDescription: '~0:36:00 (танцы лемуров в джунглях)',
      mediaPath: 'media/r4/08.mp4',
    },
    {
      round: 4, position: 9,
      prompt: '«Когда пытаешься увернуться от лишних салатов 2 января, используя всю свою ловкость! Он так красиво уклоняется от пуль... а чем именно для Нео заканчивается эта конкретная сцена через пару секунд?»',
      hint: '«Две пули его всё-таки задевают, и спасает его Тринити со знаменитой короткой фразой.»',
      answer: 'Его ранит в плечо и ногу, а агента добивает Тринити со словами: «Увернись от этого» (Dodge this).',
      mediaDescription: '~1:44:00 (легендарное уклонение от пуль на крыше)',
      mediaPath: 'media/r4/09.mp4',
    },
    {
      round: 4, position: 10,
      prompt: 'Самое эффектное появление капитана за всю историю кинематографа! Вопрос проще некуда: сколько стоила парковка этой тонущей лодки на пирсе?',
      hint: 'Смотритель порта назвал минимальную цену в шиллингах, но Джек заплатил в три раза больше, лишь бы не записывать название лодки.',
      answer: '1 шиллинг (но Джек заплатил 3 шиллинга, чтобы в портовую книгу не записывали имя).',
      mediaDescription: '~0:06:00 (первый выход Джека Воробья на пристань)',
      mediaPath: 'media/r4/10.mp4',
    },
    {
      round: 5, position: 2,
      prompt: '«Главный киноребус». Расшифруйте культовый мультфильм по четырём эмодзи: 🦁 + 👑 + 🐗 + 🦡',
      hint: '«Там звучит знаменитое "Акуна Матата"!»',
      answer: '«Король Лев»',
      mediaDescription: 'Яркий слайд с крупными эмодзи на тёмном фоне',
      mediaPath: 'media/r5/02.jpeg',
    },
  ];

  for (const sample of samples) {
    const question = rounds[sample.round - 1].questions[sample.position - 1];
    expect(question).toMatchObject(sample);
  }
});

test('loads the data as a relative classic script without exposing answers on the shell', async ({ page }) => {
  const data = await openQuizData(page);
  const scripts = await page.locator('script[src]').evaluateAll((elements) =>
    elements.map((script) => ({
      src: script.getAttribute('src'),
      type: script.getAttribute('type'),
    })),
  );
  const dataScript = scripts.find((script) => script.src === 'data.js');
  expect(dataScript).toBeDefined();
  expect(['', 'text/javascript', 'application/javascript']).toContain((dataScript.type || '').toLowerCase());
  const visibleText = await page.locator('body').innerText();
  for (const round of data.rounds) {
    for (const question of round.questions) {
      expect(visibleText).not.toContain(question.answer);
      expect(visibleText).not.toContain(question.hint);
    }
  }
});
