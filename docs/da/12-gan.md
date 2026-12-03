---
title: GAN
description: Две сети играют друг против друга, зачем замораживают дискриминатор, почему идеал — ошибка 50% и где ловить равновесие Нэша.
tags:
  - da
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="da-12" data-subtopic="da-12" data-title="GAN" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="da" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">Анализ данных · GAN · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
GAN — тема, где две сети учатся друг против друга: генератору показывают только шум, а качество определяет вторая сеть, которая сама ошибается. На экзамене спрашивают цикл обучения: кто на этом шаге обновляется, чьи веса стоят в `gradient`, почему метка для фейка — единица. И отдельно — где остановиться: у этой игры нет минимума лосса, есть равновесие.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — два `GradientTape`, два оптимизатора: какой шаг чей и что означает `zip(grads, variables)`.
- «Где ошибка?» — дискриминатор не заморожен при обучении генератора, метки перепутаны, обучение идёт вечно.
- «Напиши» — мини-GAN на двумерных точках или на картинках 8×8 с чек-листом качества.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

## 1. Игра, а не регрессия

У нас две сети с противоположными целями.

- **Генератор** `G(z)` получает шум и выдаёт объект: картинку, точку, что угодно.
- **Дискриминатор** `D(x)` получает объект и говорит, настоящий он или поддельный.

Генератор хочет, чтобы `D` ошибался. Дискриминатор хочет ошибаться как можно меньше. Обучение — цикл, в котором по очереди улучшают то одного, то другого.

<div class="callout callout--warn" markdown="1">
**Пометка об источнике.** В записях по анализу данных разобрана только остановка GAN и равновесие Нэша; сам цикл обучения собирался на курсе по ИИ. Код ниже — канонический, в стиле преподавателя (Keras, `GradientTape`), а не дословно из этой пары.
</div>

```python
import tensorflow as tf
from tensorflow.keras import layers

def make_generator(latent=16):
    return tf.keras.Sequential([
        layers.Input(shape=(latent,)),
        layers.Dense(64, activation="relu"),
        layers.Dense(8 * 8, activation="sigmoid"),
        layers.Reshape((8, 8, 1)),
    ])

def make_discriminator():
    return tf.keras.Sequential([
        layers.Input(shape=(8, 8, 1)),
        layers.Flatten(),
        layers.Dense(64, activation="relu"),
        layers.Dense(1),
    ])
```

Обрати внимание на выход дискриминатора: одно число без активации. Это логит, а не вероятность — сигмоиду добавляет функция потерь. Выход генератора — `sigmoid`, потому что картинки 8×8 приведены к отрезку от нуля до единицы.

## 2. Заморозка: главная ошибка новичка

Обе сети обучаются по очереди, и на каждом шаге обновляется только одна. Если обновлять обе сразу, дискриминатор просто выучит «это всё фейк» и генератор никогда не получит градиент.

Ключ — второй аргумент `gradient`: он говорит, **по каким переменным** считать производную. Переменные, которых там нет, не обновятся, даже если участвовали в вычислении.

## 3. Два шага, две метки

```python
cross_entropy = tf.keras.losses.BinaryCrossentropy(from_logits=True)

def train_step(real_images, batch_size, latent_dim):
    noise = tf.random.normal((batch_size, latent_dim))

    with tf.GradientTape() as d_tape:
        fake_images = generator(noise, training=True)
        real_logits = discriminator(real_images, training=True)
        fake_logits = discriminator(fake_images, training=True)
        d_loss = (cross_entropy(tf.ones_like(real_logits), real_logits)
                  + cross_entropy(tf.zeros_like(fake_logits), fake_logits))

    d_grads = d_tape.gradient(d_loss, discriminator.trainable_variables)
    d_optimizer.apply_gradients(zip(d_grads, discriminator.trainable_variables))

    noise = tf.random.normal((batch_size, latent_dim))
    with tf.GradientTape() as g_tape:
        fake_images = generator(noise, training=True)
        fake_logits = discriminator(fake_images, training=True)
        g_loss = cross_entropy(tf.ones_like(fake_logits), fake_logits)

    g_grads = g_tape.gradient(g_loss, generator.trainable_variables)
    g_optimizer.apply_gradients(zip(g_grads, generator.trainable_variables))
```

Разбор по смыслу: на шаге дискриминатора настоящие получают метку 1, поддельные — 0; на шаге генератора поддельные получают метку 1, потому что он хочет обмануть. Градиент генератора считается по `generator.trainable_variables`, поэтому веса дискриминатора на этом шаге не меняются, хотя он и участвует в вычислении.

## 4. Почему нет «просто минимума»

Обычная сеть минимизирует лосс. Здесь лосс генератора и лосс дискриминатора тянут в разные стороны: улучшение одного ухудшает другого. Поэтому кривые не сходятся вниз, а колеблются.

> «Если вы начнете достаточно долго обучать и считать ошибки, вы увидите, что ошибки будут вести себя вот таким образом. Они будут вот так вот осциллировать».

Особенно наглядно, когда генератор стал слишком хорош:

> «Если у нас замечательно натренирован генератор, то у нас ошибка растет. Потому что у нас дискриминатор постоянно ошибается».

Это не баг и не переобучение. Это признак того, что игра ушла в интересную область.

## 5. Равновесие Нэша: 50 на 50

Идеальная точка — когда дискриминатор не может отличить настоящее от поддельного лучше подбрасывания монеты.

> «эта точка очень хитрая. Она означает, что и генератор ошибается в половине случаев, и дискриминатор ошибается в половине случаев».

> «половину настоящих изображений называет фейками, а половину фейковых изображений он называет настоящими. То есть он перестает чувствовать разницу».

> «Самое высшее качество у вас будет, да, действительно, 50%».

Формально это равновесие Нэша: ни одной стороне невыгодно менять стратегию в одиночку.

> «вопрос состоит в том, как же остановиться в этой точке. То есть вот эти точки как раз и есть равновесие Nesh».

> «вне зависимости от того, какое изображение получит на вход дискриминатор, он всегда будет делать один и тот же процент ошибок».

Практический вывод: accuracy дискриминатора — не метрика качества генератора. 100 процентов значит, что генератор плох; 50 значит, что сети сравнялись. Смотреть надо на картинки и на разнообразие выборки.

## 6. WGAN и как это делают сейчас

У обычного GAN проблема не только в остановке: лосс ничего не говорит о качестве, а градиенты часто пропадают.

> «в последнее время используется Вассерштайнка».

> «На этом курсе я про него рассказывать не буду, потому что на TensorFlow вы закликаетесь писать код. Значит, он сделается хорошо на Torch и плохо делается на TensorFlow».

Идея WGAN: дискриминатор перестаёт быть классификатором и становится критиком, который выдаёт число «насколько это похоже на настоящее». Вместо сигмоиды и кросс-энтропии — ограничение на норму градиента. Лосс тогда коррелирует с качеством, и обучение становится устойчивее. На экзамене достаточно сказать, чем WGAN отличается от обычного GAN и почему на этом курсе его не требуют.

Остановка на практике — три сигнала:

1. **Кривые лоссов** осциллируют вокруг стабильного уровня, а не уезжают в ноль у одной из сторон.
2. **Accuracy дискриминатора** держится около 0.5–0.7. Ушла к 1.0 — генератор отстал; упала к 0.0 — дискриминатор сломался.
3. **Выборка** разнообразна: генератор не выдаёт один и тот же объект на разные `z`. Это называется mode collapse, и по лоссам его не видно.

> «Самое оптимальное, как ни странно, это останавливаться вот здесь».

«Здесь» — точка, где обе ошибки ещё не разъехались, а картинки уже похожи на данные. Практически: сохранять чекпойнты каждые N шагов и выбирать глазами, а не по последней эпохе.

</section>

<section class="mission-step" data-step="3" markdown="1">

<span class="mission-label">Шаг 3 · код по строкам · 15 минут</span>

## Код по строкам

Две сети и один шаг обучения. На каждый фрагмент — форма, операция, следствие. Строки импорта разобраны один раз, в 3.1.

### 3.1. Две сети

```python
def make_generator(latent=16):
    return tf.keras.Sequential([
        layers.Input(shape=(latent,)),
        layers.Dense(64, activation="relu"),
        layers.Dense(8 * 8, activation="sigmoid"),
        layers.Reshape((8, 8, 1)),
    ])
```

| Строка | Что означает каждый символ | Что будет, если изменить |
|---|---|---|
| `def make_generator(latent=16):` | `def` — объявление функции; `latent=16` — параметр со значением по умолчанию; `:` открывает тело | Убрать `=16` — при вызове без аргумента будет `TypeError` |
| `return tf.keras.Sequential([...])` | `return` — вернуть объект; `tf.keras` — путь через точку; `[...]` — список слоёв; `()` — конструктор | Вернуть список слоёв без `Sequential` — у объекта не будет `fit` и `predict` |
| `layers.Input(shape=(latent,)),` | Первый слой описывает форму входа: вектор из `latent` чисел; запятая в конце — разделитель элементов списка | `shape=(latent)` — число вместо кортежа, Keras предупредит или упадёт |
| `layers.Dense(64, activation="relu"),` | `64` — нейронов; `activation="relu"` — строкой имя функции | Без активации слои схлопнутся в одно линейное преобразование |
| `layers.Dense(8 * 8, activation="sigmoid"),` | `8 * 8` — 64 выхода, по числу пикселей; `sigmoid` — значения в отрезке от нуля до единицы | `8, 8` вместо `8 * 8` — два аргумента, второй станет `activation`, будет ошибка |
| `layers.Reshape((8, 8, 1)),` | `(8, 8, 1)` — целевая форма: высота, ширина, каналы; двойные скобки, потому что аргумент — кортеж | `Reshape(8, 8, 1)` — три позиционных аргумента, `TypeError` |
| `])` | `]` закрывает список слоёв, `)` закрывает `Sequential`; порядок закрытия обратен порядку открытия | Перепутать порядок — `SyntaxError` |

Дискриминатор устроен зеркально:

```python
def make_discriminator():
    return tf.keras.Sequential([
        layers.Input(shape=(8, 8, 1)),
        layers.Flatten(),
        layers.Dense(64, activation="relu"),
        layers.Dense(1),
    ])
```

| Строка | Что означает каждый символ | Что будет, если изменить |
|---|---|---|
| `def make_discriminator():` | Пустые скобки: у функции нет параметров, всё задано внутри | Добавить параметр без значения по умолчанию — вызов `make_discriminator()` сломается |
| `layers.Input(shape=(8, 8, 1)),` | Форма картинки: высота 8, ширина 8, один канал | `(64,)` — вектор вместо картинки, `Flatten` станет бесполезен |
| `layers.Flatten(),` | Разворачивает `(8, 8, 1)` в вектор из 64 чисел | Убрать — `Dense` получит четырёхмерный тензор и упадёт |
| `layers.Dense(64, activation="relu"),` | Скрытый слой на 64 нейрона с нелинейностью | `Dense(64)` без активации — два линейных слоя схлопнутся в один |
| `layers.Dense(1),` | Один выход, по умолчанию `activation="linear"` — логит | `Dense(1, activation="sigmoid")` — вероятность, и `from_logits=True` применит сигмоиду второй раз |

Активации на выходе нет намеренно: её добавит `BinaryCrossentropy(from_logits=True)`.

### 3.2. Шаг обучения

```python
d_optimizer = tf.keras.optimizers.Adam(1e-4)
g_optimizer = tf.keras.optimizers.Adam(1e-4)
cross_entropy = tf.keras.losses.BinaryCrossentropy(from_logits=True)

def train_step(real_images, batch_size, latent_dim):
    noise = tf.random.normal((batch_size, latent_dim))

    with tf.GradientTape() as d_tape:
        fake_images = generator(noise, training=True)
        real_logits = discriminator(real_images, training=True)
        fake_logits = discriminator(fake_images, training=True)
        d_loss = (cross_entropy(tf.ones_like(real_logits), real_logits)
                  + cross_entropy(tf.zeros_like(fake_logits), fake_logits))

    d_grads = d_tape.gradient(d_loss, discriminator.trainable_variables)
    d_optimizer.apply_gradients(zip(d_grads, discriminator.trainable_variables))

    noise = tf.random.normal((batch_size, latent_dim))
    with tf.GradientTape() as g_tape:
        fake_images = generator(noise, training=True)
        fake_logits = discriminator(fake_images, training=True)
        g_loss = cross_entropy(tf.ones_like(fake_logits), fake_logits)

    g_grads = g_tape.gradient(g_loss, generator.trainable_variables)
    g_optimizer.apply_gradients(zip(g_grads, generator.trainable_variables))
```

| Строка | Что означает каждый символ | Что будет, если изменить |
|---|---|---|
| `d_optimizer = tf.keras.optimizers.Adam(1e-4)` | Отдельный оптимизатор для дискриминатора; `1e-4` — шаг в экспоненциальной записи | Один общий оптимизатор на две сети — обновления перепутаются |
| `cross_entropy = tf.keras.losses.BinaryCrossentropy(from_logits=True)` | Объект функции потерь; `from_logits=True` — «на входе логиты, сигмоиду применю сам» | `from_logits=False` — лосс применит сигмоиду второй раз, градиенты испортятся |
| `def train_step(real_images, batch_size, latent_dim):` | Три параметра: пачка настоящих картинок, размер пачки, размерность шума | Передать `batch_size` как `real_images.shape[0]` — то же самое, но лишняя связь |
| `noise = tf.random.normal((batch_size, latent_dim))` | `random.normal` — гауссов шум; кортеж задаёт форму матрицы | `(latent_dim, batch_size)` — форма перевёрнута, генератор получит не то |
| `with tf.GradientTape() as d_tape:` | `with` — контекстный менеджер; `as d_tape` — имя ленты; `:` открывает блок, тело — с отступом | Убрать `with` — лента не запишет операции, `gradient` вернёт `None` |
| `fake_images = generator(noise, training=True)` | Вызов модели как функции; `training=True` — режим обучения для dropout и batch-norm | `training=False` — поведение слоёв будет как на инференсе, градиенты другие |
| `real_logits = discriminator(real_images, training=True)` | Логиты для настоящих; имя `logits` напоминает, что сигмоиды ещё нет | Назвать `probs` и потом подать в sigmoid — двойная сигмоида |
| `d_loss = (cross_entropy(...) + cross_entropy(...))` | Круглые скобки группируют сумму двух лоссов; перенос строки внутри скобок разрешён | Убрать внешние скобки — перенос строки оборвёт выражение |
| `tf.ones_like(real_logits)` | Массив единиц той же формы, что логиты: «всё настоящее» | `tf.ones(1)` — одна метка на пачку, broadcasting сделает не то |
| `tf.zeros_like(fake_logits)` | Массив нулей: «всё поддельное» | Перепутать с `ones_like` — дискриминатор будет считать фейк настоящим |
| `d_tape.gradient(d_loss, discriminator.trainable_variables)` | Производная `d_loss` по **списку** переменных дискриминатора; возвращает список градиентов | Взять `generator.trainable_variables` — обновишь генератор по чужой цели |
| `d_optimizer.apply_gradients(zip(d_grads, ...))` | `zip` склеивает градиент с его переменной в пары; оптимизатор применяет | Передать только `d_grads` — `TypeError`: нужны пары |
| `noise = tf.random.normal(...)` (второй раз) | Новая порция шума для шага генератора; старый `noise` уже не годится | Переиспользовать тот же шум — генератор будет учиться на одной и той же выборке |
| `with tf.GradientTape() as g_tape:` | Вторая, независимая лента: своя цель, свои переменные | Писать оба лосса в одну ленту — `gradient` вернёт не то |
| `g_loss = cross_entropy(tf.ones_like(fake_logits), fake_logits)` | Метка «настоящее» для подделки: генератор хочет обмануть | `zeros_like` — генератор будет учиться делать явный фейк |
| `g_tape.gradient(g_loss, generator.trainable_variables)` | Производная только по весам генератора, дискриминатор заморожен неявно | Взять переменные дискриминатора — начнёшь учить судью ошибаться |

Второй блок повторяет первый с двумя отличиями: новая порция шума и `g_loss` по метке «настоящее». Обрати внимание, что `apply_gradients` вызывается **сразу после** `gradient`, а не в конце функции: если дождаться конца, лента будет уже не та.

<div class="callout callout--rule" markdown="1">
**Правило ответа.** Про `g_tape.gradient(g_loss, generator.trainable_variables)` говори так: «считаем производную только по весам генератора; дискриминатор участвует в прямом проходе, но его веса в списке нет, поэтому не обновятся».
</div>

</section>

<section class="mission-step" data-step="4" markdown="1">

<span class="mission-label">Шаг 4 · символы и аргументы · 12 минут</span>

## Символы и аргументы

### 4.1. Символы Python в этом коде

| Символ | Значение | Пример | Ошибка, если перепутать |
|---|---|---|---|
| `=` | присваивание и именованный аргумент | `latent=16`, `d_grads = ...` | `==` — сравнение, переменная не создастся |
| `:` | открывает блок | `def train_step(...):`, `with ...:` | без `:` — `SyntaxError` |
| отступ | тело блока | четыре пробела под `with` | смешать табы и пробелы — `TabError` |
| `,` | разделитель | `Dense(64, activation="relu")` | пропуск — аргументы склеятся |
| `.` | атрибут или метод | `tf.keras.losses` | `tf keras` — синтаксическая ошибка |
| `()` | вызов | `generator(noise, training=True)` | модель без вызова не выполнит прямой проход |
| `[]` | список слоёв | `Sequential([...])` | передать слои по одному — `TypeError` |
| `_` | часть имени | `fake_logits`, `d_tape` | ждать смысла от `_` — нет |
| `#` | комментарий | `# шаг дискриминатора` | код после `#` не выполнится |
| `"` / `'` | строка | `activation="relu"` | `activation=relu` — `NameError` |
| `8 * 8` | арифметика в аргументе | `Dense(8 * 8, ...)` | `8, 8` — два аргумента вместо одного числа |

### 4.2. Аргументы и токены API

| Токен | Что это | Что означает | Что будет, если |
|---|---|---|---|
| `tf.keras.Sequential` | модель-конвейер | слои идут друг за другом | промежуточный выход не достать — нужен functional API |
| `layers.Input` | описание входа | форма одного объекта без батча | `(8, 8)` вместо `(8, 8, 1)` — канал потерян |
| `layers.Dense` | полносвязный слой | нейроны, активация | без активации — линейное сжатие |
| `layers.Reshape` | смена формы | `(8, 8, 1)` для картинки | без него свёрточные слои не примут вектор |
| `layers.Flatten` | выпрямление | картинка в вектор | без него `Dense` упадёт на четырёх измерениях |
| `latent` | размерность шума | сколько чисел на входе генератора | `1` — слишком мало, `512` — медленно |
| `from_logits=True` | режим лосса | сигмоида внутри лосса, на выходе логиты | `False` при логитах — двойная сигмоида |
| `BinaryCrossentropy` | бинарная кросс-энтропия | лосс для «настоящее или фейк» | `mse` — слабые градиенты для классификации |
| `tf.random.normal` | гауссов шум | среднее 0, СКО 1, заданная форма | `random.uniform` — тоже работает, но канон гауссов |
| `GradientTape` | запись операций | лента для автоматического дифференцирования | вне `with` лента пуста, `gradient` даёт `None` |
| `.gradient(target, sources)` | производная | по каким переменным считать | указать чужие переменные — обновишь не ту сеть |
| `apply_gradients` | шаг оптимизатора | принимает пары «градиент, переменная» | один список — `TypeError` |
| `zip` | склейка | пары из двух списков одинаковой длины | списки разной длины — пары обрежутся молча |
| `trainable_variables` | список весов | все обучаемые переменные модели | `variables` — вместе с необучаемыми, оптимизатор запутается |
| `training=True` | режим | включает dropout и обновление batch-norm | `False` — поведение как на инференсе |
| `tf.ones_like` | метки | единицы нужной формы | `tf.ones` без формы — не тот размер |
| `tf.zeros_like` | метки | нули нужной формы | перепутать с единицами — метки наоборот |
| `discriminator.trainable` | флаг | можно ли обучать веса | `True` перед `compile` — заморозка не сработает |
| `compile` | настройка | лосс и оптимизатор для `train_on_batch` | менять `trainable` после `compile` — флаг не подхватится |
| `train_on_batch` | один шаг | один батч, один апдейт | вызывать в цикле без перемешивания — порядок влияет |

<div class="callout callout--warn" markdown="1">
**Частая ловушка на экзамене.** Спросят: «Почему на шаге дискриминатора градиент не течёт в генератор, хотя `generator(noise)` внутри ленты?» Ответ: течёт, но мы его не применяем — в `gradient` перечислены только переменные дискриминатора. Генератор получит свой градиент на следующем шаге, со своей лентой.
</div>

</section>

<section class="mission-step" data-step="5" markdown="1">

<span class="mission-label">Шаг 5 · объясни код · 90 секунд</span>

## Проверь модель

<div class="drill" data-kind="explain" data-seconds="90" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · объясни за 90 секунд</span>
<button class="drill__start" type="button">Старт</button>
<span class="drill__timer">01:30</span>
</div>

```python
with tf.GradientTape() as g_tape:
    fake = generator(noise, training=True)
    logits = discriminator(fake, training=True)
    g_loss = cross_entropy(tf.ones_like(logits), logits)

g_grads = g_tape.gradient(g_loss, generator.trainable_variables)
g_optimizer.apply_gradients(zip(g_grads, generator.trainable_variables))
```

<div class="drill__qs" markdown="1">
1. Почему метка для фейка — единица?
2. Чьи веса обновляет `apply_gradients`?
3. Что будет, если попросить градиент по `discriminator.trainable_variables`?
4. Зачем `training=True` в вызове дискриминатора?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Генератор хочет, чтобы дискриминатор считал подделку настоящей, поэтому целевая метка — 1. Обновляются только веса генератора: они перечислены вторым аргументом <code>gradient</code> и в <code>zip</code>. Если взять градиент по весам дискриминатора, мы начнём учить его ошибаться — игра развалится. <code>training=True</code> включает режим обучения: dropout и batch-norm ведут себя так, как при тренировке, а не при инференсе.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · найди и почини · 5 минут</span>

## Найди и почини

<div class="drill drill--bug" data-kind="bug" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · найди ошибку</span>
<button class="drill__start" type="button">Показать разбор</button>
</div>

```python
discriminator.trainable = True
combined = Model(g_input, discriminator(generator(g_input)))
combined.compile(loss="binary_crossentropy", optimizer=opt)

for step in range(5000):
    combined.train_on_batch(noise, np.ones((batch, 1)))
```

<div class="drill__qs" markdown="1">
Генератор обучается, лосс падает, но выборки получаются одинаковые и невзрачные. Одна ошибка — найди её и назови строку, которую надо поменять.
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p><code>discriminator.trainable = True</code>. В комбинированной модели обучаются <strong>все</strong> веса, поэтому на каждом шаге дискриминатор тоже учится — причём учится говорить «настоящее» на любой вход, ведь целевая метка везде 1. Генератор получает градиент от подкупленного судьи и вырождается в одну и ту же картинку. Правильно: перед сборкой <code>combined</code> поставить <code>discriminator.trainable = False</code>, а перед отдельным шагом обучения дискриминатора вернуть <code>True</code>. Важно: флаг надо ставить <em>до</em> <code>compile</code>, иначе он не подхватится.</p>
</details>
</div>

**Что будет, если:**

1. Поставить `trainable=False` после `compile` — флаг не попадёт в граф, дискриминатор продолжит обучаться вместе с генератором.
2. Оставить `trainable=True`, но подавать метки `zeros` — генератор будет учиться выдавать то, что дискриминатор считает фейком, то есть шум.
3. Убрать отдельный шаг дискриминатора — судья перестанет различать, генератор будет улучшаться против случайного сигнала.
4. Обучать 5000 шагов без сохранения чекпойнтов — к концу выборка выродится, а лучший шаг окажется в середине.

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · напиши и ответь · 20 минут</span>

## Напиши с нуля и ответь Берганту

<div class="drill drill--write" data-kind="write" data-seconds="900" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · напиши с нуля · 15 минут</span>
<button class="drill__start" type="button">Старт</button>
<span class="drill__timer">15:00</span>
</div>

<div class="drill__task" markdown="1">
Напиши мини-GAN для двумерных точек: данные — смесь трёх гауссиан с центрами `(-3, 0)`, `(3, 0)`, `(0, 3)` и `sigma=0.4`.

Требования:

- генератор: `z` размерности 8, затем 32, затем 2;
- дискриминатор: 2, затем 32, затем 1, без активации на выходе;
- цикл: один шаг дискриминатора, один шаг генератора;
- каждые 500 шагов сохраняй scatter настоящих и сгенерированных точек.

Проверки: после 3000 шагов сгенерированные точки покрывают **все три** облака, а не одно; accuracy дискриминатора не равна 1.0; лоссы осциллируют, а не уходят в ноль.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>cross_entropy = tf.keras.losses.BinaryCrossentropy(from_logits=True)

def train_step(real, batch=128):
    noise = tf.random.normal((batch, 8))
    with tf.GradientTape() as d_tape:
        fake = G(noise, training=True)
        real_logits = D(real, training=True)
        fake_logits = D(fake, training=True)
        d_loss = (cross_entropy(tf.ones_like(real_logits), real_logits)
                  + cross_entropy(tf.zeros_like(fake_logits), fake_logits))
    d_grads = d_tape.gradient(d_loss, D.trainable_variables)
    d_opt.apply_gradients(zip(d_grads, D.trainable_variables))

    noise = tf.random.normal((batch, 8))
    with tf.GradientTape() as g_tape:
        fake = G(noise, training=True)
        logits = D(fake, training=True)
        g_loss = cross_entropy(tf.ones_like(logits), logits)
    g_grads = g_tape.gradient(g_loss, G.trainable_variables)
    g_opt.apply_gradients(zip(g_grads, G.trainable_variables))
    return d_loss, g_loss
</code></pre>
<p>Чек-лист: логиты без сигмоиды, <code>from_logits=True</code>; на шаге генератора обновляется только генератор; метки не перепутаны (реальные — 1, фейки — 0, генератор целится в 1); выборка покрывает три моды; сохранены чекпойнты, а не только последняя эпоха.</p>
</details>
</div>

### 7.1. Вопросы, которые он задаст

**1. Кто такие генератор и дискриминатор?**
Генератор `G(z)` получает вектор шума и выдаёт объект той же природы, что данные. Дискриминатор `D(x)` получает объект и выдаёт оценку «настоящее или поддельное». Цели противоположны: генератор хочет обмануть, дискриминатор — не обмануться.

**2. Почему на шаге генератора метка — единица?**
Потому что цель генератора — чтобы дискриминатор назвал подделку настоящей. Мы подаём фейк, а в качестве правильного ответа ставим 1; градиент толкает веса так, чтобы логит рос. Метка здесь не «правда о данных», а «чего мы хотим».

**3. Почему на выходе дискриминатора нет сигмоиды?**
Потому что `BinaryCrossentropy(from_logits=True)` применяет её внутри и считает лосс устойчивее: не нужно считать `log` от очень маленькой вероятности. Если поставить сигмоиду в модель, получится двойное сжатие и слабые градиенты.

**4. Что делает `tf.GradientTape()`?**
Записывает все операции над тензорами внутри блока `with`. Потом `.gradient(target, sources)` проходит запись назад и возвращает производные цели по указанным переменным. Без ленты автоматическое дифференцирование не сработает.

**5. Почему две ленты, а не одна?**
Потому что два разных лосса и два разных набора переменных. Первая лента считает `d_loss` по весам дискриминатора, вторая — `g_loss` по весам генератора. Одна лента на оба шага запутала бы, какие операции к какой цели относятся.

**6. Как работает заморозка в Keras-варианте?**
`discriminator.trainable = False` до `compile` комбинированной модели: тогда в её граф попадут только веса генератора. Перед отдельным обучением дискриминатора флаг возвращают в `True`. Ставить флаг после `compile` бесполезно — граф уже собран.

**7. Почему лоссы GAN осциллируют?**
Потому что это не минимизация одной функции, а игра: улучшение генератора ухудшает дискриминатор и наоборот. Кривые ходят вокруг уровня, а не сходятся вниз. Ровные нисходящие кривые здесь означали бы, что одна сторона перестала учиться.

**8. Что такое равновесие Нэша в этой задаче?**
Состояние, в котором ни генератору, ни дискриминатору невыгодно менять стратегию в одиночку. Дискриминатор ошибается в половине случаев и не может улучшиться, потому что распределения совпали. Формально это точка, где `D(x) = 0.5` для любого `x`.

**9. Почему accuracy дискриминатора 100 процентов — плохая новость?**
Это значит, что генератор не обманывает вообще: подделки отличимы тривиально. Хорошая новость — 50 процентов, когда судья перестал чувствовать разницу. Поэтому accuracy `D` нельзя использовать как метрику качества `G`.

**10. Что такое mode collapse и как его заметить?**
Генератор выдаёт один и тот же объект на разные `z` — коллапс в одну моду. По лоссам это не видно, потому что лосс может быть прекрасным. Замечают по выборке: разные шумы дают одинаковые картинки.

**11. Чем WGAN отличается от обычного GAN?**
Дискриминатор заменяется критиком, который выдаёт не вероятность, а число «насколько похоже на настоящее», и ограничивается норма градиента. Лосс начинает коррелировать с качеством, обучение устойчивее. На курсе его не требуют: на TensorFlow писать его неудобно.

**12. Как понять, что пора останавливать обучение?**
Смотреть на три сигнала: лоссы осциллируют вокруг стабильного уровня, accuracy дискриминатора держится около 0.5–0.7, выборка разнообразна и похожа на данные. Останавливаться в точке, где обе ошибки ещё не разъехались, а картинки уже осмысленны.

<div class="check-list" markdown="1">
- Генератор учится на метке «настоящее», дискриминатор — различать настоящие и фейковые.
- На каждом шаге обновляется одна сеть; второй аргумент `gradient` задаёт, чьи веса меняются.
- Логит на выходе `D`, `from_logits=True` в лоссе; сигмоиду второй раз не ставим.
- Лоссы GAN осциллируют — это норма, а не сходимость.
- Идеал — ошибка 50/50, равновесие Нэша; accuracy 100 процентов означает плохой генератор.
- WGAN меняет дискриминатор на критика; на курсе не требуется, но надо знать зачем.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, почему accuracy дискриминатора 100 процентов — плохая новость, а 50 — хорошая; назови каждый символ в `zip(d_grads, discriminator.trainable_variables)`.
2. **Баг:** найди ошибку в коде, где `discriminator.trainable = True` осталось перед `combined.compile`.
3. **С нуля:** собери мини-GAN на двумерных данных, сделай сетку scatter по эпохам и определи шаг, на котором выборка перестала меняться.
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
