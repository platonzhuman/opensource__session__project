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

<span class="mission-label">Шаг 3 · код по строкам · 15 минут</span>

## Код по строкам

На экзамене Бергант показывает код и просит объяснить **каждую строку и каждый символ**. Ниже — тот же код, что в теории, разобранный так, как ты будешь отвечать: сначала тип и форма, потом операция, потом «что будет, если».

### 3.1. Разделение данных

```python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
X_train, X_val, y_train, y_val = train_test_split(
    X_train, y_train, test_size=0.2, random_state=42, stratify=y_train
)
```

| Строка | Что означает каждый символ | Что будет, если изменить |
|---|---|---|
| `from sklearn.model_selection import train_test_split` | `from` — «взять из модуля»; `sklearn` — библиотека; `.model_selection` — подмодуль (точка = вложенность); `import` — «подключить имя»; `train_test_split` — функция, которая делит выборку | Написать `import sklearn` — функция не появится в namespace, будет `NameError` |
| `X_train, X_test, y_train, y_test = ...` | Слева — **кортеж из четырёх имён**, справа функция возвращает кортеж из четырёх массивов; `=` — присваивание, не сравнение; `_` — просто часть имени, Python её не читает | Перепутать порядок: `X_train, y_train, X_test, y_test` — в `X_test` окажутся метки, форма сломается |
| `X` | Матрица признаков, форма `(n_samples, n_features)` | Если `X` — список списков, sklearn часто примет, но `shape` может отсутствовать; лучше `np.array` |
| `y` | Вектор ответов, форма `(n_samples,)` — **одна скобка**, не `(n, 1)` | Сделать `y` матрицей `(n,1)` — часть моделей выдаст предупреждение или странные метрики |
| `test_size=0.2` | `test_size` — имя аргумента; `=` — передача по имени; `0.2` — доля, то есть 20% | Поставить `0.5` — тест станет половиной данных, обучение просядет |
| `random_state=42` | Зерно генератора: при одном зерне split повторяем | Убрать — каждый запуск даст другой split, результат не воспроизведётся |
| `stratify=y` | Делить так, чтобы **доли классов** в train и test совпали с исходными | Убрать при дисбалансе — в тесте может не оказаться редкого класса |
| `train_test_split(X_train, y_train, ...)` | Второй split делается **только от train**, тест уже отложен | Сделать второй split от всех `X` — валидация пересечётся с тестом, оценка врёт |

### 3.2. Модель и обучение

```python
model = Sequential([
    Dense(16, activation="relu", input_shape=(X_train.shape[1],)),
    Dense(1, activation="sigmoid"),
])
model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
history = model.fit(
    X_train, y_train,
    validation_data=(X_val, y_val),
    epochs=200,
    callbacks=[EarlyStopping(monitor="val_loss", mode="min",
                             patience=5, restore_best_weights=True)],
)
```

| Строка | Что означает каждый символ | Что будет, если изменить |
|---|---|---|
| `Sequential([...])` | `Sequential` — модель-конвейер; `[...]` — список слоёв; `()` — вызов конструктора | Передать слои не списком, а по одному — `TypeError` |
| `Dense(16, activation="relu", ...)` | `Dense` — полносвязный слой; `16` — число нейронов; `activation="relu"` — имя функции активации строкой; `=` — именованный аргумент | Поставить `0` нейронов — слой пустой, обучение бессмысленно |
| `input_shape=(X_train.shape[1],)` | `shape` — кортеж размеров; `[1]` — второй элемент, число признаков; `(n,)` — **кортеж из одного числа**, запятая обязательна | Написать `(X_train.shape[1])` без запятой — это число, а не кортеж; Keras может принять, но семантика другая |
| `Dense(1, activation="sigmoid")` | Один выход; `sigmoid` сжимает в `[0, 1]` — вероятность класса 1 | Поставить `relu` — на выходе могут быть числа >1, `binary_crossentropy` сломается |
| `compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])` | `compile` — собрать граф и правила обучения; `optimizer` — как менять веса; `loss` — что минимизировать; `metrics` — что показывать | Поставить `loss="mse"` — для вероятностей это не тот loss, градиенты хуже |
| `history = model.fit(...)` | `fit` запускает обучение и возвращает объект истории; `history.history["val_loss"]` — кривая | Не сохранить `history` — не сможешь построить кривые и выбрать эпоху |
| `validation_data=(X_val, y_val)` | Валидация — **отдельные данные**, не доля от train; кортеж из двух массивов | Заменить на `validation_split=0.2` — Keras сам отрежет от train, но контроль слабее |
| `epochs=200` | Одна эпоха — один полный проход по train; 200 — максимум, не цель | Поставить 1 — модель не успеет; 10 000 — будешь ждать и переобучишься |
| `callbacks=[EarlyStopping(...)]` | `callbacks` — список «наблюдателей»; `[...]` — список; внутри объект | Передать объект без списка — Keras ожидает список и упадёт |
| `monitor="val_loss"` | Следим за **валидационным** loss, а не за train | `monitor="loss"` — train всегда падает, остановки не будет |
| `mode="min"` | Lossминимизируем; `min` говорит, в какую сторону «лучше» | `mode="max"` — EarlyStopping будет ждать роста loss |
| `patience=5` | Сколько эпох ждать без улучшения | `0` — остановка на первом колебании, до минимума не дойдёшь |
| `restore_best_weights=True` | Вернуть веса **лучшей** эпохи, а не последней | `False` — останутся веса последней эпохи, а loss там уже вырос |

<div class="callout callout--rule" markdown="1">
**Правило ответа.** На каждый фрагмент говори три вещи: **тип/форма** (`X` — матрица `(n, d)`, `y` — вектор `(n,)`), **операция** (что делает вызов), **следствие** (что изменится, если аргумент поменять). Этого достаточно для тройки и почти достаточно для четвёрки.
</div>


</section>

<section class="mission-step" data-step="4" markdown="1">

<span class="mission-label">Шаг 4 · символы и аргументы · 12 минут</span>

## Символы и аргументы

Этот словарь — то, что Бергант может спросить отдельно. Учи не «что такое SVM», а **что означает конкретный символ в конкретной строке**.

### 4.1. Символы Python в этом коде

| Символ | Значение | Пример | Ошибка, если перепутать |
|---|---|---|---|
| `=` | присваивание | `model = Sequential()` | `==` — сравнение, вернёт `True/False`, модель не создастся |
| `==` | сравнение | `if mode == "min"` | `=` внутри `if` — синтаксическая ошибка |
| `:` | начало блока или срез | `for i in range(3):` / `X[:, 0]` | забыть `:` — `SyntaxError` |
| `,` | разделитель аргументов/элементов | `Dense(16, activation="relu")` | лишняя/пропущенная запятая меняет число аргументов |
| `.` | доступ к атрибуту/методу | `model.fit`, `np.array` | `model fit` — синтаксическая ошибка |
| `()` | вызов функции/кортеж | `train_test_split(...)` | без `()` функция не выполнится, останется объектом |
| `[]` | список или индекс | `[Dense(...), Dense(...)]` / `X[0]` | `X(0)` — попытка вызвать массив |
| `_` | часть имени, не спецсимвол | `X_train`, `val_loss` | думать, что `_` что-то делает — нет |
| `#` | комментарий до конца строки | `# тест не трогаем` | код после `#` не выполнится |
| `"` / `'` | строка | `"relu"` | `relu` без кавычек — `NameError` |
| `(n,)` | кортеж из одного элемента | `input_shape=(10,)` | `(10)` — просто число в скобках |

### 4.2. Имена и аргументы

| Токен | Что это | Что означает | Что будет, если |
|---|---|---|---|
| `X`, `y` | данные | `X` — признаки, `y` — ответы | перепутать — модель учится предсказывать признаки |
| `X_train`, `y_train` | обучающая часть | на ней считается градиент | обучать на `X_test` — утечка и ложная оценка |
| `X_val`, `y_val` | валидация | выбор модели и ранняя остановка | нет валидации — нечем ловить переобучение |
| `test_size` | доля теста | `0.2` = 20% | `2` — воспримется как 2 объекта, не 2% |
| `random_state` | зерно | фиксирует случайность | `None` — результат невоспроизводим |
| `stratify` | стратификация | сохраняет доли классов | без неё редкий класс может исчезнуть из теста |
| `shape` | форма массива | `X.shape = (1000, 10)` | `len(X)` даст 1000, но не число признаков |
| `shape[1]` | второй элемент | число признаков | `shape[0]` — число объектов, `input_shape` будет неверным |
| `activation` | функция активации | нелинейность слоя | без неё два `Dense` схлопнутся в один линейный слой |
| `relu` | `max(0, x)` | отрицательные → 0 | на выходе для вероятности — числа >1 |
| `sigmoid` | `1/(1+e^-x)` | сжимает в `(0,1)` | с `mse` и `relu` — неверные вероятности |
| `optimizer` | правило обновления весов | `adam` — адаптивный шаг | `"sgd"` без настройки — медленнее и капризнее |
| `loss` | функция потерь | что минимизируем | `mse` для классификации — плохие градиенты |
| `metrics` | что показывать | `["accuracy"]` | метрика не влияет на обучение, только на вывод |
| `epochs` | число проходов | максимум, не цель | слишком много — переобучение и время |
| `callbacks` | хуки обучения | `EarlyStopping` и др. | без них не остановишься вовремя |
| `monitor` | за чем следить | `val_loss` | `loss` — остановка не работает |
| `patience` | сколько ждать | 5 эпох | 0 — остановка на шуме |
| `restore_best_weights` | вернуть лучшие веса | `True` | `False` — останутся последние, худшие |

<div class="callout callout--warn" markdown="1">
**Частая ловушка на экзамене.** Тебя спросят: «Что делает `input_shape=(X_train.shape[1],)`?» Правильный ответ: берёт **число признаков** (второй элемент формы), оборачивает в кортеж из одного числа; запятая внутри скобок обязательна, иначе это просто число. И «почему не `shape[0]`?» — потому что `shape[0]` — количество объектов, а не признаков.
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

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · найди и почини · 5 минут</span>

## Найди и почини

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

### 7.1. Вопросы, которые он задаст

Ответы короткие, но с точными терминами. Проговори вслух — на экзамене спрашивают именно формулировку.

**1. Что такое `random_state` и почему 42?**
Это зерно генератора случайных чисел. Оно фиксирует разбиение: при одном и том же зерне `train_test_split` каждый раз делит одинаково. 42 — просто популярное число, смысла в нём нет; важно, что оно одинаковое при повторных запусках.

**2. Почему `test_size=0.2`, а не 0.5?**
0.2 — компромисс: тест достаточно большой, чтобы оценка была устойчивой, и train достаточно большой, чтобы модель выучила закономерность. 0.5 отдаёт половину данных только на проверку — обучение просядет. Для маленьких датасетов используют кросс-валидацию, а не один split.

**3. Что делает `stratify=y` и что будет без него?**
Сохраняет доли классов: если в исходных данных 95% кошек и 5% собак, то и в train, и в test будет примерно так же. Без стратификации при дисбалансе в тест может не попасть ни одна собака, и recall по редкому классу станет нулём или неопределённостью.

**4. Чем `validation_data` отличается от `validation_split`?**
`validation_data=(X_val, y_val)` — ты сам отдал готовую валидационную выборку. `validation_split=0.2` — Keras сам отрежет 20% от **конца** train. Первый вариант честнее: ты контролируешь, что именно уходит на валидацию, и можешь стратифицировать.

**5. Что такое эпоха и что такое батч?**
Эпоха — один полный проход по всем обучающим объектам. Батч — порция объектов, по которой считается градиент за один шаг. Если 1000 объектов и батч 32, то в эпохе примерно 32 шага оптимизатора.

**6. Почему `loss="binary_crossentropy"`, а не `mse`?**
Выход — вероятность класса 1 (после `sigmoid`). `binary_crossentropy` — правильная функция правдоподобия для двух классов, её градиент сильнее штрафует уверенную ошибку. `mse` для вероятностей даёт более слабые и менее устойчивые градиенты.

**7. Почему на выходе `sigmoid`, а не `relu`?**
`relu` не ограничивает выход: могут получиться 3.7 или −2, а это не вероятность. `sigmoid` сжимает в `(0, 1)`, и `binary_crossentropy` ожидает именно такие значения.

**8. Что делает `EarlyStopping` и почему `monitor="val_loss"`, а не `loss`?**
Останавливает обучение, когда метрика перестала улучшаться `patience` эпох. Следить надо за `val_loss`: train loss почти всегда падает, даже когда модель уже переобучается. Остановка по train просто не наступит.

**9. Что вернёт `model.fit` и зачем `history`?**
Объект `History`; в `history.history` лежат списки `loss`, `val_loss`, `accuracy`, `val_accuracy` по эпохам. По ним строят кривые и выбирают, где модель начала переобучаться.

**10. Почему accuracy 0.95 может быть бесполезной?**
Если 95% объектов — кошки, модель «всегда кошка» даёт 95% accuracy и не находит ни одну собаку. При дисбалансе смотрят precision, recall, F1 и support, а не accuracy.

**11. Что такое support?**
Количество объектов каждого класса в выборке. По support понимают, сбалансирован ли датасет: отношение самого большого класса к самому маленькому больше 1:3 — уже дисбаланс.

**12. Что будет, если обучать на тесте?**
Тест перестанет быть независимым: модель подстроится под него, метрика станет завышенной, а на новых данных результат будет случайным. Тест открывают один раз — в самом конце.

<div class="check-list" markdown="1">
- `=` — присваивание, `==` — сравнение; `:` открывает блок или срез.
- `X` — матрица `(n, d)`, `y` — вектор `(n,)`; `shape[1]` — число признаков.
- `test_size=0.2` — доля; `random_state` — воспроизводимость; `stratify` — доли классов.
- `sigmoid` + `binary_crossentropy` — для вероятности; `relu` + `mse` — для регрессии.
- `EarlyStopping`: `monitor="val_loss"`, `mode="min"`, `patience`, `restore_best_weights=True`.
- Тест не трогаем до конца; при дисбалансе > 1:3 accuracy не показатель.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд каждую строку `train_test_split(..., stratify=y)` — что означает каждый аргумент и каждый символ.
2. **Баг:** найди ошибку в коде с `validation_split=0.2`, где `EarlyStopping` стоит с `monitor="accuracy"` и `mode="min"`.
3. **С нуля:** собери Keras-модель для бинарной классификации: `sigmoid` на выходе, `binary_crossentropy`, `EarlyStopping` по `val_loss`, `classification_report` в конце.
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
