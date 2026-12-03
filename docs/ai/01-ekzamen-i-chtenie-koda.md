---
title: Экзамен и чтение кода
description: Три уровня экзамена и протокол чтения незнакомого кода — вход, выход, ключевая операция, что изменится и где ошибка.
tags:
  - ai
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="ai-01" data-subtopic="ai-01" data-title="Экзамен и чтение кода" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="ai" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">ИИ · Экзамен и чтение кода · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Дальше весь курс тренирует один навык: посмотреть на незнакомый код и за полторы минуты сказать, что он делает. Здесь — устройство экзамена и протокол, по которому читается любой скрипт: от `train_test_split` до цикла с `backward()`. В конце три коротких кода для самодиагностики: если два из трёх не объясняются, возвращайся после уроков 2, 5 и 7.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- Уровень 3: дают код, 90 секунд, потом вопросы — что на входе, что на выходе, что делает ключевая строка.
- Уровень 4: тот же код с одной ошибкой — найти строку и назвать исправление.
- Уровень 5: 15 минут, чтобы написать такой код самому, без подсказок.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Экзамен и чтение кода





## 1. Три уровня — один навык

| Уровень | Что дают | Сколько времени | Что от тебя ждут |
|---|---|---|---|
| 3 | рабочий код из лекции или практики | 1,5 минуты на чтение, потом вопросы | объяснить словами, без терминов |
| 4 | тот же код с одной ошибкой | сколько нужно, чтобы найти | строку и исправление |
| 5 | только условие задачи | 15 минут | рабочий код и проверку |

Правило курса: каждый код, который показывали на лекции, практике или в домашке, попадает в банк в трёх видах. Ничего «из головы» — на экзамене будут те же схемы, что в уроках: `make_blobs` и `SVC`, `BaggingClassifier`, цикл с `backward()`, `Sequential` с `Dense`. Поэтому бессмысленно учить формулировки: надо один раз разобрать код до состояния «могу пересказать своими словами».

Два требования преподавателя важнее любого алгоритма:

> «Ребята, вы запомните, что когда вы будете на экзамене, то любое непонятное мне слово я потребую объяснения.»

> «Я не прошу рассуждения, я прошу результат.»

Первое значит: слово «маргин» без объяснения своими словами не считается ответом. Второе — что на вопрос «сколько параметров» нужен ответ «31», а не рассказ о том, как ты рассуждал. Оба требования звучат на разных занятиях, но работают на всех трёх уровнях.

<div class="callout callout--rule" markdown="1">
**Правило чтения.** Если не можешь назвать вход и выход — не читай дальше. Сначала ответь: что подаётся и что возвращается. Всё остальное — детали.
</div>

## 2. Протокол из четырёх вопросов

Чтение кода — не чтение сверху вниз. Это четыре вопроса, на которые отвечаешь в любом порядке, а потом собираешь ответ.

1. **Входы и выходы.** Что лежит в `X`, `y`, сколько признаков, что возвращает функция: число, массив меток, словарь, тензор.
2. **Ключевая операция.** Какая строка делает работу: `fit`, `predict`, `backward`, `compile`. Остальное — обвязка.
3. **Что изменится.** Что будет, если поменять число: `max_depth`, `n_estimators`, `hidden_layer_sizes`, `lr`. Любимый вопрос уровня 3, потому что заучить его нельзя.
4. **Где типичная ошибка.** У каждой схемы своя ловушка: проверка на трейне, признаки в разных единицах, не тот loss, незанулённый градиент.

Полезно размечать код на три блока: подготовка данных, модель, проверка. Тогда ответ звучит как «делим данные, учим дерево глубины 2, печатаем два score» — это уже половина ответа. Вторая половина — сказать, что именно проверяет второй score.

## 3. Диагностика: три кода

Прочитай каждый и ответь на вопросы, не запуская. Ответы скрыты.

### Код A — sklearn, дерево

```python
X, y = make_blobs(n_samples=200, centers=3, cluster_std=1.5, random_state=42)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0)
tree = DecisionTreeClassifier(max_depth=2).fit(X_tr, y_tr)
print(tree.score(X_tr, y_tr), tree.score(X_te, y_te))
```

1. Что на входе у дерева и что на выходе?
2. Что изменится при `max_depth=20`?
3. Зачем два `score`?

<details><summary>Ответ</summary><p>Вход — 200 точек с двумя признаками и тремя классами; выход — две accuracy: на обучении и на тесте. При глубине 20 дерево запомнит трейн: первый score дойдёт почти до 1, второй упадёт или не изменится. Два score нужны, чтобы увидеть разрыв между подгонкой и работой на новых данных.</p></details>

### Код B — sklearn, пайплайн

```python
pipe = Pipeline([("sc", StandardScaler()), ("svc", SVC(kernel="rbf"))])
pipe.fit(X_tr, y_tr)
print(pipe.predict(X_te[:3]))
```

1. Что делает `StandardScaler` внутри пайплайна?
2. Что вернёт `predict`?
3. Что изменится при `kernel="linear"`?

<details><summary>Ответ</summary><p>Скалер приводит признаки к одному масштабу и является частью модели, поэтому при <code>fit</code> он учится только на трейне. <code>predict</code> вернёт три метки класса для первых трёх тестовых точек. С линейным ядром граница станет прямой вместо кривой.</p></details>

### Код C — torch, градиент

```python
x = torch.tensor([10.0, 10.0], requires_grad=True)
loss = (x[0] - 5) ** 2 + (x[1] - 7) ** 2
loss.backward()
print(x.grad)
```

1. Что лежит в `x.grad` и почему?
2. Зачем `requires_grad=True`?
3. Что сделать, чтобы `x` дошёл до `(5, 7)`?

<details><summary>Ответ</summary><p>В <code>x.grad</code> производные по каждой координате: <code>2·(10−5) = 10</code> и <code>2·(10−7) = 6</code>, то есть <code>tensor([10., 6.])</code>. <code>requires_grad</code> включает запись графа, без него <code>backward()</code> нечего считать. Дальше шаг против градиента: <code>x -= lr * x.grad</code> под <code>torch.no_grad()</code> и обнуление <code>x.grad</code> перед следующим шагом.</p></details>

<div class="callout callout--warn" markdown="1">
**Как читать результат.** Объяснил все три — иди сразу к практике. Провалил A — уроки 2 и 4. Провалил B — урок 3. Провалил C — уроки 5 и 6.
</div>

## 4. Drill: 90 секунд на модель



## 5. Drill: одна ошибка



## 6. Drill: напиши с нуля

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
    Input(shape=(4,)),
    Dense(8, activation="relu"),
    Dense(1, activation="sigmoid"),
])
model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
history = model.fit(X_train, y_train, validation_split=0.2, epochs=50)
```

<div class="drill__qs" markdown="1">
1. Что на входе и что на выходе?
2. Сколько параметров в сети?
3. Почему на выходе сигмоида, а не линейная активация?
4. На что смотреть в `history`?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Вход — четыре числовых признака, выход — вероятность положительного класса. Параметров (4·8 + 8) + (8·1 + 1) = 41. Сигмоида нужна, потому что классов два и нужна вероятность от 0 до 1; для регрессии здесь была бы <code>linear</code>. В <code>history</code> две кривые потерь — train и val: если val пошла вверх, а train продолжает падать, это переобучение. <code>validation_split=0.2</code> отрезает пятую часть трейна на валидацию ещё до обучения.</p>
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
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0)
model = RandomForestClassifier(n_estimators=100, random_state=0)
model.fit(X_tr, y_tr)
print("accuracy:", model.score(X_tr, y_tr))
```

<div class="drill__qs" markdown="1">
Здесь одна ошибка. Найди строку и скажи, что в ней не так.
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Последняя строка: модель проверяется на тех же данных, на которых училась. Надо <code>model.score(X_te, y_te)</code>. На трейне случайный лес почти всегда даёт 0.95–1.0, и это число ничего не говорит о новых данных — на экзамене такой ответ считается неверным.</p>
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
Напиши функцию `probe(model, X, y, test_size=0.25, random_state=0)`, которая делит данные, обучает переданную модель и возвращает словарь с шестью ключами: `n_features`, `n_train`, `n_test`, `train_score`, `test_score`, `gap`. `gap` — это `train_score - test_score`. Модель должна видеть тест только на проверке.

Проверь на `DecisionTreeClassifier(max_depth=2)` и на `SVC(kernel="rbf")`.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>def probe(model, X, y, test_size=0.25, random_state=0):
    X_tr, X_te, y_tr, y_te = train_test_split(
        X, y, test_size=test_size, random_state=random_state
    )
    model.fit(X_tr, y_tr)
    train_score = model.score(X_tr, y_tr)
    test_score = model.score(X_te, y_te)
    return {
        "n_features": X.shape[1],
        "n_train": len(y_tr),
        "n_test": len(y_te),
        "train_score": train_score,
        "test_score": test_score,
        "gap": train_score - test_score,
    }
</code></pre>
<p>Чек-лист: <code>fit</code> только на трейне; <code>score</code> вызывается дважды и на разных наборах; <code>n_features</code> берётся из формы <code>X</code>, а не из числа строк; ключи названы ровно так; повторный вызов с тем же <code>random_state</code> даёт тот же результат.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="ai-01-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- Уровень 3 — объяснить, 4 — найти, 5 — написать. Один код в трёх видах.
- Первые два вопроса всегда: что на входе, что на выходе.
- «Что изменится» отвечается через параметр, а не через пересказ строк.
- У каждого метода своя ловушка: трейн вместо теста, нет масштабирования, не тот loss, незанулённый градиент.
- Термин без объяснения своими словами не принимается.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд код B из диагностики — пайплайн со скалером и SVC.
2. **Баг:** найди ошибку в коде, где `StandardScaler` обучен на всех `X` до `train_test_split`.
3. **С нуля:** напиши `probe` без подсказки и прогони на дереве и на `SVC`.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="ai-01-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
