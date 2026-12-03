---
title: Автоэнкодеры и seq2seq
description: Бутылочное горлышко, скрытое представление и пара encoder–decoder — от сжатия картинки до перевода.
tags:
  - ai
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="ai-13" data-subtopic="ai-13" data-title="Автоэнкодеры и seq2seq" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="ai" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">ИИ · Автоэнкодеры и seq2seq · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Автоэнкодер — самая честная иллюстрация идеи представления: сеть обязана сжать вход в узкое горлышко и по нему восстановить исходник. Если восстановила — значит, в узком векторе осталось главное. Seq2seq — та же пара «энкодер–декодер», но вход и выход разные: одно предложение на входе, другое на выходе. На экзамене это объяснение архитектуры, поиск «пустого» горлышка и сборка автоэнкодера за 15 минут.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — `Input` → `Dense(32)` → `Dense(784)`, `Model(inp, out)`.
- «Где ошибка?» — латентная размерность равна входу, выход без сигмоиды, loss не на реконструкции.
- «Напиши» — автоэнкодер для 784 или 28×28, с энкодером отдельной моделью.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Автоэнкодеры и seq2seq





## 1. Сжать и восстановить

Автоэнкодер — сеть, которая учится сама на себе: вход и целевое значение — один и тот же объект. «Он учится извлекать представления из этих данных, чтобы можно было потом эти данные восстановить». Никаких меток не нужно, поэтому это обучение без учителя.

Посередине стоит узкий слой — бутылочное горлышко. Если вход 784 числа, а в середине 32, сеть не может просто запомнить вход: ей придётся выбрать, что из 784 чисел важно. «Собираем все веса, которые особо никак не влияют. Уменьшаем сам размер».

Есть анекдот про мальчика, который сделал лучший в мире сжиматель изображений: пропускал картинку через нейросеть, а она записывала её в виде промпта. Смысл в том, что идеальное сжатие возможно только если у тебя уже есть модель, которая понимает содержимое. Автоэнкодер делает то же самое, но ограничен архитектурой и данными. Чем уже горлышко, тем сильнее приходится обобщать: сеть запоминает не пиксели, а закономерности, которые их породили.

## 2. Скрытое представление

У вектора в горлышке три имени, и все три означают одно: «У них есть внутреннее состояние, которое определяет смысл. Оно же внутреннее представление называется. Оно же скрытое представление». В английской литературе — latent representation.

Это представление можно вытащить и использовать отдельно: как признаки для классификатора, для поиска похожих объектов, для кластеризации или визуализации. Энкодер при этом становится самостоятельной моделью: он принимает объект и возвращает вектор. «Энкодер подготавливает данные для обработки декодера» — но никто не обязан запускать декодер.

Отличие от PCA простое: автоэнкодер делает нелинейное сжатие. PCA ищет линейную проекцию, автоэнкодер — любую функцию, которую можно выразить слоями. Плата — обучение и отсутствие гарантии, что размерности независимы.

## 3. Seq2seq: вход и выход разные

В автоэнкодере вход и выход совпадают. В seq2seq — нет. «На входе у нас нейронная сеть, энкодер, а на выходе у нас декодер, который на самом деле называется генератором. То есть смысл декодера в том, что он умеет генерировать».

Классический пример — перевод. Энкодер читает русское предложение и сжимает его в состояние; декодер разворачивает состояние в английское предложение, слово за словом. «Они у вас работают вместе, в тандеме. То есть они пытаются вместе найти самое лучшее решение».

Ключевое отличие от автоэнкодера: loss считается не по тому, восстановился ли вход, а по тому, правильный ли выход выдал декодер. Поэтому seq2seq обучается с учителем, на парах источник — перевод. И градиент течёт через обе сети сразу: энкодер не может выучить представление, удобное только ему, — оно должно быть удобно декодеру.

Именно из этой схемы выросли машинный перевод, суммаризация и диалоговые модели. Рекуррентные сети в записи только анонсируются, но идея та же: сжать последовательность в состояние и развернуть его обратно.

## 4. Сборка автоэнкодера

На Keras это две строки на слой. Вход 784 (MNIST, развёрнутый в вектор), горлышко 32, выход снова 784. Данные приводим к диапазону [0, 1], поэтому на выходе `sigmoid`, а loss — `mse` или `binary_crossentropy`.

```python
from tensorflow.keras import Input, Model
from tensorflow.keras.layers import Dense

inp = Input((784,))
h = Dense(256, activation="relu")(inp)
z = Dense(32, activation="relu", name="latent")(h)
h2 = Dense(256, activation="relu")(z)
out = Dense(784, activation="sigmoid")(h2)

ae = Model(inp, out)
ae.compile(optimizer="adam", loss="mse")
ae.fit(X_train, X_train, epochs=20, batch_size=128,
       validation_data=(X_val, X_val))

encoder = Model(inp, z)
```

Каноническая реконструкция: в записи автоэнкодер разбирают на словах, готового листинга нет.

Обрати внимание: `fit(X_train, X_train)` — вход и цель одна и та же матрица. Это не опечатка, а определение автоэнкодера. Второй `Model` использует уже обученные слои и возвращает только горлышко.

Про активации есть отдельная тонкость. На выходе нужна сигмоида, если пиксели нормированы в [0, 1], и линейная активация, если данные произвольные. На горлышке чаще ставят `relu` или вообще ничего: представление не обязано быть положительным, а линейный слой проще масштабировать. Ошибка новичка — поставить сигмоиду и на латент: тогда половина вектора упирается в 0 или 1, и информация теряется ещё до декодера.

Loss выбирают по типу выхода. `mse` штрафует за квадрат отклонения и любит размытые реконструкции; `binary_crossentropy` работает, когда пиксели — вероятности в [0, 1], и даёт более резкие края. Для MNIST оба варианта допустимы, но сравнивать их между собой бессмысленно: числа разные, а задача одна.



## 5. Где это работает

Автоэнкодеры полезны там, где нужен компактный признак или восстановление повреждённого входа.

- **Сжатие и хранение.** 784 → 32 — это коэффициент 24, пусть и с потерями.
- **Удаление шума.** На вход подают испорченную картинку, на выходе требуют чистую; сеть учится достраивать недостающее.
- **Эмбеддинги.** Скрытый вектор используют как признак для другой задачи, часто без учителя.
- **Аномалии.** Если объект плохо восстанавливается, он не похож на обучающую выборку — это сигнал.

С GAN автоэнкодер не надо путать. Автоэнкодер восстанавливает то, что подали, и не умеет придумывать новое. GAN генерирует объекты из шума и обучается на состязании двух сетей. Общее у них только слово «нейросеть» и идея скрытого пространства.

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
from tensorflow.keras import Input, Model
from tensorflow.keras.layers import Dense

inp = Input((784,))
z = Dense(32, activation="relu")(inp)
out = Dense(784, activation="sigmoid")(z)

ae = Model(inp, out)
ae.compile(optimizer="adam", loss="mse")
ae.fit(X_train, X_train, epochs=20)
encoder = Model(inp, z)
```

<div class="drill__qs" markdown="1">
1. Где здесь бутылочное горлышко и почему оно важно?
2. Почему `fit` получает `X_train` дважды?
3. Что вернёт `encoder.predict(X_test[:1])`?
4. Что изменится, если поставить `Dense(784)` вместо `Dense(32)`?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Горлышко — слой <code>Dense(32)</code>: 784 числа сжимаются в 32. <code>fit(X_train, X_train)</code> — потому что цель равна входу, сеть учится реконструкции. <code>encoder</code> возвращает вектор из 32 чисел — сжатое представление объекта. При <code>Dense(784)</code> горлышка нет: сеть может выучить тождественное отображение, loss будет близок к нулю, а представление — бесполезным.</p>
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
from tensorflow.keras import Input, Model
from tensorflow.keras.layers import Dense

inp = Input((784,))
z = Dense(784, activation="relu", name="latent")(inp)
out = Dense(784, activation="sigmoid")(z)

ae = Model(inp, out)
ae.compile(optimizer="adam", loss="mse")
ae.fit(X_train, X_train, epochs=20)

encoder = Model(inp, z)
```

<div class="drill__qs" markdown="1">
Модель обучается, loss падает почти до нуля, но `encoder` бесполезен: векторы не отличают цифры. Ошибка одна — в слое `latent`. Найди её.
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p><code>Dense(784, name="latent")</code> — размерность горлышка равна входу, сжатия нет. Сеть выучивает почти тождественное отображение: 784 → 784 → 784, и «представление» — это сам вход. Нужно <code>Dense(32, ...)</code> (или 16, 64 — заметно меньше 784). Проверка: <code>encoder.output_shape</code> должен быть <code>(None, 32)</code>, а не <code>(None, 784)</code>; loss при этом вырастет — это нормально, зато вектор станет осмысленным.</p>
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
Собери свёрточный автоэнкодер для MNIST 28×28×1 с латентной размерностью 32:

- энкодер: `Conv2D(16, 3, stride 2, same, relu)` → `Conv2D(32, 3, stride 2, same, relu)` → `Flatten` → `Dense(32)`;
- декодер: `Dense(7*7*32)` → `Reshape((7, 7, 32))` → `Conv2DTranspose(16, 3, stride 2, same, relu)` → `Conv2DTranspose(1, 3, stride 2, same, sigmoid)`.

Проверь формы: вход `(None, 28, 28, 1)`, латент `(None, 32)`, выход `(None, 28, 28, 1)`.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>from tensorflow.keras import Input, Model
from tensorflow.keras.layers import (Conv2D, Conv2DTranspose,
                                     Flatten, Dense, Reshape)

inp = Input((28, 28, 1))
x = Conv2D(16, 3, strides=2, padding="same", activation="relu")(inp)   # 14
x = Conv2D(32, 3, strides=2, padding="same", activation="relu")(x)     # 7
x = Flatten()(x)                                                        # 1568
z = Dense(32, name="latent")(x)

y = Dense(7 * 7 * 32, activation="relu")(z)
y = Reshape((7, 7, 32))(y)
y = Conv2DTranspose(16, 3, strides=2, padding="same",
                    activation="relu")(y)                               # 14
out = Conv2DTranspose(1, 3, strides=2, padding="same",
                      activation="sigmoid")(y)                          # 28

ae = Model(inp, out)
encoder = Model(inp, z)
</code></pre>
<p>Чек-лист: два down-слоя дают 7×7, два up-слоя возвращают 28×28; <code>Reshape</code> стоит между плотным и свёрточным блоками; латент 32, а не 1568; выходной слой с сигмоидой, потому что пиксели в [0, 1]; loss — `mse` или `binary_crossentropy`; энкодер — отдельная модель до <code>z</code>.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="ai-13-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- Автоэнкодер учится на самом себе: вход равен цели, метки не нужны.
- Горлышко должно быть уже входа, иначе сеть выучит тождество и потеряет смысл.
- Скрытое = внутреннее = латентное представление; энкодер можно использовать отдельно.
- В seq2seq вход и выход разные, а энкодер и декодер обучаются совместно.
- Автоэнкодер восстанавливает, GAN генерирует новое — это разные задачи.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, почему loss автоэнкодера падает до нуля при горлышке размером с вход и почему это плохо.
2. **Баг:** в модели из drill замени `Dense(32)` на `Dense(784)` — покажи, как изменится `encoder.output_shape` и качество восстановления.
3. **С нуля:** собери автоэнкодер для 784-мерного MNIST, обучи, выведи оригинал и реконструкцию рядом, затем построй 2D-проекцию латентов через t-SNE и проверь, группируются ли цифры.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="ai-13-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
