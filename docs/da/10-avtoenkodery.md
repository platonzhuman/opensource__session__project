---
title: Автоэнкодеры
description: Архиватор из двух нейросетей, бутылочное горлышко, functional API и свёрточный автоэнкодер для картинок.
tags:
  - da
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="da-10" data-subtopic="da-10" data-title="Автоэнкодеры" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="da" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">Анализ данных · Автоэнкодеры · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Автоэнкодер — это архиватор, который сам придумывает формат сжатия. На экзамене он всплывает в двух видах: объяснить, почему посередине два нейрона и почему на выходе линейная активация, и найти поломку в сборке через functional API. Третий уровень — собрать энкодер с декодером и вытащить из него двумерные эмбеддинги.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — сборка `Model(inp, out)` и `fit(X, X)`: что на входе, что на выходе, зачем bottleneck.
- «Где ошибка?» — сигмоида на выходе регрессии, `fit(X, y)` вместо `fit(X, X)`, забытый `Flatten`/`Reshape`.
- «Напиши» — автоэнкодер с горлышком на 2, вытащить энкодер и построить scatter эмбеддингов.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Автоэнкодеры





## 1. Зачем вообще сжимать

В реальной задаче редко просят «сожми данные». Обычно просят решить конкретную задачу, а для неё нужны признаки.

> «Вам необходимо решить вполне конкретную задачу, а для этого надо извлечь наиболее оптимальные признаки».

Автоэнкодер интересен тем, что делает это без разметки.

> «для него не требуется никакой начальной разметки».

Идея — из архиваторов. 7-zip берёт сто килобайт, отдаёт десять, потом разжимает обратно. У архиватора две функции: сжатие `f` и распаковка `f⁻¹`. Автоэнкодер заменяет обе нейросетями и требует только одного: чтобы после распаковки получилось то же, что было.

> «нам не важно, какие функции f и f без единицы… нам самое главное, чтобы… получился тот же самый x».

Отсюда и странность обучения: целевая переменная — сам вход.

> «Почему мы X, X передаем?… нам по самим данным должна предсказывать их же сами».

## 2. Бутылочное горлышко

Если бы сеть была одинаковой ширины везде, она выучила бы тождественное отображение и никакого сжатия не случилось. Поэтому посередине ставят узкое место.

> «автоэнкодер собирается очень легко, для этого вам надо просто собрать нейронную сеть, в которой посередине будет так называемый бутылочное горлышко. Это означает, что там будет очень мало нейрона посередине. А сверху и снизу их будет много».

> «Сама особенность автоэнкодера состоит в том, что промежуточная размерность маленькая».

Схема с занятия: вход 64 → 30 → 8 → **2** → 8 → 32 → 64. Два нейрона в центре — не случайность: их можно нарисовать на плоскости и посмотреть, как данные легли.

> «мы хотим отображать это все на двумерной плоскости. Итого, вот у нас эти два волшебных измерения».

Ключевое следствие: сеть не может запомнить вход дословно — у неё физически нет для этого места. Значит, она вынуждена выучить структуру: какие пиксели ходят вместе, что отличает одну цифру от другой.

<div class="callout callout--rule" markdown="1">
**Правило экзамена.** Видишь автоэнкодер — найди узкое место. Если его нет (все слои одной ширины), это не автоэнкодер, а дорогая identity-функция.
</div>

## 3. Functional API: три шага

Sequential здесь не хватает: нужно достать промежуточный слой как отдельную модель. Поэтому — functional API.

> «чтобы собрать автоэнкодер, вам надо владеть функшалопи».

> «Functionality, ребята, это способ TensorFlow запомнить вообще все вычисления, которые вы делаете в Python. Она возьмет и все вычисления, которые вы здесь напишите, она превратит в одну большую модель».

Порядок ровно три шага:

1. `inp = Input(shape=(64,))` — объявить вход.
2. `z = Dense(2)(...)` — прогнать тензоры через слои.
3. `Model(inp, out)` — сказать, что вход и выход теперь одна модель.

```python
from tensorflow.keras import Input, Model
from tensorflow.keras.layers import Dense

inp = Input(shape=(64,), name="input")
x = Dense(30, activation="relu")(inp)
x = Dense(8, activation="relu")(x)
z = Dense(2, activation="tanh", name="embedding")(x)

y = Dense(8, activation="relu")(z)
y = Dense(32, activation="relu")(y)
out = Dense(64, activation="linear")(y)

autoencoder = Model(inp, out)
encoder = Model(inp, z)
```

Два важных места. Первое — `tanh` в горлышке: значения ограничены `[-1, 1]`, поэтому эмбеддинги не разлетаются. Второе — `linear` на выходе.

> «поскольку мы пытаемся предсказывать какие-то числовые значения, на выходе у нас лучше всего ставить линейную функцию активации».

> «задача регрессии, ребята, по большей части, почти в 99% случаев вам надо писать на нейронную функцию. Здоровее будет».

По смыслу — линейную: ASR потерял слово, но речь именно о выходной активации.



## 4. Обучение и что смотреть

Компиляция — `adam` и `mse`, обучение — `fit(X, X, validation_split=0.2)`. Лосс здесь одновременно и метрика качества, что редкость: обычно метрика и функция потерь — разные вещи.

> «Здесь лоссы одновременно являются метрикой качества. 18 это плохо, это не обучили еще… 13, наверное, терпимо».

Ориентир простой: лосс должен упасть на порядок и перестать падать. Если он застрял на 18 — модель не выучила даже среднее; если train падает, а val растёт — переобучение, и виноваты лишние параметры.

> «Проблема в том, что у нас всего 1700 изображений и 5000 параметров. То есть это многовато».

Второе, что смотрят, — восстановленные картинки. Если все выходы одинаковые, сеть схлопнулась в константу.

> «У тебя все одинаково. И у Никитосика все одинаково. А у тебя нормально, кстати».

И третье — эмбеддинги. Прогоняем `X` через `encoder` и рисуем scatter, раскрашивая по истинным меткам (они для обучения не нужны, но для проверки — да).

> «Пропускаем теперь наши точки X просто через энходинг… мы одновременно натренировали не только эту модель, а остальные две модели тоже».

> «похожие изображения, ребята, обладают одинаковыми векторными представлениями».

> «95% случаев должны быть правильные, а 5% обязательно неправильные. Это нормально, иначе работать не будет».

Последняя фраза — про то, что идеально разделимых эмбеддингов не бывает: сеть жала в два измерения, часть информации потеряна по построению.



## 5. Свёрточный автоэнкодер

Для картинок плотный слой — расточительство: он не знает, что соседние пиксели связаны. Свёрточный энкодер сжимает изображение пространственно.

> «изображение 8 на 8 на 1 изображение 4 на 4 на 16. Потом из изображения 4 на 4 на 16 делаете изображение 2 на 2 на 32. Потом 2 на 2 на 32 делаете 1 на 1 на 64… Потом этот вектор распрямляете и засылаете на плотный слой на выходе 2».

Свёртка со stride 2 уменьшает размерность вдвое — это обучаемая пирамида прореживания. Наивный вариант — просто выбросить каждый второй пиксель.

> «самый простой способ, ребята, и самый неправильный, это проредить это изображение… Оно получится очень фрагментированным и совершенно диким».

Правильно — сначала сгладить гауссовым ядром, потом проредить. В декодере зеркально: вставить нули между пикселями и сгладить. `Conv2DTranspose` делает то же самое, но ядро учится.

```python
inp = Input(shape=(8, 8, 1))
x = Conv2D(16, 2, strides=2, padding="same", activation="relu")(inp)
x = Conv2D(32, 2, strides=2, padding="same", activation="relu")(x)
x = Conv2D(64, 2, strides=2, padding="same", activation="relu")(x)
x = Flatten()(x)
z = Dense(2, activation="tanh")(x)

y = Dense(1 * 1 * 64, activation="relu")(z)
y = Reshape((1, 1, 64))(y)
y = Conv2DTranspose(32, 2, strides=2, padding="same", activation="relu")(y)
y = Conv2DTranspose(16, 2, strides=2, padding="same", activation="relu")(y)
out = Conv2DTranspose(1, 2, strides=2, padding="same", activation="sigmoid")(y)
```

Здесь сигмоида уместна: картинки 8×8 приведены к `[0, 1]`. И `Reshape` в декодере обязателен — без него `Dense` выдаст вектор, а `Conv2DTranspose` ждёт четыре измерения.

> «в декодере вы ставите решить в конце, чтобы у вас было изображение».

</section>

<section class="mission-step" data-step="3" markdown="1">

<span class="mission-label">Шаг 3 · объясни код · 90 секунд</span>

## Проверь модель

<div class="drill" data-kind="explain" data-seconds="90" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · объясни за 90 секунд</span>
<button class="drill__start" type="button">Старт</button>
<span class="drill__timer">01:30</span>
</div>

```python
inp = Input(shape=(64,))
x = Dense(30, activation="relu")(inp)
z = Dense(2, activation="tanh", name="embedding")(x)

y = Dense(8, activation="relu")(z)
out = Dense(64, activation="linear")(y)

autoencoder = Model(inp, out)
encoder = Model(inp, z)
autoencoder.compile(optimizer="adam", loss="mse")
autoencoder.fit(X, X, epochs=50, validation_split=0.2)
```

<div class="drill__qs" markdown="1">
1. Что подаётся на вход и что ожидается на выходе?
2. Зачем две модели — `autoencoder` и `encoder`?
3. Что будет, если убрать `tanh` и оставить `linear` в горлышке?
4. Почему `loss="mse"`, а не `accuracy`?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Вход — вектор из 64 чисел, выход — он же; сеть учится восстанавливать вход. <code>autoencoder</code> нужен для обучения, <code>encoder</code> — чтобы получать двумерные эмбеддинги, не прогоняя декодер. Без <code>tanh</code> эмбеддинги могут уйти в большой разброс, кластеры на scatter поплывут, но обучаться модель будет. <code>mse</code> — потому что это регрессия на пиксели, а не классификация.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="4" markdown="1">

<span class="mission-label">Шаг 4 · найди и почини · 5 минут</span>

## Посчитай и почини

<div class="drill drill--bug" data-kind="bug" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · найди ошибку</span>
<button class="drill__start" type="button">Показать разбор</button>
</div>

```python
X = (X - X.mean()) / X.std()   # значения от -2 до 2

inp = Input(shape=(64,))
z = Dense(2, activation="tanh")(Dense(30, activation="relu")(inp))
out = Dense(64, activation="sigmoid")(Dense(32, activation="relu")(z))

autoencoder = Model(inp, out)
autoencoder.compile(optimizer="adam", loss="mse")
history = autoencoder.fit(X, X, epochs=50, validation_split=0.2)
```

<div class="drill__qs" markdown="1">
Модель обучается, лосс падает, но останавливается на уровне, который не нравится преподавателю. Одна ошибка — найди её и скажи, что увидишь на восстановленных картинках.
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Последний слой: <code>activation="sigmoid"</code>. Вход стандартизован, то есть содержит отрицательные значения, а сигмоида выдаёт только <code>(0, 1)</code>. Сеть физически не может восстановить отрицательные пиксели, поэтому лосс упирается в пол и картинки выглядят «выцветшими». Нужно <code>Dense(64, activation="linear")</code> — на выходе регрессии всегда линейная активация. Сигмоида уместна, только если входы заранее сжаты в <code>[0, 1]</code>.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="5" markdown="1">

<span class="mission-label">Шаг 5 · напиши с нуля · 15 минут</span>

## Перенеси в свой разбор

<div class="drill drill--write" data-kind="write" data-seconds="900" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · напиши с нуля · 15 минут</span>
<button class="drill__start" type="button">Старт</button>
<span class="drill__timer">15:00</span>
</div>

<div class="drill__task" markdown="1">
Собери свёрточный автоэнкодер для картинок `8×8×1` с горлышком на **3** числа (не 2 — чтобы нельзя было скопировать эталон). Верни две модели: `autoencoder` и `encoder`. Обучи на `X` размера `(n, 8, 8, 1)` с `mse` и `EarlyStopping`.

Проверки:

- `autoencoder.predict(X[:5]).shape == (5, 8, 8, 1)`;
- `encoder.predict(X[:5]).shape == (5, 3)`;
- `autoencoder.count_params()` меньше 5000;
- лосс на val упал минимум в два раза от стартового.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>inp = Input(shape=(8, 8, 1))
x = Conv2D(16, 2, strides=2, padding="same", activation="relu")(inp)
x = Conv2D(32, 2, strides=2, padding="same", activation="relu")(x)
x = Flatten()(x)
z = Dense(3, activation="tanh", name="embedding")(x)

y = Dense(2 * 2 * 32, activation="relu")(z)
y = Reshape((2, 2, 32))(y)
y = Conv2DTranspose(16, 2, strides=2, padding="same", activation="relu")(y)
out = Conv2DTranspose(1, 2, strides=2, padding="same", activation="sigmoid")(y)

autoencoder = Model(inp, out)
encoder = Model(inp, z)
autoencoder.compile(optimizer="adam", loss="mse")
autoencoder.fit(X, X, epochs=100, validation_split=0.2,
                callbacks=[EarlyStopping(monitor="val_loss", patience=5,
                                         restore_best_weights=True)])
</code></pre>
<p>Чек-лист: размерности степеней двойки сходятся; <code>Reshape</code> перед транспонированной свёрткой; горлышко ровно 3; выход совпадает по форме со входом; энкодер — отдельная модель на том же входе; сигмоида допустима только потому, что данные в <code>[0, 1]</code>.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="da-10-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- Автоэнкодер учится на `X → X`, разметка не нужна.
- Смысл — в узком горлышке: без него сеть выучит тождество.
- Выход регрессии — `linear`; сигмоида только для данных в `[0, 1]`.
- Functional API: `Input` → слои → `Model(inp, out)`; энкодер — отдельная `Model(inp, z)`.
- Свёрточный энкодер = обучаемая пирамида: сглаживание + прореживание, обратно — `Conv2DTranspose` + `Reshape`.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, зачем горлышко на 2 нейрона и что произойдёт с лоссом, если его расширить до 64.
2. **Баг:** найди ошибку в декодере, где после `Dense` забыли `Reshape` перед `Conv2DTranspose`.
3. **С нуля:** собери автоэнкодер для датасета лиц (40 человек), вытащи эмбеддинги, построй scatter и напиши, какие классы слиплись.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="da-10-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
