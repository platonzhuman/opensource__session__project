---
title: GAN
description: Как две сети играют друг против друга, зачем замораживают дискриминатор, почему идеал — ошибка 50% и где ловить равновесие Нэша.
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
GAN — тема, где две сети учатся друг против друга: генератору показывают только шум, а качество определяет вторая сеть, которая сама ошибается. На экзамене спрашивают цикл обучения: кто на этом шаге обновляется, кто заморожен и почему. И отдельно — где остановиться: у этой игры нет минимума лосса, есть равновесие.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — два `GradientTape`, два оптимизатора: какой шаг чей.
- «Где ошибка?» — дискриминатор не заморожен при обучении генератора, метки перепутаны, обучение идёт вечно.
- «Напиши» — мини-GAN на двумерных точках или на картинках 8×8 с чек-листом качества.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# GAN





## 1. Игра, а не регрессия

У нас две сети с противоположными целями.

- **Генератор** `G(z)` получает шум и выдаёт объект: картинку, точку, что угодно.
- **Дискриминатор** `D(x)` получает объект и говорит, настоящий он или поддельный.

Генератор хочет, чтобы `D` ошибался. Дискриминатор хочет ошибаться как можно меньше. Обучение — это цикл, в котором по очереди улучшают то одного, то другого.

<div class="callout callout--warn" markdown="1">
**Пометка об источнике.** В записях по анализу данных разобрана только остановка GAN и равновесие Нэша; сам цикл обучения собирался на курсе по ИИ. Код ниже — канонический, в стиле преподавателя (Keras, `GradientTape`), а не дословно из этой пары.
</div>

```python
import tensorflow as tf
from tensorflow.keras import layers, Model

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

Обрати внимание на выход дискриминатора: одно число без активации. Это логит, а не вероятность — сигмоиду добавляет функция потерь. Выход генератора — `sigmoid`, потому что картинки 8×8 приведены к `[0, 1]`.

## 2. Заморозка: главная ошибка новичка

Обе сети обучаются по очереди, и на каждом шаге обновляется только одна. Если обновлять обе сразу, дискриминатор просто выучит «это всё фейк» и генератор никогда не получит градиент.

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

Ключевые места: генератор учится на метке «настоящее» — он хочет обмануть; `g_tape.gradient` берётся только по `generator.trainable_variables`, поэтому веса дискриминатора на этом шаге не меняются, хотя он и участвует в вычислении.



## 3. Почему нет «просто минимума»

Обычная сеть минимизирует лосс. Здесь лосс генератора и лосс дискриминатора тянут в разные стороны: улучшение одного ухудшает другого. Поэтому кривые не сходятся вниз, а колеблются.

> «Если вы начнете достаточно долго обучать и считать ошибки, вы увидите, что ошибки будут вести себя вот таким образом. Они будут вот так вот осциллировать».

Особенно наглядно, когда генератор стал слишком хорош:

> «Если у нас замечательно натренирован генератор, то у нас ошибка растет. Потому что у нас дискриминатор постоянно ошибается».

Это не баг и не переобучение. Это признак того, что игра ушла в интересную область.

## 4. Равновесие Нэша: 50 на 50

Идеальная точка — когда дискриминатор не может отличить настоящее от поддельного лучше подбрасывания монеты.

> «эта точка очень хитрая. Она означает, что и генератор ошибается в половине случаев, и дискриминатор ошибается в половине случаев».

> «половину настоящих изображений называет фейками, а половину фейковых изображений он называет настоящими. То есть он перестает чувствовать разницу».

> «Самое высшее качество у вас будет, да, действительно, 50%».

Формально это равновесие Нэша: ни одной стороне невыгодно менять стратегию в одиночку.

> «вопрос состоит в том, как же остановиться в этой точке. То есть вот эти точки как раз и есть равновесие Nesh».

> «вне зависимости от того, какое изображение получит на вход дискриминатор, он всегда будет делать один и тот же процент ошибок».

Практический вывод: accuracy дискриминатора — не метрика качества генератора. 100% accuracy значит, что генератор плох; 50% значит, что сети сравнялись. Смотреть надо на картинки и на разнообразие выборки.



## 5. WGAN и как это делают сейчас

У обычного GAN проблема не только в остановке: лосс ничего не говорит о качестве, а градиенты часто пропадают. Поэтому в ходу Wasserstein GAN.

> «в последнее время используется Вассерштайнка».

> «На этом курсе я про него рассказывать не буду, потому что на TensorFlow вы закликаетесь писать код. Значит, он сделается хорошо на Torch и плохо делается на TensorFlow».

Идея WGAN: дискриминатор перестаёт быть классификатором и становится критиком, который выдаёт число «насколько это похоже на настоящее». Вместо сигмоиды и кросс-энтропии — ограничение на норму градиента (weight clipping или gradient penalty). Лосс тогда коррелирует с качеством, и обучение становится устойчивее. На экзамене достаточно сказать, чем WGAN отличается от обычного GAN и почему на этом курсе его не требуют.

Остановка на практике — три сигнала:

1. **Кривые лоссов** осциллируют вокруг стабильного уровня, а не уезжают в ноль у одной из сторон.
2. **Accuracy дискриминатора** держится около 0.5–0.7. Ушла к 1.0 — генератор отстал; упала к 0.0 — дискриминатор сломался.
3. **Выборка** разнообразна: генератор не выдаёт один и тот же объект на разные `z`. Это называется mode collapse, и по лоссам его не видно.

> «Самое оптимальное, как ни странно, это останавливаться вот здесь».

«Здесь» — это точка, где обе ошибки ещё не разъехались, а картинки уже похожи на данные. Практически: сохранять чекпойнты каждые N шагов и выбирать глазами, а не по последней эпохе.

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
<p>Генератор хочет, чтобы дискриминатор считал подделку настоящей, поэтому целевая метка — 1. Обновляются только веса генератора. Если взять градиент по весам дискриминатора, мы начнём учить его ошибаться — игра развалится. <code>training=True</code> включает режим обучения (dropout, batch-norm), без него поведение слоёв будет не тем, что при обычном вызове.</p>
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
Напиши мини-GAN для двумерных точек: данные — смесь трёх гауссиан с центрами `(-3, 0)`, `(3, 0)`, `(0, 3)` и `sigma=0.4`.

Требования:

- генератор: `z` размерности 8 → 32 → 2;
- дискриминатор: 2 → 32 → 1, без активации на выходе;
- цикл: один шаг дискриминатора, один шаг генератора;
- каждые 500 шагов сохраняй scatter настоящих и сгенерированных точек.

Проверки: после 3000 шагов сгенерированные точки покрывают **все три** облака, а не одно; accuracy дискриминатора не равна 1.0; лоссы осциллируют, а не уходят в ноль.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>def train_step(real, batch=128):
    noise = tf.random.normal((batch, 8))
    with tf.GradientTape() as d_tape:
        fake = G(noise, training=True)
        real_logits = D(real, training=True)
        fake_logits = D(fake, training=True)
        d_loss = (bce(tf.ones_like(real_logits), real_logits)
                  + bce(tf.zeros_like(fake_logits), fake_logits))
    d_grads = d_tape.gradient(d_loss, D.trainable_variables)
    d_opt.apply_gradients(zip(d_grads, D.trainable_variables))

    noise = tf.random.normal((batch, 8))
    with tf.GradientTape() as g_tape:
        fake = G(noise, training=True)
        logits = D(fake, training=True)
        g_loss = bce(tf.ones_like(logits), logits)
    g_grads = g_tape.gradient(g_loss, G.trainable_variables)
    g_opt.apply_gradients(zip(g_grads, G.trainable_variables))
    return d_loss, g_loss
</code></pre>
<p>Чек-лист: логиты без сигмоиды, <code>from_logits=True</code>; на шаге генератора обновляется только генератор; метки не перепутаны (реальные — 1, фейки — 0, генератор целится в 1); выборка покрывает три моды; сохранены чекпойнты, а не только последняя эпоха.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="da-12-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- Генератор учится на метке «настоящее», дискриминатор — различать настоящие и фейковые.
- На каждом шаге обновляется одна сеть; дискриминатор замораживают до `compile` комбинированной модели.
- Лоссы GAN осциллируют — это норма, а не сходимость.
- Идеал — ошибка 50/50, равновесие Нэша; accuracy 100% означает плохой генератор.
- WGAN меняет дискриминатор на критика; на курсе не требуется, но надо знать зачем.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, почему accuracy дискриминатора 100% — плохая новость, а 50% — хорошая.
2. **Баг:** найди ошибку в коде, где `discriminator.trainable = True` осталось перед `combined.compile`.
3. **С нуля:** собери мини-GAN на двумерных данных, сделай сетку scatter по эпохам и определи шаг, на котором выборка перестала меняться.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="da-12-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
