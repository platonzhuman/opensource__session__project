---
title: Данные, переобучение и метрики
description: Почему accuracy врёт, зачем валидация и как не переобучиться на четырёх точках — база для экзаменационных кодов.
tags:
  - ai
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="ai-02" data-subtopic="ai-02" data-title="Данные, переобучение и метрики" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="ai" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">ИИ · Данные, переобучение и метрики · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Это первый настоящий урок курса. Здесь ты получаешь три вещи, без которых на экзамене не разобрать ни один код: **как делить данные**, **как понять, что модель переобучилась**, и **какую метрику смотреть вместо accuracy**. На тройку хватит объяснить `train_test_split`. На пятёрку — написать цикл с валидацией и посчитать macro F1 руками.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — показать `fit(validation_split=0.2, callbacks=[...])`.
- «Где здесь ошибка?» — accuracy на несбалансированном датасете, `monitor='loss'` вместо `val_loss`, тест подсунут в обучение.
- «Напиши» — разбить данные, собрать модель, остановиться по `val_loss`, посчитать F1.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Данные, переобучение и метрики





## 1. Четыре точки и одна линия

Представь: у тебя четыре измерения температуры. Через четыре точки можно провести прямую, параболу или куб — и все три пройдут идеально. Но это не значит, что завтра они предскажут погоду.

> «То, что вы четыре точки померили и то, что вы кривую по ним провели, ещё ничего не значит, что вы попадёте пальцем в небо».

Сложность модели — это число свободных коэффициентов: у прямой `y = ax + b` их два, у параболы — три, у куба — четыре. Чем больше коэффициентов, тем легче подогнать обучение и тем хуже модель на новых данных. Это и есть **переобучение**: модель выучила точки, а не закономерность.

<div class="callout callout--rule" markdown="1">
**Правило экзамена.** Если в коде нет отдельной валидации или теста — это почти наверняка ошибка. Сначала ищи, где данные делятся.
</div>

## 2. Три набора, а не два

> «На обучающем датасете мы учим. Тестовый датасет используется для того, чтобы принять решение о том, какую модель мы всё-таки выбрали. То есть с тестовым датасетом не делается вообще ничего».

Третья часть — **валидация**. Она нужна, чтобы выбирать гиперпараметры и момент остановки, не трогая тест.

```python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
X_train, X_val, y_train, y_val = train_test_split(
    X_train, y_train, test_size=0.2, random_state=42, stratify=y_train
)
```

`stratify=y` сохраняет доли классов. Без него при дисбалансе в валидации может не оказаться редкого класса — и метрика станет случайной.



## 3. Кривые обучения и EarlyStopping

Две кривые — train и val — рассказывают всё:

- обе падают → модель учится;
- train падает, val стоит → упёрлись в данные;
- train падает, val растёт → **переобучение**, пора останавливаться.

> «Нам надо остановиться тогда, когда мы найдём минимум. Но минимум мы не можем определить до тех пор, пока у нас не пошла функция вверх».

`EarlyStopping` ждёт `patience` эпох без улучшения и возвращает лучшие веса.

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
history = model.fit(
    X_train, y_train,
    validation_data=(X_val, y_val),
    epochs=200,
    callbacks=callbacks,
)
```



## 4. Почему accuracy — плохая метрика

> «Accuracy — плохая метрика. Нормальный человек accuracy не использует вообще никогда».

Датасет: 95 кошек и 5 собак. Модель, которая всегда говорит «кошка», даёт **95% accuracy** и при этом не находит ни одну собаку. Поэтому смотрят на:

- **precision** — из тех, кого назвали положительными, сколько правда положительные;
- **recall** — из всех положительных, сколько нашли;
- **F1** — гармоническое среднее precision и recall: `2PR / (P + R)`;
- **macro F1** — среднее F1 по классам, каждому классу равный вес;
- **support** — сколько объектов каждого класса.

<div class="callout callout--warn" markdown="1">
**Дисбаланс.** Если отношение самого большого класса к самому маленькому больше **1:3**, датасет несбалансирован. На нём accuracy не показывает ничего. Смотри macro F1 и support.
</div>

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
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.25, random_state=0, stratify=y
)

model.fit(X_tr, y_tr, validation_split=0.2, epochs=100,
          callbacks=[EarlyStopping(monitor="val_loss", patience=5,
                                   restore_best_weights=True)])
```

<div class="drill__qs" markdown="1">
1. Сколько процентов данных увидит модель при обучении?
2. Зачем здесь `stratify=y`?
3. Что произойдёт, если убрать `restore_best_weights=True`?
4. Почему нельзя было сделать `validation_split` от всех `X` до `train_test_split`?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Обучение — 60% (75% от 80%), валидация — 15%, тест — 25%. <code>stratify</code> держит доли классов. Без <code>restore_best_weights</code> останутся веса последней эпохи, а не лучшей по <code>val_loss</code>. Валидацию нельзя брать до разделения: тогда тестовая часть косвенно участвует в выборе модели, и оценка врёт.</p>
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
callbacks = [
    EarlyStopping(
        monitor="loss",
        mode="max",
        patience=0,
        restore_best_weights=False,
    )
]
model.fit(X_train, y_train, epochs=50, callbacks=callbacks)
```

<div class="drill__qs" markdown="1">
В этом коде три ошибки, из-за которых ранняя остановка не работает. Найди их.
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p><strong>1.</strong> <code>monitor="loss"</code> — надо <code>val_loss</code>, иначе остановка по обучению, которое всегда падает. <strong>2.</strong> <code>mode="max"</code> — loss надо минимизировать, <code>mode="min"</code>. <strong>3.</strong> <code>patience=0</code> — остановка на первом же ухудшении, до минимума не дойдёт; и <code>restore_best_weights=False</code> оставит последнюю эпоху, а не лучшую.</p>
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
Напиши функцию `macro_f1(y_true, y_pred)`, которая считает macro F1 **без sklearn**, только по двум спискам меток. Классы могут быть любыми, не только 0/1. Верни число от 0 до 1.

Проверь на:

```python
y_true = [0, 0, 1, 1, 2, 2]
y_pred = [0, 1, 1, 1, 2, 0]
```
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>def macro_f1(y_true, y_pred):
    classes = sorted(set(y_true) | set(y_pred))
    scores = []
    for c in classes:
        tp = sum(t == c and p == c for t, p in zip(y_true, y_pred))
        fp = sum(t != c and p == c for t, p in zip(y_true, y_pred))
        fn = sum(t == c and p != c for t, p in zip(y_true, y_pred))
        precision = tp / (tp + fp) if tp + fp else 0.0
        recall = tp / (tp + fn) if tp + fn else 0.0
        scores.append(2 * precision * recall / (precision + recall) if precision + recall else 0.0)
    return sum(scores) / len(scores)
</code></pre>
<p>Чек-лист: классы берутся из обоих списков; деление на ноль обработано; каждый класс весит одинаково; ответ — среднее, а не сумма.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="ai-02-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- Тест не трогаем до самого конца, валидация — для выбора модели.
- Переобучение видно по расхождению train/val, а не по красивой accuracy.
- `EarlyStopping` — `monitor="val_loss"`, `mode="min"`, `restore_best_weights=True`.
- При дисбалансе > 1:3 смотрим macro F1 и support, а не accuracy.
- F1 — гармоническое среднее: `2PR / (P + R)`.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, что делает `train_test_split(..., stratify=y)` и что сломается без стратификации.
2. **Баг:** найди ошибку в коде с `validation_split=0.2`, где `EarlyStopping` стоит с `monitor="accuracy"` и `mode="min"`.
3. **С нуля:** собери Keras-модель для бинарной классификации: правильная активация выхода, `binary_crossentropy`, `EarlyStopping` по `val_loss`, `classification_report` в конце.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="ai-02-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
