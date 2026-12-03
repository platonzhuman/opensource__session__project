---
title: Свёртки и свёрточные сети
description: Почему картинку не подают в Dense, как считается размер выхода и как собрать CNN на MNIST без переобучения.
tags:
  - ai
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="ai-10" data-subtopic="ai-10" data-title="Свёртки и свёрточные сети" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="ai" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">ИИ · Свёртки и свёрточные сети · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Плотная сеть на изображении 1000×1000 требует сотен гигабайт — это не метафора, а расчёт, который преподаватель делает на доске. Свёртка решает проблему одним маленьким ядром, которое ездит по картинке. Здесь ты научишься считать размеры по слоям, собирать CNN на MNIST и объяснять, зачем dropout и batch-нормализация. На экзамене это любимая арифметика: «сколько на выходе?».
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — `Conv2D`, `strides`, `padding`, `Flatten`, `Dense`.
- «Где ошибка?» — ядро больше карты, забыт канал во `input_shape`, `softmax` не на то число классов.
- «Напиши» — CNN под заданные размеры входа и выхода, с подсчётом параметров.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Свёртки и свёрточные сети





## 1. Почему нельзя просто Dense

Возьмём изображение 1000×1000 пикселей. Если развернуть его в вектор, на входе миллион чисел. Первый плотный слой на 100 тысяч нейронов даёт 10¹¹ весов — «10 в 11 это сколько? 100 гигабайт». Следующий слой добавляет ещё столько же. «Короче, у нас моделька нормальная, чтобы решать задачку обычного изображения, займет 400 гигабайт» — и дальше про ноутбуки, которые этого не выдержат.

Проблема не только в памяти. Плотная сеть не использует структуру изображения: для неё пиксель в левом верхнем углу и пиксель в правом нижнем — независимые признаки. Сдвиг картинки на один пиксель для неё полностью меняет вход. А нам нужно, чтобы «кошка» оставалась кошкой, где бы она ни находилась.

## 2. Свёртка — это нейрон с маленьким окном

Идея свёртки: взять крошечный нейрон и двигать его по изображению. «Для того, чтобы преобразовать вот это вот в это, вам необходимо всего три коэффициента». Этот нейрон смотрит на окно 3×3, умножает девять пикселей на девять весов, складывает и выдаёт одно число. Потом окно сдвигается на шаг и считает снова.

> «Ребята, да это обычный нейрон с тремя входами».

В одномерном случае это скользящее среднее по сигналу: соседние точки коррелируют, поэтому после свёртки половину отсчётов можно проредить. В двумерном — то же самое по двум осям. Веса ядра не задаются руками, а обучаются: сеть сама подбирает фильтры, которые ищут нужные узоры.

Заслуга Ликуна в том, что он предложил не вытягивать изображение в строку: «давайте мы возьмем сразу его, как оно есть, как матрицу». Ядро 3×3 проходит по всей матрице и даёт новую матрицу — карту признаков. Одна карта ищет уши, вторая — усы, третья — глаза: «одна фича у вас будет искать уши, вторая фича будет искать усы, а третья фича будет искать глаза». Дальше сеть комбинирует их: два глаза и шесть усов — это уже кошка.

Цветное изображение — это три матрицы, RGB. На каждую свой набор коэффициентов: «они одинаковые формы, но коэффициентики разные». Результаты трёх свёрток складываются в одну карту. Поэтому `input_shape=(28, 28, 1)` для чёрно-белого MNIST и `(224, 224, 3)` для цветной фотографии.

## 3. Арифметика размеров

Главная формула, которую надо помнить:

```
out = floor((n + 2*padding - kernel) / stride) + 1
```

Если `padding="same"`, размер сохраняется (при `stride=1`): «гарантирует, что у нас размер выходного изображения будет совпадать с размером входного изображения». Если `padding="valid"`, ядро k «съедает» k−1 пиксель: 28 с ядром 3 даёт 26.

> «Добавляют рамочку из ноликов. Эта рамочка называется padding».

> «Страйт это то самое волшебное прореживание».

В записи последовательность слоёв проговаривается быстро, вот согласованный разбор: 28 → 26 (conv 3, valid) → 13 (stride 2, same) → 11 (conv 3, valid) → 6 (stride 2, same) → 4 (conv 3, valid) → 2 (stride 2, same). На выходе 2×2×16 = 64 числа, которые распрямляются во `Flatten` и уходят в решающий слой.

Dilation — ещё один способ увеличить поле зрения без роста вычислений. Ядро 5×5 с dilation 3 занимает много места, но ненулевых элементов в нём только 9, поэтому вычислений столько же, сколько для 3×3.



## 4. CNN на MNIST

MNIST в Keras — «полномерный датасет, который, собственно говоря, используется для бенчмарка»: 60 тысяч картинок 28×28 в train и 10 тысяч в test. В sklearn он игрушечный, в TensorFlow — полный. Поэтому и результаты сравнимы с чужими: у всех одинаковый split.

Сборка повторяет арифметику из предыдущего раздела: несколько `Conv2D` с увеличением числа каналов, `Flatten`, `Dense`. Выход не меняется: «Решающий слой мы оставили тем же самым, потому что у нас задача не изменилась. Мы изменили только скрытые слои». Для 10 цифр — 10 нейронов и `softmax`, loss — `sparse_categorical_crossentropy`, если метки остались числами.

В записи модель получилась на 863 тысячи параметров, и почти все они — в плотном слое после `Flatten`. Именно это и стало причиной переобучения: «когда у вас параметров больше, чем данных, у вас нейронная сеть склонна к переобучению». Train accuracy 98,6 при test 98,2 — разрыв небольшой, но параметров слишком много для 60 тысяч картинок.

## 5. Dropout и batch-нормализация

Два инструмента решают две разные проблемы.

**Dropout** мешает сети привыкнуть к конкретным связям: «он часть связи между нейронами обрывает на этой дате обучения». На каждом шаге случайно обнуляется доля нейронов, и сеть не может опереться на один-единственный признак. На обучении качество падает, на валидации растёт — это нормально. Рабочие значения — 0,2–0,3, иногда 0,5.

**Batch-нормализация** помогает оптимизатору: «мы вычитаем среднее и делим на сигму». Если один признак меняется от 0 до 0,01, а другой от −100 до 100, поверхность потерь похожа на траншею, и градиентный спуск в ней тычется. После нормализации 99,7% значений лежат в диапазоне от −3 до 3, и спуск идёт устойчивее.

> «Если dropout нам делает так, чтобы нейронная сеть не привыкала к данным, то batch-нормализация делает так, чтобы нейронная сеть чуть-чуть получше обучалась».

Третий инструмент — `restore_best_weights=True` в `EarlyStopping`: остановка происходит через несколько эпох после минимума, и без возврата весов останется переобученная модель. Помни про память: веса лучшей эпохи хранятся целиком.

С активациями преподаватель советует экспериментировать: ReLU хороша, но «не очень хорошо работает на глубоких сетях»; альтернативы — LeakyReLU, ELU, GELU. Критерий один — метрика на тесте, а не мода.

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
from tensorflow.keras.layers import Conv2D, Flatten, Dense

model = Sequential([
    Conv2D(8, (3, 3), activation="relu", input_shape=(28, 28, 1)),
    Conv2D(8, (3, 3), strides=2, padding="same", activation="relu"),
    Conv2D(16, (3, 3), activation="relu"),
    Conv2D(16, (3, 3), strides=2, padding="same", activation="relu"),
    Flatten(),
    Dense(10, activation="softmax"),
])
model.summary()
```

<div class="drill__qs" markdown="1">
1. Какая форма тензора после каждого слоя?
2. Сколько чисел попадёт в `Flatten`?
3. Сколько параметров у первого свёрточного слоя?
4. Что изменится, если у второго слоя убрать `padding="same"`?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>26×26×8 → 13×13×8 → 11×11×16 → 6×6×16. В <code>Flatten</code> уходит 6·6·16 = 576 чисел. Первый слой: 8 фильтров по 3·3·1 весов плюс 8 смещений = 80 параметров. Без <code>same</code> второй слой считал бы <code>(26−3)/2+1 = 12</code>, и дальше пошло бы 10 → 5 → 2; главное — <code>same</code> убирает зависимость от чётности и сохраняет предсказуемый размер.</p>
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
from tensorflow.keras import Sequential
from tensorflow.keras.layers import Conv2D, Flatten, Dense

model = Sequential([
    Conv2D(8, 3, activation="relu", input_shape=(28, 28, 1)),
    Conv2D(8, 3, strides=2, padding="same", activation="relu"),
    Conv2D(16, 3, activation="relu"),
    Conv2D(16, 3, strides=2, padding="same", activation="relu"),
    Conv2D(16, 3, activation="relu"),
    Conv2D(16, 3, strides=2, padding="same", activation="relu"),
    Conv2D(16, 3, activation="relu"),
    Flatten(),
    Dense(10, activation="softmax"),
])
model.build((None, 28, 28, 1))
```

<div class="drill__qs" markdown="1">
Модель падает на сборке с `Negative dimension size`. Ошибка одна — в последнем свёрточном слое. Найди её и предложи два исправления.
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>К последнему <code>Conv2D(16, 3)</code> приходит карта 2×2 (28→26→13→11→6→4→2), а ядро 3 больше неё: <code>(2−3)/1+1 = 0</code>, Keras получает отрицательную размерность. Исправления: поставить <code>padding="same"</code> (тогда 2×2 сохранится) или убрать этот слой, или заменить ядро на 1×1. Правило: перед каждым <code>valid</code>-слоем проверяй, что <code>n ≥ k</code>.</p>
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
Собери CNN для MNIST (28×28×1), которая заканчивается вектором 64 признака перед `Dense(10, softmax)`. Требования: три свёрточных блока, в каждом `Conv2D(…, 3, padding="same")` + `MaxPooling2D(2)`; после третьего пула должно получиться 4×4×4 = 64. Посчитай общее число параметров и проверь формы через `model.summary()`.

Подсказка: 28 → 14 → 7 → 4 после трёх пулов; последний пул округляет 7/2 вверх.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>from tensorflow.keras import Sequential
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense, Dropout

model = Sequential([
    Conv2D(8, 3, padding="same", activation="relu", input_shape=(28, 28, 1)),
    MaxPooling2D(2),                       # 14×14×8
    Conv2D(16, 3, padding="same", activation="relu"),
    MaxPooling2D(2),                       # 7×7×16
    Conv2D(4, 3, padding="same", activation="relu"),
    MaxPooling2D(2),                       # 4×4×4
    Flatten(),                             # 64
    Dropout(0.3),
    Dense(10, activation="softmax"),
])
</code></pre>
<p>Чек-лист: <code>padding="same"</code> на всех свёртках; после третьего пула ровно 64 числа; <code>Flatten</code> стоит после пулов, а не после каждой свёртки; на выходе 10 нейронов и softmax; <code>Dropout</code> только перед решающим слоем; параметры посчитаны по формуле <code>k·k·C_in·C_out + C_out</code>.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="ai-10-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- Плотная сеть на изображении упирается в память: 10¹¹ весов — это сотни гигабайт.
- Свёртка — общий маленький нейрон, который двигается по картинке; веса ядра обучаются.
- `out = floor((n + 2p − k)/s) + 1`, `same` сохраняет размер, `stride` прореживает.
- Число каналов задаёт число свёрток; RGB — три матрицы и три набора весов.
- Dropout борется с привыканием к данным, batch-norm — с разными масштабами признаков.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, почему после `Conv2D(16, 3)` на входе 4×4 получается 2×2, и что сделает `padding="same"`.
2. **Баг:** в модели из drill убери `padding="same"` у второго слоя и покажи, на каком слое упадёт сборка.
3. **С нуля:** собери CNN для 10 классов с двумя свёрточными блоками, `BatchNormalization`, `Dropout(0.3)` и `EarlyStopping` по `val_loss`; сравни test accuracy с плотной сетью.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="ai-10-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
