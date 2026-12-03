---
title: Классификация текста и дисбаланс классов
description: char-CNN для частей речи, softmax, AUC PR, confusion matrix и веса классов вместо upsampling.
tags:
  - ai
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="ai-12" data-subtopic="ai-12" data-title="Классификация текста и дисбаланс классов" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="ai" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">ИИ · Классификация текста и дисбаланс классов · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Здесь встречаются две темы, которые на экзамене идут вместе: как из слова сделать тензор и как не обмануться метрикой, когда классы неравны. Модель крошечная — 33 символа, embedding на 3, одна свёртка, 18 выходов. Но на ней видно всё: форма тензора, softmax, который не вероятность, AUC PR вместо accuracy и веса классов вместо upsampling. Это же и есть заготовка для любого текстового классификатора.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — `Embedding` → `Conv1D` → `Flatten` → `Dense(18, softmax)`.
- «Где ошибка?» — веса классов перевёрнуты, `to_categorical` не сделан, `argmax` не по той оси.
- «Напиши» — пайплайн `текст → id → модель → argmax → тег` с весами классов.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Классификация текста и дисбаланс классов





## 1. Задача: часть речи для каждого слова

Данные — CoNLL, формат разметки языковых корпусов: предложения, слова и у каждого слова тег части речи. В датасете 18 различных тегов, значит, «на выходном слое, ребята, у нас должно быть 18 нейронов…». Это не выбор модели, а прямое следствие задачи.

Слово подаётся в сеть не как токен из словаря, а как последовательность символов. Причина простая: словарь слов огромен и всё равно не покроет редкие формы, а символов всего 92. Максимальная длина слова в корпусе — 33 символа; всё, что короче, дополняется, начало и конец слова кодируются отдельными токенами.

Получается матрица 33×92, где каждая строка — one-hot буквы. Входов в обучающей выборке около 426 тысяч — по одному на каждое слово корпуса.

## 2. Слово как матрица символов

Первый слой — `Embedding`: он превращает номер символа в плотный вектор. «Мы заведем матрицу. На матрице слову m будет соответствовать какой-то вектор, слову a будет соответствовать какой-то вектор». Размерность в записи выбрали 3 — маленькая, чтобы модель оставалась учебной. «Эмбединг у нас превращает каждую букву во что? Какую размерность? Троечку».

Дальше `Conv1D` с 20 фильтрами и ядром 3. Он скользит по последовательности из 33 позиций и находит сочетания соседних букв — фактически те же n-граммы, но с обучаемыми весами. Ядро 3 «съедает» два края: 33 → 31. Выход — 31 позиция по 20 каналов, то есть 620 чисел после `Flatten`.

```python
from tensorflow.keras import Sequential
from tensorflow.keras.layers import Embedding, Conv1D, Flatten, Dense

model = Sequential([
    Embedding(input_dim=92, output_dim=3, input_length=33),
    Conv1D(20, 3, activation="relu"),
    Flatten(),
    Dense(18, activation="softmax"),
])
model.summary()
```

Сборка — каноническая реконструкция: в записи называют слои и размерности, но листинг не диктуют.

Последний слой — 18 нейронов с softmax. Важно понимать, что он выдаёт: «то, что выдает нейронная сеть, оно к вероятностям не имеет никакого отношения». Это числа, нормированные так, что сумма равна единице, — удобная шкала уверенности, но не строгая вероятность. На инференсе всё равно берут `argmax`, а не сравнивают «вероятности» между разными примерами.



## 3. Обучение и метрики

Метки — целые числа от 0 до 17. Есть два пути: сделать one-hot через `to_categorical` и использовать `categorical_crossentropy` либо оставить числа и взять `sparse_categorical_crossentropy`. Если перепутать, Keras скажет про несовместную размерность — это самая частая ошибка на этом шаге.

Перед долгим обучением преподаватель советует короткий прогон: одну-две эпохи, чтобы убедиться, что loss вообще падает, а не стоит на месте. Это дешевле, чем ждать двадцать эпох и узнать, что данные поданы неверно.

Метрика — не accuracy. Части речи встречаются с разной частотой: существительных и предлогов много, редких тегов — единицы. Поэтому смотрят **AUC PR** — площадь под кривой precision-recall: «…устойчивая к дисбалансу метрика. Это что-то типа F1, но для мягкой классификации». В записи после четырёх эпох получилось около 0.84.

Вторая обязательная вещь — `confusion_matrix`. Она показывает не одно число, а какие именно теги путаются: например, прилагательное с причастием или деепричастие с глаголом. `classification_report` добавляет precision, recall и F1 по каждому классу — по нему видно, что модель выучила частые теги и провалила редкие.

## 4. Дисбаланс: сначала измерь

«Дисбаланс это отношение числа элементов в максимальном классе к числу элементов в минимальном классе». В примере с кошками и собаками максимальный класс — 49 тысяч, минимальный — 0, и дисбаланс бесконечный. «Все метрики типа accuracy здесь не работают, а вот f1 в принципе можно поиспользовать».

Как балансировать? Первое, что приходит в голову, — upsample: копировать редкий класс, пока его не станет столько же, сколько частого. Или downsample: выкидывать частый. Преподаватель против обоих: «в нейронных сетях ни то, ни другое не нужно». Копии не добавляют информации, а выброс данных уменьшает выборку.

Правильный путь — взвесить функцию потерь. «Вместо того, чтобы, ребята, делать upsampling, вы можете просто чуть-чуть изменить функцию потерь. Это будет эквивалентно». Вес класса — единица, делённая на число элементов: «если у нас в классе много элементов, то вес будет маленьким. Если мало элементов, то вес будет большим».

```python
import numpy as np

counts = np.bincount(y_train, minlength=18)
eps = 1e-4
w = 1.0 / np.maximum(counts, eps)
w = w / w.min()                       # самый частый класс получает вес 1
class_weight = {i: float(x) for i, x in enumerate(w)}

model.fit(X_train, y_train, epochs=10,
          class_weight=class_weight,
          validation_data=(X_val, y_val))
```

`eps` ограничивает максимальный вес: класс с нулём примеров не должен получить бесконечное влияние. В записи преподаватель берёт около 10⁻⁴ — то есть редчайший класс усиливается примерно в десять тысяч раз, но не больше. Для ленивых есть `compute_class_weight("balanced", ...)` из sklearn; результат тот же с точностью до множителя, а множитель не меняет точку минимума.



## 5. Инференс и предел длины

После обучения нужен пайплайн предсказания: слово → номера символов (с дополнением до 33) → модель → `argmax` → `id2label`. Именно так прогоняли «Бармаглота»: незнакомые слова, которых не было в корпусе, но которые состоят из знакомых букв. «Глагол-то хотя бы угадывай».

```python
import numpy as np

def predict_tags(words, model, char2id, id2label, max_len=33):
    X = np.zeros((len(words), max_len), dtype="int32")
    for i, word in enumerate(words):
        ids = [char2id.get(ch, 0) for ch in word.lower()][:max_len]
        X[i, :len(ids)] = ids
    proba = model.predict(X, verbose=0)
    return [(w, id2label[int(k)]) for w, k in zip(words, proba.argmax(axis=1))]
```

Ограничение фиксированной длины — 33 символа — здесь принципиальное. Слово длиннее обрезается, и модель теряет его конец. «Что у нас будет, если вдруг у нас какое-то новое слово попадется длиннее, чем 33 символа? То есть вы уже своей нейронкой пользоваться не сможете». Для последовательностей переменной длины нужна другая архитектура — рекуррентная, где состояние передаётся от символа к символу.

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
from tensorflow.keras import Sequential
from tensorflow.keras.layers import Embedding, Conv1D, Flatten, Dense

model = Sequential([
    Embedding(input_dim=92, output_dim=3, input_length=33),
    Conv1D(20, 3, activation="relu"),
    Flatten(),
    Dense(18, activation="softmax"),
])
```

<div class="drill__qs" markdown="1">
1. Какая форма тензора после каждого слоя?
2. Откуда берётся 620 в `Flatten`?
3. Почему на выходе 18, а не 92?
4. Что вернёт `model.predict` на одном слове и как из этого получить тег?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>33 → 33×3 → 31×20 → 620 → 18. <code>Conv1D</code> с ядром 3 по длине 33 даёт 31 позицию, в каждой 20 фильтров: 31·20 = 620. 18 — число классов-тегов, а 92 — размер словаря символов, он относится ко входу. <code>predict</code> вернёт вектор из 18 чисел с суммой 1; тег — <code>argmax</code> по этому вектору, переведённый через <code>id2label</code>.</p>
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
import numpy as np

counts = np.bincount(y_train, minlength=18)
weights = counts / counts.sum()
class_weight = {i: float(w) for i, w in enumerate(weights)}

model.compile(optimizer="adam",
              loss="sparse_categorical_crossentropy",
              metrics=["accuracy"])
model.fit(X_train, y_train, epochs=10,
          class_weight=class_weight,
          validation_data=(X_val, y_val))
```

<div class="drill__qs" markdown="1">
Веса посчитаны, код запускается, но редкие классы стали распознаваться ещё хуже. Одна ошибка — в формуле веса. Найди её.
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p><code>weights = counts / counts.sum()</code> даёт больший вес частому классу и меньший — редкому, то есть усиливает дисбаланс вместо компенсации. Нужен обратный вес: <code>w = 1.0 / np.maximum(counts, eps)</code> с <code>eps = 1e-4</code>, при желании нормированный на минимум. Проверка: вес редкого тега должен быть больше веса частого, а не наоборот.</p>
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
Напиши две функции для POS-теггера:

- `build_model(n_chars=92, max_len=33, n_tags=18)` — `Embedding(…, 8)` → `Conv1D(32, 3, relu)` → `GlobalMaxPooling1D()` → `Dense(n_tags, softmax)`;
- `balanced_weights(y, n_tags=18, eps=1e-4)` — словарь `{класс: вес}`, где вес обратно пропорционален частоте и нормирован так, что минимальный вес равен 1.

Проверь: форма выхода `(None, 18)`; для `y = [0]*90 + [1]*9 + [2]*1` вес класса 2 больше веса класса 0; сумма весов не используется как метрика.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>import numpy as np
from tensorflow.keras import Sequential
from tensorflow.keras.layers import (Embedding, Conv1D,
                                     GlobalMaxPooling1D, Dense)

def build_model(n_chars=92, max_len=33, n_tags=18):
    return Sequential([
        Embedding(input_dim=n_chars, output_dim=8, input_length=max_len),
        Conv1D(32, 3, activation="relu"),
        GlobalMaxPooling1D(),
        Dense(n_tags, activation="softmax"),
    ])

def balanced_weights(y, n_tags=18, eps=1e-4):
    counts = np.bincount(np.asarray(y), minlength=n_tags).astype(float)
    w = 1.0 / np.maximum(counts, eps)
    w = w / w.min()
    return {i: float(x) for i, x in enumerate(w)}
</code></pre>
<p>Чек-лист: <code>Embedding</code> получает номера символов, а не one-hot; <code>Conv1D</code> работает по длине; пулинг убирает размерность длины; на выходе ровно <code>n_tags</code>; веса обратны частоте; <code>eps</code> защищает от деления на ноль; нормировка на минимум не меняет соотношений.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="ai-12-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- CoNLL — формат слово + тег; число тегов задаёт число выходных нейронов.
- Символьный вход: 33 позиции, словарь 92 символа, `Conv1D` даёт 31×20 = 620.
- Softmax — удобная шкала, а не строгая вероятность; решение принимает `argmax`.
- При дисбалансе accuracy врёт: смотри AUC PR, F1 и confusion matrix.
- Вместо up/downsampling — `class_weight`, обратный частоте, с ограничением `eps`.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, почему для 18 тегов на выходе 18 нейронов, а на входе 92, и что будет при 19 нейронах.
2. **Баг:** в коде с `class_weight` замени `1 / counts` на `counts` и покажи, у какого класса вес станет максимальным.
3. **С нуля:** собери char-CNN, обучи до остановки `val_loss`, построй `classification_report` и `confusion_matrix`, затем прогони три незнакомых слова и выведи пары `слово — тег`.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="ai-12-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
