---
title: GAN и экзаменационный практикум
description: Состязание генератора и дискриминатора плюс mock-экзамен по всему курсу — 8 объяснений, 6 багов, 4 задачи, с разбором каждого символа.
tags:
  - ai
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="ai-14" data-subtopic="ai-14" data-title="GAN и экзаменационный практикум" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="ai" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">ИИ · GAN и экзаменационный практикум · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Последний урок закрывает GAN и собирает весь курс в один экзамен. Сначала — две сети, которые играют друг против друга: генератор из шума и дискриминатор, который ловит подделку. Потом — практикум в формате экзамена: восемь карточек «объясни код за 90 секунд», шесть «найди баг» и четыре «напиши с нуля». Это не новая теория, а проверка того, что предыдущие тринадцать уроков уложились в голове. В каждой карточке добавлен разбор символов: Бергант спрашивает не «что такое GAN», а что означает `trainable = False` и почему `gan.compile` вызывается после заморозки.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — генератор, дискриминатор, заморозка, `train_on_batch`.
- «Где ошибка?» — не заморожен дискриминатор, перепутаны метки, неверная размерность.
- «Напиши» — мини-GAN, TF-IDF, CNN или пайплайн инференса.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

## 1. Две сети против друг друга

GAN — это генератор и дискриминатор. Генератор получает случайный шум и превращает его в объект: «он не решает, какую цифру генерировать. Он просто преобразует шум так, чтобы получилась какая-нибудь цифра и все». Дискриминатор получает объект — настоящий или поддельный — и выдаёт одно число: вероятность, что объект настоящий.

> «GAN это архитектура, в которой нейронные сети пытаются переиграть друг друга. То есть если одна выиграет, вторая проиграет.»

Задачи у них противоположны. Генератор хочет, чтобы дискриминатор не отличил фейк от правды. Дискриминатор хочет отличать всегда. «Это у нас антагонистическое поведение. Это такой термин из теории игры». В отличие от seq2seq, где две сети тянут в одну сторону, здесь улучшение одной ухудшает положение другой.

Нетренированный генератор выдаёт шум. В записи показывали, как после первой эпохи на картинке только мутное пятно, после одиннадцатой — намёк на цифры, после двухсот — узнаваемые символы. Никто не размечал, где какая цифра: дискриминатор сам служит обучающим сигналом.

## 2. Как это обучают

Главный принцип — чередование. «Наш самый главный принцип – это чередовать эти обучения». Сначала шаг дискриминатора: показать ему настоящие картинки с меткой 1 и подделки с меткой 0. Потом шаг генератора: попросить дискриминатор оценить новые подделки, но обновлять веса только генератора.

> «Итак, сначала в генеративно-состязательной сети всегда тренируется дискриминатор.»

Чтобы обновлялась только одна сеть, вторую замораживают через `trainable=False`. «Это означает, что когда мы будем тренировать эту нейронную сеть, дискриминатор тренировать не надо». В Keras после смены `trainable` модель надо перекомпилировать, иначе флаг не подхватится.

Шаг обучения делают вручную, по батчу: `train_on_batch` — «специальная функция, которая позволяет сделать один шаг градиентного спуска». Обычный `fit` здесь неудобен, потому что на каждом шаге меняются и данные, и заморозка.

Детали, которые спрашивают. `tanh` на выходе генератора — потому что данные приведены к диапазону [−1, 1]. `sigmoid` на выходе дискриминатора — потому что это бинарная классификация. `LeakyReLU` вместо ReLU: между двумя плотными слоями нужна нелинейность, «иначе первый слой можно выкидывать». `Dropout(0.3)` не даёт дискриминатору запомнить обучающую выборку.

Метки сглаживают: настоящим ставят 0.9, а не 1.0. «Мы ставим 0.9 для того, чтобы дать возможность потом генератору обучиться еще лучше». Слишком уверенный дискриминатор даёт генератору слабый градиент и обучение останавливается. В записи точная схема меток проговаривается сбивчиво, но принцип один: дискриминатор не должен быть уверен в ответе на 100%.

## 3. Равновесие Нэша

GAN — игра с нулевой суммой: «когда у вас сумма игры нулевая, это означает, что кто-то выигрывает, а кто-то проигрывает». Идеальное состояние — когда дискриминатор не лучше случайного угадывания, а генератор выдаёт правдоподобные объекты. Дальше улучшать стратегию в одиночку невыгодно: это и есть равновесие Нэша.

Практически до него не доходят. Обучение нестабильно: одна сеть может стать слишком сильной, и тогда вторая перестаёт учиться. Отсюда приёмы — сглаживание меток, отдельные оптимизаторы, малый learning rate, периодическая заморозка. И `gc.collect()` в цикле: «мусора производит Python прямо вагонами», а Colab падает по памяти.

</section>

<section class="mission-step" data-step="3" markdown="1">

<span class="mission-label">Шаг 3 · код по строкам · 20 минут</span>

## Код по строкам

Главный код урока — сборка GAN и один шаг обучения. Здесь каждая строка меняет то, какая сеть обновляется, поэтому разбор идёт особенно подробно.

### 3.1. Генератор, дискриминатор, сборка

```python
import numpy as np
from tensorflow.keras import Sequential
from tensorflow.keras.layers import Dense, LeakyReLU, Dropout
from tensorflow.keras.optimizers import Adam

adam = Adam(learning_rate=2e-4, beta_1=0.5)
init = "random_normal"

generator = Sequential([
    Dense(256, input_dim=100, kernel_initializer=init),
    LeakyReLU(0.2),
    Dense(784, activation="tanh"),
])

discriminator = Sequential([
    Dense(1024, input_dim=784),
    LeakyReLU(0.2),
    Dropout(0.3),
    Dense(1, activation="sigmoid"),
])
discriminator.compile(loss="binary_crossentropy", optimizer=adam)

discriminator.trainable = False
gan = Sequential([generator, discriminator])
gan.compile(loss="binary_crossentropy", optimizer=adam)
```

| Строка | Что означает каждый символ | Что будет, если изменить |
|---|---|---|
| `import numpy as np` | `import` подключает модуль; `as np` — псевдоним; нужен для шума и меток | Без импорта — `NameError` на `np.random` |
| `from tensorflow.keras import Sequential` | `Sequential` — конвейер слоёв; модель, где выход одного слоя идёт в следующий | Для GAN с двумя входами понадобился бы `Model`, но здесь вход один — шум |
| `from tensorflow.keras.layers import Dense, LeakyReLU, Dropout` | Три класса через запятую; `Dense` — полносвязный; `LeakyReLU` — активация с малым наклоном для отрицательных; `Dropout` — случайное обнуление | Импортировать `Activation` и вызывать строкой — дольше, но возможно |
| `from tensorflow.keras.optimizers import Adam` | `Adam` — оптимизатор; импорт из отдельного модуля `optimizers` | Импортировать из `layers` — `ImportError` |
| `adam = Adam(learning_rate=2e-4, beta_1=0.5)` | `adam` — объект оптимизатора; `learning_rate=2e-4` — шаг 0.0002; `beta_1=0.5` — сглаживание направления по примерно двум шагам; `beta_2` по умолчанию 0.999 | `learning_rate=0.01` — обучение развалится; `beta_1=0.9` — инерция слишком большая для GAN, генератор будет отставать |
| `init = "random_normal"` | Переменная со строкой: имя инициализатора весов; строка, а не функция, потому что Keras принимает имя | `init = "zeros"` — все нейроны одинаковы, симметрия не ломается |
| `generator = Sequential([` | `generator` — модель; `Sequential` — конвейер; `([` — вызов со списком слоёв | Назвать `generator` и `discriminator` одинаково — вторая модель затрёт первую |
| `Dense(256, input_dim=100, kernel_initializer=init),` | `256` — нейронов в скрытом слое; `input_dim=100` — размер шума на входе; `kernel_initializer` — способ инициализации весов; запятая — разделитель | `input_dim=784` — генератор будет ждать картинку, а не шум; `kernel_initializer` убрать — по умолчанию тоже работает, но хуже |
| `LeakyReLU(0.2),` | Активация: для отрицательных значений пропускает `0.2·x`, а не ноль; `0.2` — коэффициент наклона; не даёт нейронам «умереть» | `ReLU()` — половина нейронов может обнулиться и перестать учиться; `LeakyReLU(1.0)` — обычная линейность, слой бесполезен |
| `Dense(784, activation="tanh"),` | `784` — выход: 28×28 пикселей; `tanh` сжимает в (−1, 1), потому что данные так нормированы | `sigmoid` — диапазон (0, 1), не совпадёт с данными; без активации — значения не ограничены |
| `discriminator = Sequential([` | Вторая модель, свой конвейер; имя важно: к нему обращаются при заморозке | Перепутать порядок слоёв — дискриминатор будет генерировать, а не проверять |
| `Dense(1024, input_dim=784),` | `1024` — нейронов; `input_dim=784` — входная картинка, развёрнутая в вектор; без активации пока | `input_dim=100` — дискриминатор будет ждать шум, а получит картинку |
| `LeakyReLU(0.2),` | Та же нелинейность; без неё два `Dense` схлопнутся в один линейный слой | Убрать — дискриминатор станет линейным классификатором |
| `Dropout(0.3),` | На обучении случайно обнуляет 30% нейронов; мешает запоминать обучающую выборку | `0.9` — слишком много, сигнал пропадёт; на инференсе dropout выключен |
| `Dense(1, activation="sigmoid"),` | Один нейрон: вероятность «настоящее»; `sigmoid` сжимает в (0, 1) | `Dense(2, softmax)` — два класса, но метки тогда нужно менять; `Dense(784)` — бессмыслица |
| `discriminator.compile(loss="binary_crossentropy", optimizer=adam)` | `compile` фиксирует loss и оптимизатор; `binary_crossentropy` — для двух классов; `optimizer=adam` — тот же объект | `mse` — слабые градиенты для вероятностей; без `compile` `train_on_batch` не работает |
| `discriminator.trainable = False` | Атрибут модели: `False` означает «не обновлять веса этой сети при обучении». Это флаг, а не метод; присваивание, не сравнение | `True` — на шаге GAN обновятся обе сети, и дискриминатор будет учиться на своих же фейках |
| `gan = Sequential([generator, discriminator])` | Составная модель: вход — шум, проходит через генератор, выход генератора идёт в дискриминатор; выход — одно число | Собрать `Sequential([discriminator, generator])` — формы не сойдутся: 784 не станет 100 |
| `gan.compile(loss="binary_crossentropy", optimizer=adam)` | Компиляция **после** заморозки: Keras запоминает, какие веса обучаемы; loss считается по выходу дискриминатора | Компилировать до `trainable=False` — флаг не попадёт в граф, и дискриминатор продолжит обновляться |

### 3.2. Один шаг обучения

```python
noise = np.random.normal(0, 1, (batch, 100))
fake = generator.predict(noise, verbose=0)

discriminator.trainable = True
discriminator.compile(loss="binary_crossentropy", optimizer=adam)
d_real = discriminator.train_on_batch(real, np.full((batch, 1), 0.9))
d_fake = discriminator.train_on_batch(fake, np.zeros((batch, 1)))

discriminator.trainable = False
discriminator.compile(loss="binary_crossentropy", optimizer=adam)
g_loss = gan.train_on_batch(noise, np.ones((batch, 1)))
```

| Строка | Что означает каждый символ | Что будет, если изменить |
|---|---|---|
| `noise = np.random.normal(0, 1, (batch, 100))` | `np.random.normal` — нормальное распределение; `0` — среднее; `1` — стандартное отклонение; `(batch, 100)` — форма: batch строк по 100 чисел; результат — матрица шума | `np.random.uniform` — равномерное, тоже работает; `(100, batch)` — перепутаны оси, генератор получит не то |
| `fake = generator.predict(noise, verbose=0)` | `predict` — прямой проход без обучения; `noise` — вход; `verbose=0` — без прогресс-бара; `fake` — матрица `(batch, 784)` | `train_on_batch` вместо `predict` — обновишь генератор там, где не надо; `verbose=1` — засорит лог |
| `discriminator.trainable = True` | Возвращает флаг в `True`, чтобы на этом шаге веса дискриминатора обновлялись | Забыть — дискриминатор не будет учиться, и GAN встанет |
| `discriminator.compile(...)` | Повторная компиляция после смены флага; без неё Keras может сохранить старый граф обучения | Не компилировать — `train_on_batch` выдаст ошибку или проигнорирует флаг |
| `d_real = discriminator.train_on_batch(real, np.full((batch, 1), 0.9))` | `train_on_batch` делает один шаг по батчу и возвращает loss; `real` — настоящие картинки `(batch, 784)`; `np.full((batch, 1), 0.9)` — матрица из 0.9, сглаженная метка «настоящее»; `1` — один выходной нейрон | `np.ones` — метка 1.0, дискриминатор станет слишком уверенным; `(batch,)` вместо `(batch, 1)` — форма метки не совпадёт с выходом |
| `d_fake = discriminator.train_on_batch(fake, np.zeros((batch, 1)))` | Второй шаг на подделках; `np.zeros` — метка 0 «фейк»; `fake` — результат генератора | Перепутать метки — дискриминатор научится считать фейк настоящим |
| `discriminator.trainable = False` | Заморозка перед шагом генератора: веса дискриминатора не обновляются | Оставить `True` — на шаге `gan` обновятся обе сети, и генератор будет соревноваться с движущейся целью |
| `discriminator.compile(...)` | Снова компиляция, чтобы заморозка попала в граф | Пропустить — флаг может не примениться |
| `g_loss = gan.train_on_batch(noise, np.ones((batch, 1)))` | `gan` — составная модель; вход — шум; цель — единицы: генератор хочет, чтобы дискриминатор назвал фейк настоящим; обновляются только веса генератора; возвращается loss | `np.zeros` — генератор будет учиться делать то, что дискриминатор считает фейком; обучать `discriminator` напрямую — обновишь не ту сеть |

<div class="callout callout--rule" markdown="1">
**Правило ответа.** На любой строке GAN сначала скажи, **чья** это сеть и **какие веса** обновляются. Потом назови смысл метки: 1 — «хочу, чтобы приняли за настоящее», 0 — «это подделка». Половина ошибок на экзамене — именно в этом.
</div>

</section>

<section class="mission-step" data-step="4" markdown="1">

<span class="mission-label">Шаг 4 · символы и аргументы · 15 минут</span>

## Символы и аргументы

### 4.1. Символы Python в этом коде

| Символ | Значение | Пример | Ошибка, если перепутать |
|---|---|---|---|
| `=` | присваивание или именованный аргумент | `generator = Sequential(...)` | `==` — сравнение, модель не создастся |
| `==` | сравнение | `if trainable == False` | `=` внутри `if` — `SyntaxError` |
| `:` | начало блока | `def train_step():` | забыть `:` — `SyntaxError` |
| `,` | разделитель | `Adam(learning_rate=2e-4, beta_1=0.5)` | пропуск меняет число аргументов |
| `.` | доступ к атрибуту | `discriminator.trainable` | пробел вместо точки — два имени |
| `()` | вызов или кортеж | `Dense(256)` / `(batch, 100)` | без `()` слой не создастся |
| `[]` | список моделей или слоёв | `Sequential([generator, discriminator])` | передать модели без списка — `TypeError` |
| `_` | часть имени | `d_real`, `g_loss` | считать `_` спецсимволом — нет |
| `#` | комментарий | `# шаг генератора` | код после `#` не выполнится |
| `"` / `'` | строка | `"random_normal"`, `"tanh"` | без кавычек — `NameError` |
| `2e-4` | научная запись | `learning_rate=2e-4` | `2e4` — это 20 000 |
| `(batch, 1)` | форма метки | `np.zeros((batch, 1))` | `(batch,)` — форма не совпадёт с выходом |
| `[:, ...]` | все строки | `proba[:, 0]` | `[]` — синтаксическая ошибка |

### 4.2. Имена и аргументы

| Токен | Что это | Что означает | Что будет, если |
|---|---|---|---|
| `Sequential` | конвейер | слои или модели подряд | для ветвления нужен `Model` |
| `Dense(256)` | полносвязный | 256 нейронов | 0 — пустой слой |
| `input_dim=100` | размер входа | длина вектора шума | 784 — генератор ждёт картинку |
| `input_dim=784` | вход дискриминатора | развёрнутая картинка | 100 — ждёт шум |
| `kernel_initializer` | инициализация весов | `"random_normal"` | `"zeros"` — симметрия не ломается |
| `LeakyReLU(0.2)` | активация | наклон 0.2 для отрицательных | `ReLU` — мёртвые нейроны |
| `Dropout(0.3)` | регуляризация | обнуляет 30% | 0.9 — сигнал пропадает |
| `tanh` | выход в (−1, 1) | под данные GAN | `sigmoid` — (0, 1), несовместимо |
| `sigmoid` | выход в (0, 1) | вероятность «настоящее» | `softmax` — нужны две метки |
| `Adam` | оптимизатор | адаптивный шаг | `SGD` — нужен свой lr |
| `learning_rate=2e-4` | шаг | 0.0002 | 0.01 — расходится |
| `beta_1=0.5` | инерция | усреднение направления | 0.9 — слишком инертно |
| `compile` | правила | loss и optimizer | без него `train_on_batch` не работает |
| `trainable=False` | заморозка | веса не обновляются | `True` — учатся обе сети |
| `train_on_batch` | один шаг | по одному батчу | `fit` — неудобно при смене флагов |
| `np.full((b, 1), 0.9)` | сглаженная метка | 0.9 вместо 1.0 | `np.ones` — слишком уверенно |
| `np.zeros((b, 1))` | метка фейка | 0 | перепутать с 1 — дискриминатор учится наоборот |
| `np.ones((b, 1))` | цель генератора | «прими за настоящее» | `np.zeros` — генератор учится обманывать наоборот |
| `predict` | прямой проход | без обновления весов | `train_on_batch` — обновишь генератор |
| `gc.collect()` | сборка мусора | освобождает память | без неё Colab падает |

<div class="callout callout--warn" markdown="1">
**Частая ловушка.** Спросят: «Зачем `discriminator.compile` вызывается дважды за шаг?» Ответ: после каждого изменения `trainable` нужно перекомпилировать модель, чтобы Keras пересобрал список обучаемых весов. Без повторной компиляции флаг может не подхватиться, и на шаге генератора обновятся обе сети.
</div>

</section>

<section class="mission-step" data-step="5" markdown="1">

<span class="mission-label">Шаг 5 · объясни код · 8 карточек</span>

## Проверь модель

<div class="drill" data-kind="explain" data-seconds="720" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · объясни за 90 секунд · 8 карточек</span>
<button class="drill__start" type="button">Старт</button>
<span class="drill__timer">12:00</span>
</div>

**1. TF-IDF.** Что делает код и почему `fit` только на train?

```python
vec = TfidfVectorizer(max_features=5000)
X_train = vec.fit_transform(train_texts)
X_test = vec.transform(test_texts)
```

<details class="drill__answer"><summary>Разбор</summary><p>Строит словарь и IDF по train, затем применяет те же веса к test. <code>fit</code> на test — утечка: словарь и частоты подсмотрят в тест. <code>max_features</code> оставляет 5000 самых частых слов, остальные отбрасываются.</p><p><strong>Символы:</strong> <code>vec</code> — объект; первая точка — доступ к <code>fit_transform</code>; скобки — вызов; <code>X_train</code> — матрица документ × слово; <code>transform</code> без <code>fit</code> использует уже выученный словарь.</p></details>

**2. Word2Vec.** Назови каждый параметр и что будет при `min_count=10`.

```python
model = Word2Vec(sentences, vector_size=300, window=5,
                 min_count=10, sg=1, workers=8)
model.wv.most_similar("whale", topn=5)
```

<details class="drill__answer"><summary>Разбор</summary><p>300 — длина вектора, 5 — окно контекста, 10 — порог частоты, <code>sg=1</code> — SkipGram. Слова с частотой меньше 10 в словарь не попадут, <code>most_similar</code> для них бросит <code>KeyError</code>, а векторы станут грубее, но быстрее.</p><p><strong>Символы:</strong> <code>model.wv</code> — две точки: модель → хранилище векторов; <code>["whale"]</code> — доступ по ключу; <code>topn=5</code> — именованный аргумент; <code>workers=8</code> — восемь потоков.</p></details>

**3. CNN.** Какие формы после каждого слоя?

```python
Conv2D(16, 3, padding="same", input_shape=(28, 28, 1))
MaxPooling2D(2)
Conv2D(32, 3, padding="same")
MaxPooling2D(2)
Flatten()
Dense(10, activation="softmax")
```

<details class="drill__answer"><summary>Разбор</summary><p>28×28×16 → 14×14×16 → 14×14×32 → 7×7×32 → 1568 → 10. <code>same</code> держит размер, пул делит на два, <code>Flatten</code> умножает 7·7·32.</p><p><strong>Символы:</strong> <code>(28, 28, 1)</code> — кортеж высота × ширина × канал; <code>3</code> — ядро; <code>"same"</code> — строка-режим; <code>Dense(10)</code> — десять выходов.</p></details>

**4. U-Net.** Почему здесь `Concatenate`, а не `Add`, и какие размеры?

```python
u = Conv2DTranspose(32, 3, strides=2, padding="same")(p2)  # 16→32
c = Concatenate()([u, d2])
```

<details class="drill__answer"><summary>Разбор</summary><p><code>u</code> — 32×32×32, <code>d2</code> — 32×32×32, вместе 32×32×64. <code>Concatenate</code> сохраняет и признаки декодера, и детали энкодера; <code>Add</code> смешал бы их и потребовал одинакового числа каналов.</p><p><strong>Символы:</strong> <code>Conv2DTranspose(...)</code> — конструктор, вторые <code>(p2)</code> — вызов; <code>Concatenate()</code> — слой, <code>([u, d2])</code> — вызов на списке; <code>strides=2</code> — удвоение.</p></details>

**5. char-CNN.** Почему на выходе 18 и откуда 620?

```python
Embedding(92, 3, input_length=33)
Conv1D(20, 3, activation="relu")
Flatten()
Dense(18, activation="softmax")
```

<details class="drill__answer"><summary>Разбор</summary><p>18 — число тегов CoNLL, 92 — словарь символов. Свёртка по длине 33 с ядром 3 даёт 31 позицию по 20 каналов: 620. Softmax нормирует 18 чисел, решение — <code>argmax</code>.</p><p><strong>Символы:</strong> <code>92</code> — <code>input_dim</code>; <code>3</code> — <code>output_dim</code>, длина вектора; <code>input_length=33</code> — длина последовательности; <code>Dense(18)</code> — классы.</p></details>

**6. Веса классов.** Какой класс получит больший вес?

```python
w = 1.0 / np.maximum(counts, 1e-4)
w = w / w.min()
class_weight = {i: float(x) for i, x in enumerate(w)}
```

<details class="drill__answer"><summary>Разбор</summary><p>Самый редкий класс: вес обратен частоте. <code>eps=1e-4</code> ограничивает максимум, иначе класс с нулём примеров получил бы бесконечный вес. Нормировка на минимум не меняет соотношений.</p><p><strong>Символы:</strong> <code>1.0</code> — float, чтобы деление было вещественным; <code>np.maximum</code> — поэлементный максимум; <code>w.min()</code> — минимум массива; <code>{i: float(x)}</code> — словарь класс → вес.</p></details>

**7. Автоэнкодер.** Что вернёт `encoder` и зачем горлышко?

```python
inp = Input((784,))
z = Dense(32, activation="relu")(inp)
out = Dense(784, activation="sigmoid")(z)
ae = Model(inp, out); encoder = Model(inp, z)
```

<details class="drill__answer"><summary>Разбор</summary><p>Вектор из 32 чисел — сжатое представление входа. Горлышко заставляет сеть отбросить несущественное; без него она выучит тождество. Выход — реконструкция 784 пикселя в [0, 1].</p><p><strong>Символы:</strong> <code>(784,)</code> — кортеж из одного числа; <code>Dense(...)(inp)</code> — слой, вызванный на тензоре; <code>Model(inp, out)</code> — граф от входа к выходу; <code>Model(inp, z)</code> — только энкодер.</p></details>

**8. GAN.** Что обучается в `gan.train_on_batch`, а что нет?

```python
discriminator.trainable = False
gan = Sequential([generator, discriminator])
gan.compile(loss="binary_crossentropy", optimizer=adam)
gan.train_on_batch(noise, np.ones((batch, 1)))
```

<details class="drill__answer"><summary>Разбор</summary><p>Только генератор. Дискриминатор заморожен и служит функцией потерь: его веса не меняются. Метка 1 говорит, что генератор хочет, чтобы фейк был признан настоящим. Компиляция после смены <code>trainable</code> обязательна.</p><p><strong>Символы:</strong> <code>trainable = False</code> — присваивание флага; <code>Sequential([generator, discriminator])</code> — список из двух моделей; <code>np.ones((batch, 1))</code> — матрица единиц формы batch × 1.</p></details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · найди и почини · 6 карточек</span>

## Найди и почини

<div class="drill drill--bug" data-kind="bug" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · найди ошибку · 6 карточек</span>
<button class="drill__start" type="button">Показать разборы</button>
</div>

**1. TF-IDF.** Почему веса «наоборот»?

```python
df = (tf > 0).sum(axis=0)
idf = df / N
X = tf * idf
```

<details class="drill__answer"><summary>Разбор</summary><p><code>df / N</code> даёт большой вес частым словам. Нужно <code>np.log(N / np.maximum(df, 1))</code>; тогда слово, встречающееся везде, получает 0.</p><p><strong>Символы:</strong> <code>(tf > 0)</code> — булева матрица; <code>axis=0</code> — сумма по документам; <code>df / N</code> — доля, а не обратная частота; <code>*</code> — поэлементное умножение.</p></details>

**2. Word2Vec.** Почему падает `most_similar`?

```python
text = open("book.txt").read()
model = Word2Vec(text, vector_size=100, min_count=3)
model.wv.most_similar("whale")
```

<details class="drill__answer"><summary>Разбор</summary><p>В модель отдана строка, а не список предложений: gensim итерирует её по символам и учит эмбеддинги букв. Нужно <code>[text.split()]</code> или список строк-предложений.</p><p><strong>Символы:</strong> <code>open(...).read()</code> — цепочка вызовов; <code>min_count=3</code> — порог; <code>model.wv</code> — хранилище; <code>most_similar("whale")</code> — запрос по ключу.</p></details>

**3. CNN.** Почему `Negative dimension size`?

```python
Conv2D(16, 3, activation="relu", input_shape=(28, 28, 1))
Conv2D(16, 3, strides=2, padding="same", activation="relu")
Conv2D(32, 3, activation="relu")
Conv2D(32, 3, strides=2, padding="same", activation="relu")
Conv2D(32, 3, activation="relu")
Conv2D(32, 3, strides=2, padding="same", activation="relu")
Conv2D(32, 3, activation="relu")
```

<details class="drill__answer"><summary>Разбор</summary><p>28→26→13→11→6→4→2, и последняя свёртка 3×3 применяется к карте 2×2: ядро больше входа. Нужно <code>padding="same"</code> у последнего слоя, ядро 1×1 или убрать слой. Проверяй <code>n ≥ k</code> перед каждой valid-свёрткой.</p><p><strong>Символы:</strong> <code>3</code> — ядро; <code>strides=2</code> — шаг; <code>"same"</code> — рамка; <code>input_shape=(28, 28, 1)</code> — форма без батча.</p></details>

**4. U-Net.** Почему не соединяется skip?

```python
u = Conv2DTranspose(32, 3, strides=2, padding="same")(p2)  # 32×32
c = Concatenate()([u, d1])                                  # d1 — 64×64
```

<details class="drill__answer"><summary>Разбор</summary><p>Пространственные размеры разные: 32×32 против 64×64. Нужен skip того же уровня — <code>d2</code>, а не <code>d1</code>.</p><p><strong>Символы:</strong> <code>Conv2DTranspose(...)(p2)</code> — конструктор и вызов; <code>Concatenate()([u, d1])</code> — слой и список; <code>strides=2</code> — удвоение 16 → 32.</p></details>

**5. Веса классов.** Что не так с формулой?

```python
weights = counts / counts.sum()
class_weight = {i: float(w) for i, w in enumerate(weights)}
```

<details class="drill__answer"><summary>Разбор</summary><p>Частый класс получает больший вес, редкий — меньший: дисбаланс усиливается. Нужно <code>1.0 / np.maximum(counts, 1e-4)</code>.</p><p><strong>Символы:</strong> <code>counts.sum()</code> — общее число объектов; <code>/</code> — поэлементное деление; <code>{i: float(w)}</code> — словарь; <code>enumerate</code> — пары номер → вес.</p></details>

**6. GAN.** Почему обучение расходится?

```python
discriminator.trainable = True
gan = Sequential([generator, discriminator])
gan.compile(loss="binary_crossentropy", optimizer=adam)
gan.train_on_batch(noise, np.ones((batch, 1)))
```

<details class="drill__answer"><summary>Разбор</summary><p>Дискриминатор не заморожен: на шаге генератора обновляются обе сети, и дискриминатор учится на тех же фейках, которые генератор пытается улучшить. Перед сборкой <code>gan</code> нужно <code>discriminator.trainable = False</code> и перекомпиляция.</p><p><strong>Символы:</strong> <code>trainable = True</code> — обе сети обучаемы; <code>Sequential([...])</code> — список моделей; <code>np.ones((batch, 1))</code> — цель «настоящее».</p></details>
</div>

**Что будет, если:**

- поменять метки местами — генератор будет учиться делать «фейк», а дискриминатор — считать настоящие картинки подделками;
- убрать `Dropout` — дискриминатор быстрее запомнит обучающую выборку, генератор получит слабый сигнал;
- поставить `learning_rate=0.01` — шаги слишком большие, loss начнёт скакать;
- не вызывать `gc.collect()` — память Colab заполнится за десятки эпох;
- обучать только генератор — дискриминатор перестанет различать, и градиент станет бессмысленным.

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · напиши и ответь · 60 минут</span>

## Напиши с нуля и ответь Берганту

<div class="drill drill--write" data-kind="write" data-seconds="3600" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · напиши с нуля · 4 задачи</span>
<button class="drill__start" type="button">Старт</button>
<span class="drill__timer">60:00</span>
</div>

<div class="drill__task" markdown="1">
**1. TF-IDF (15 минут).** Функция `tfidf(corpus)` → `(vocab, X)`, TF — счётчик, IDF — `log(N/df)`, плюс `top_words(row, k)`. Проверка: слово, встречающееся во всех документах, весит 0.

**2. CNN (15 минут).** Модель для MNIST: два блока `Conv2D(…, 3, same)` + `MaxPooling2D(2)`, затем `Flatten`, `Dropout(0.3)`, `Dense(10, softmax)`. После второго пула — 7×7×C. Посчитай параметры.

**3. POS-пайплайн (15 минут).** `build_model(92, 33, 18)` и `predict_tags(words, ...)`: слово → коды символов → дополнение до 33 → `argmax` → `id2label`. Проверь на слове длиннее 33 символов.

**4. Мини-GAN (15 минут).** Генератор 100 → 256 → 784 `tanh`, дискриминатор 784 → 1024 → 1 `sigmoid`, заморозка и один шаг каждого. Проверка: после шага дискриминатора его веса изменились, после шага GAN — нет.
</div>

<details class="drill__answer">
<summary>Эталоны и чек-лист</summary>
<pre><code># 1
def tfidf(corpus):
    toks = [c.lower().split() for c in corpus]
    vocab = sorted({w for d in toks for w in d})
    idx = {w: i for i, w in enumerate(vocab)}
    tf = np.zeros((len(corpus), len(vocab)))
    for i, d in enumerate(toks):
        for w in d:
            tf[i, idx[w]] += 1
    df = (tf &gt; 0).sum(axis=0)
    return vocab, tf * np.log(len(corpus) / np.maximum(df, 1))

# 2
model = Sequential([
    Conv2D(16, 3, padding="same", activation="relu", input_shape=(28, 28, 1)),
    MaxPooling2D(2),
    Conv2D(32, 3, padding="same", activation="relu"),
    MaxPooling2D(2),
    Flatten(), Dropout(0.3), Dense(10, activation="softmax"),
])

# 3
def predict_tags(words, model, char2id, id2label, max_len=33):
    X = np.zeros((len(words), max_len), dtype="int32")
    for i, w in enumerate(words):
        ids = [char2id.get(ch, 0) for ch in w.lower()][:max_len]
        X[i, :len(ids)] = ids
    return [(w, id2label[int(k)]) for w, k in zip(words, model.predict(X).argmax(1))]

# 4
discriminator.trainable = False
gan = Sequential([generator, discriminator])
gan.compile(loss="binary_crossentropy", optimizer=adam)

noise = np.random.normal(0, 1, (batch, 100))
fake = generator.predict(noise, verbose=0)

discriminator.trainable = True
discriminator.compile(loss="binary_crossentropy", optimizer=adam)
discriminator.train_on_batch(real, np.full((batch, 1), 0.9))
discriminator.train_on_batch(fake, np.zeros((batch, 1)))

discriminator.trainable = False
discriminator.compile(loss="binary_crossentropy", optimizer=adam)
gan.train_on_batch(noise, np.ones((batch, 1)))
</code></pre>
<p>Чек-лист: в TF-IDF <code>log(N/df)</code> и защита от нуля; в CNN размеры сходятся и пул стоит после свёртки; в пайплайне слово обрезается до 33; в GAN дискриминатор заморожен до компиляции <code>gan</code>, а метки генератора — единицы. На экзамене сначала назови вход и выход каждой функции, потом пиши.</p>
</details>
</div>

### 7.1. Вопросы, которые он задаст

**1. Почему в GAN сначала обучают дискриминатор?**
Генератору нужен сигнал, который показывает, чем фейк отличается от настоящего. Если сначала обновить генератор, дискриминатор ещё не умеет различать, и градиент будет случайным. Сначала дискриминатор учится на реальных и поддельных объектах, потом генератор пытается его обмануть.

**2. Что означает `discriminator.trainable = False` и почему после этого нужен `compile`?**
Это флаг модели: `False` запрещает обновлять веса дискриминатора. Keras строит список обучаемых переменных при компиляции, поэтому после смены флага модель надо скомпилировать заново. Без этого старый граф может продолжить обновлять обе сети.

**3. Чем `gan.train_on_batch` отличается от `discriminator.train_on_batch`?**
`gan` — составная модель: вход — шум, выход — вердикт дискриминатора. Её шаг обновляет только генератор, потому что дискриминатор заморожен. `discriminator.train_on_batch` обновляет дискриминатор на конкретном батче реальных или фейковых картинок. Это два разных шага чередования.

**4. Почему на выходе генератора `tanh`, а не `sigmoid`?**
Данные MNIST приведены к диапазону [−1, 1], и `tanh` даёт ровно этот диапазон. `sigmoid` сжимает в (0, 1), и генератор не сможет выдать отрицательные значения, которые ожидает дискриминатор. Согласованность диапазона входа и выхода — обязательное условие.

**5. Почему на выходе дискриминатора один нейрон с `sigmoid`?**
Это бинарная классификация: «настоящее» или «подделка». Один нейрон с сигмоидой даёт вероятность класса 1, а loss — `binary_crossentropy`. Два нейрона с softmax тоже возможны, но тогда метки нужно делать one-hot, а это лишняя работа.

**6. Зачем `LeakyReLU`, а не обычная `ReLU`?**
`ReLU` обнуляет все отрицательные значения, и нейроны могут «умереть»: градиент через них не течёт. `LeakyReLU(0.2)` оставляет малый наклон для отрицательных, поэтому градиент сохраняется. В GAN это особенно важно: генератору нужен сигнал даже там, где дискриминатор уверен.

**7. Что делает `Dropout(0.3)` в дискриминаторе?**
На каждом шаге случайно обнуляет 30% нейронов, и дискриминатор не может запомнить конкретные обучающие примеры. Это замедляет его и не даёт ему стать слишком сильным раньше генератора. На инференсе dropout выключен, и используется вся сеть.

**8. Зачем сглаживать метки до 0.9?**
Если дискриминатор уверен на 1.0, градиент для генератора становится слабым: ошибка уже почти нулевая. Метка 0.9 оставляет запас, и генератор продолжает получать сигнал. Это приём label smoothing, а не математическая необходимость.

**9. Что такое равновесие Нэша в контексте GAN?**
Состояние, когда ни одна сеть не может улучшить свою стратегию в одиночку: дискриминатор не лучше случайного угадывания, генератор выдаёт правдоподобные объекты. Дальше обучение не улучшает ни одну сторону. На практике до него не доходят из-за нестабильности.

**10. Чем GAN отличается от автоэнкодера?**
Автоэнкодер восстанавливает вход и не умеет генерировать новое: его латентное пространство не обязано быть полным. GAN учится превращать шум в объекты и использует состязание двух сетей. Общее — идея скрытого пространства, разное — цель и функция потерь.

**11. Что будет, если убрать заморозку дискриминатора?**
На шаге `gan` обновятся обе сети. Дискриминатор будет учиться на фейках, которые генератор в этот же момент пытается улучшить, — цель начнёт двигаться. Обучение может разойтись: одна сеть усиливается, вторая теряет сигнал.

**12. Почему `train_on_batch`, а не `fit`?**
`fit` проходит эпохами и сам управляет батчами, а в GAN на каждом шаге нужно менять `trainable` и подавать разные данные разным сетям. `train_on_batch` делает ровно один шаг по одному батчу и возвращает loss, поэтому цикл обучения пишется вручную.

<div class="check-list" markdown="1">
- GAN — две сети с противоположными целями, а не одна сеть с двумя выходами.
- Порядок шага: сначала дискриминатор, потом генератор; вторую сеть замораживают.
- `trainable=False` — флаг, после смены нужна повторная компиляция.
- `tanh` у генератора под данные [−1, 1], `sigmoid` у дискриминатора под бинарный ответ.
- Метки: 0.9 для настоящих, 0 для фейков, 1 для цели генератора.
- Сглаживание меток 0.9 и `Dropout` стабилизируют обучение.
- Экзамен проверяет не определения, а умение прочитать код, найти одну ошибку и написать вариант.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, почему в GAN сначала обучают дискриминатор и что сломается при обратном порядке.
2. **Баг:** убери `discriminator.trainable = False` и покажи по истории лоссов, что обучение расходится.
3. **С нуля:** собери GAN на MNIST, обучи 50 эпох, сохрани картинки после 1, 10 и 50 эпох. Затем пройди практикум ещё раз без подсказок — это и есть репетиция экзамена.
</div>

</section>

<div class="mission-controls">
  <button type="button" class="mission-btn mission-btn--ghost" data-prev>Назад</button>
  <span class="mission-spacer"></span>
  <button type="button" class="mission-btn mission-btn--primary" data-next>Дальше</button>
</div>

<p class="mission-hint" data-hint>Сначала попытка. Потом проверка.</p>

<div class="mission-done" data-complete hidden>
  <strong>Тема собрана</strong>
  <p>Вернись через 1–3–7 дней и объясни тему без подсказок.</p>
</div>

</div>
