---
title: Первая сеть на Keras
description: Sequential и Dense, compile и fit, loss, EarlyStopping и разница между регрессией и классификацией на выходе.
tags:
  - ai
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="ai-07" data-subtopic="ai-07" data-title="Первая сеть на Keras" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="ai" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">ИИ · Первая сеть на Keras · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Здесь сеть впервые собирается в три строки и обучается по-настоящему. Ты увидишь, как `Sequential` превращается в модель, откуда берутся два параметра у линейной регрессии и почему loss — единственный ориентир. На экзамене это объяснить модель, найти не тот loss и написать регрессию или классификацию с EarlyStopping.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — `Sequential` из `Input`, `Dense` и `compile`, что означают цифры в `summary`.
- «Где ошибка?» — сигмоида на выходе и `loss="mse"` вместо бинарной кросс-энтропии.
- «Напиши» — регрессию с `validation_split` и `EarlyStopping`.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Первая сеть на Keras





## 1. Три уровня API и почему Keras

В Keras три способа собирать модель. Первый — `Sequential`: слои идут друг за другом, как вагоны. Второй — Functional API: сложные архитектуры с ветвлениями, но всё ещё с готовыми слоями. Третий — наследование от `Model`, где можно писать произвольные операции.

> «Модель сиквел построена на понятии слоев.»

На курсе работают с первым: для учебных задач его хватает, а сложность только мешает. PyTorch оставлен на потом:

> «На Питорче программы громоздкие, но они позволяют сразу получать полный функционал.»

Вторая причина — железо. TensorFlow сам решает, что считать на CPU, а что на GPU:

> «библиотека Тензерфлоу сама понимает, на каком железе она работает и старается более-менее оптимизировать программу под то железо, которое ей доступно.»

В PyTorch распределение тензоров между устройствами контролируешь ты. Для первой сети это лишняя работа.

## 2. Регрессия: найти 5,1 и 3

Задача простая: есть `x`, есть `y = 5.1·x + 3` плюс шум. Надо восстановить коэффициенты по данным.

> «Это означает, что нам надо найти вот эти волшебные коэффициенты, которые вот здесь 5, 1 и 3.»

```python
import numpy as np
from tensorflow.keras import Sequential
from tensorflow.keras.layers import Input, Dense

x = np.random.random((200, 1))
y = 5.1 * x + 3 + np.random.normal(0, 0.3, (200, 1))

model = Sequential([
    Input(shape=(1,)),
    Dense(1, activation="linear"),
])
model.summary()
model.compile(optimizer="adam", loss="mse")
history = model.fit(x, y, epochs=10)
```

Разбор по частям:

- `Input(shape=(1,))` — входной слой, один признак. Он определяется данными, а не фантазией.
- `Dense(1)` — один нейрон, то есть один вес и одно смещение.
- `activation="linear"` — для регрессии функция активации не нужна:

> «Это означает нам функция активации не нужна. Мы пишем activation linear.»

`model.summary()` показывает таблицу слоёв и число параметров. У этой модели их два — вес и смещение, — и занимают они 8 байт, по четыре на `float32`. Если в `summary` стоит другое число, значит, слоёв больше, чем кажется.

`compile` не только задаёт оптимизатор и функцию потерь, но и инициализирует веса:

> «Вот функция Compile, она у вас инициализирует коэффициенты модели. То есть она загоняет их раздавными числами.»

`fit` прогоняет датасет `epochs` раз. После обучения веса должны оказаться близко к 5.1 и 3. Если нет — смотри на `history`: loss обязан падать.

> «у лоса нет никакого смысла, кроме того, что в процессе обучения он должен падать.»

У loss нет единиц измерения и нет интерпретации. Это только сигнал: падает — учимся, не падает — что-то не так.

## 3. Переобучение и EarlyStopping

На трейне loss падает всегда, если модель достаточно сложная. Проблема в том, что на новых данных всё может быть иначе. Поэтому часть трейна отрезают под валидацию:

```python
history = model.fit(
    x, y,
    validation_split=0.2,
    epochs=500,
)
```

`validation_split=0.2` забирает 20% данных на проверку прямо внутри `fit`. На графике появляются две кривые: обучение и валидация. Если train падает, а val пошла вверх — модель начала запоминать.

Останавливаться надо не в момент, когда val минимальна, — этот момент виден только назад:

> «Теперь нам по-хорошему надо теперь тренироваться до посинения и остановиться тогда, когда у нас валидационный лосс начнет увеличиваться.»

Практически это делает `EarlyStopping`: ждёт `patience` эпох без улучшения и возвращает лучшие веса.

```python
from tensorflow.keras.callbacks import EarlyStopping

callbacks = [
    EarlyStopping(
        monitor="val_loss",
        mode="min",
        patience=5,
        restore_best_weights=True,
    )
]
model.fit(x, y, validation_split=0.2, epochs=1000, callbacks=callbacks)
```

Три параметра, которые спрашивают: `monitor` — что смотрим (`val_loss`), `mode` — минимизируем или максимизируем (`min`), `patience` — сколько эпох терпим. Без `restore_best_weights=True` останутся веса последней эпохи, а не лучшей.

## 4. Классификация: сигмоида и бинарная кросс-энтропия

Выходной слой определяется задачей, и это надо выучить наизусть:

> «выходной слой практически всегда полностью определяется задачей».

| Задача | Нейронов | Активация | Loss |
|---|---|---|---|
| регрессия | 1 | linear | mse |
| два класса | 1 | sigmoid | binary_crossentropy |
| N классов | N | softmax | categorical_crossentropy |

Для двух классов сеть предсказывает вероятность:

> «У нас соответственно на выходе нейронной сети должна быть вероятность. Вероятность это у нас величина от нуля до единицы.»

Поэтому сигмоида и один нейрон, а loss — бинарная кросс-энтропия, а не MSE. MSE с сигмоидой — классическая ошибка: на насыщенных концах сигмоиды производная почти ноль, и градиент не доходит до весов.

Вторая ошибка — линейные скрытые слои. Два `Dense` без активации эквивалентны одному:

> «последовательность вот из этих двух нейронов с линейной функцией активации она может быть полностью заменена одним нейроном только с другими коэффициентами»

Нелинейность обязательна:

> «Вот эту функцию активации надо обязательно делать нелинейно.»

Обычно ставят ReLU: слева от нуля ноль, справа значение проходит как есть. Число нейронов берут с запасом — по оценке Колмогорова–Арнольда и умножают на два, потому что «в ReLU всё очень плохо».

## 5. Полный пайплайн и метрики

Порядок действий всегда один: разделить данные, обучить на трейне, проверить на тесте.

> «Ваша модель должна работать хорошо не на трейновых данных, она должна работать на новых данных, которых она никогда не видела на тесте.»

На размеченном датасете из записи — 1700 объектов одного класса и 721 другого. Это дисбаланс, и accuracy на нём врёт. Смотрят macro F1 и `support`:

```python
model.compile(
    optimizer="adam",
    loss="binary_crossentropy",
    metrics=["accuracy"],
)
model.fit(X_train, y_train, validation_split=0.2, epochs=100,
          callbacks=callbacks)

y_pred = (model.predict(X_test) > 0.5).astype(int)
print(classification_report(y_test, y_pred))
```

Порог 0.5 — не догма: сдвигая его, получают разные precision и recall, а площадь под кривой «precision — recall» и есть ROC AUC. На занятии macro F1 получился около 0.94 при support 1700/721 — и именно эту цифру надо называть, а не accuracy.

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
model = Sequential([
    Input(shape=(2,)),
    Dense(8, activation="relu"),
    Dense(1, activation="sigmoid"),
])
model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
model.fit(X_train, y_train, validation_split=0.2, epochs=100,
          callbacks=[EarlyStopping(monitor="val_loss", patience=5,
                                   restore_best_weights=True)])
```

<div class="drill__qs" markdown="1">
1. Сколько параметров в модели?
2. Почему на выходе сигмоида, а не softmax?
3. Почему loss не `mse`?
4. Что сделают `patience=5` и `restore_best_weights=True`?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Параметры: (2+1)·8 = 24 и (8+1)·1 = 9, всего 33. Сигмоида — потому что классов два и достаточно одной вероятности; softmax нужен для трёх и более классов. MSE с сигмоидой даёт слабый градиент на насыщении и не является функцией правдоподобия, поэтому нужна бинарная кросс-энтропия. <code>patience=5</code> ждёт пять эпох без улучшения <code>val_loss</code>, а <code>restore_best_weights</code> возвращает веса лучшей эпохи, а не последней.</p>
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
model = Sequential([
    Input(shape=(2,)),
    Dense(8, activation="relu"),
    Dense(1, activation="sigmoid"),
])
model.compile(optimizer="adam", loss="mse", metrics=["accuracy"])
history = model.fit(X_train, y_train, validation_split=0.2, epochs=50)
```

<div class="drill__qs" markdown="1">
Одна ошибка. Модель запускается, но учится плохо. Что не так?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Не тот loss: для двух классов с сигмоидой нужна <code>binary_crossentropy</code>, а не <code>mse</code>. MSE на вероятностях даёт маленький градиент там, где сигмоида насыщена, и обучение почти стоит. Исправление — <code>loss="binary_crossentropy"</code>; выходной слой и активация уже правильные.</p>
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
Сгенерируй 300 точек `y = -2.5·x + 7` с нормальным шумом. Собери `Sequential` с одним `Dense(1, activation="linear")`, обучи с `validation_split=0.2` и `EarlyStopping` по `val_loss` (`patience=10`, `restore_best_weights=True`). Выведи веса модели и MAE на тесте.

Проверь, что вес близок к −2.5, смещение — к 7, а loss на графике падает.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>x = np.random.uniform(-1, 1, (300, 1))
y = -2.5 * x + 7 + np.random.normal(0, 0.2, (300, 1))

model = Sequential([
    Input(shape=(1,)),
    Dense(1, activation="linear"),
])
model.compile(optimizer="adam", loss="mse", metrics=["mae"])
model.fit(
    x, y,
    validation_split=0.2,
    epochs=500,
    verbose=0,
    callbacks=[EarlyStopping(monitor="val_loss", patience=10,
                             restore_best_weights=True)],
)
print(model.layers[0].get_weights())
print(model.evaluate(x, y, verbose=0))
</code></pre>
<p>Чек-лист: вход <code>shape=(1,)</code>; активация линейная; loss <code>mse</code>; есть <code>validation_split</code> и <code>EarlyStopping</code>; <code>monitor</code> именно <code>val_loss</code>; веса близки к −2.5 и 7; MAE меньше единицы; на графике две кривые, и val не уходит вверх.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="ai-07-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- `Sequential` — модель из слоёв; вход задаётся `Input(shape=...)` по данным.
- Для регрессии один нейрон и `linear`, loss `mse`.
- Для двух классов сигмоида, один нейрон и `binary_crossentropy`; для N классов — softmax и categorical.
- `validation_split` показывает переобучение, `EarlyStopping` останавливает по `val_loss` и возвращает лучшие веса.
- Оценивать модель только на тесте; при дисбалансе смотреть macro F1 и support, а не accuracy.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, чем выходной слой для регрессии отличается от выходного слоя для двух классов.
2. **Баг:** найди модель с сигмоидой и `loss="mse"` и назови правильный loss.
3. **С нуля:** собери классификатор на два класса: сигмоида, бинарная кросс-энтропия, `EarlyStopping`, `classification_report` в конце.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="ai-07-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
