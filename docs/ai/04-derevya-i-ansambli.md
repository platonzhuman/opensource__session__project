---
title: Деревья и ансамбли
description: Bagging, random forest, stacking и AdaBoost — как из слабых экспертов собрать сильного и где в этой схеме прячется утечка.
tags:
  - ai
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="ai-04" data-subtopic="ai-04" data-title="Деревья и ансамбли" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="ai" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">ИИ · Деревья и ансамбли · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Одно дерево — это один эксперт: быстро, понятно и склонно к переобучению. Ансамбли — способ собрать из нескольких схем одну и не потерять качество. Здесь ты разберёшь четыре семейства — bagging, random forest, stacking и boosting — и научишься отличать голосование от усреднения. На экзамене это выглядит так: объяснить `BaggingClassifier`, найти утечку в стекинге, собрать случайный лес.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — `BaggingClassifier` с глубиной 2 и `n_estimators=10`.
- «Где ошибка?» — мета-признаки для стекинга посчитаны на всех данных до разделения.
- «Напиши» — сравни одиночное дерево, bagging и random forest на одном split.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Деревья и ансамбли





## 1. Дом за триста миллионов и государственная экспертиза

Заказчик приносит проект дома. Стопка бумаг толщиной в полтора метра, стоимость — триста миллионов. Нужно решить, годится проект или нет. Можно собрать экспертов: дядя Вася, который всю жизнь был сварщиком, тётя Катя с дипломом архитектурного, дядя Петя по электрике, дядя Вова на Камазе.

Первая мысль — устроить государственную экспертизу: если хоть один сказал «плохо», проект идёт в мусор.

> «Если хоть один из них сказал плохой проект, проект идет в топку, ребята.»

Так работать нельзя. Один сварщик, которому не понравился фасад, обнулит мнение архитектора. Поэтому экспертов не фильтруют, а **голосуют**: решение принимает большинство.

> «Поэтому мы будем просто голосовать. Большинством будем решать.»

Отсюда два правила, которые надо помнить дословно:

- категориальная переменная — **голосование**;
- числовая — **усреднение** (для регрессии складываем числа и делим).

И ещё одно: экспертов берут нечётное число, иначе при равенстве голосов решение не определено.

## 2. Почему эксперты должны быть разными

Собрали пятерых, а они все закончили один и тот же архитектурный вуз и учились у одной тёти Оли. Тогда они ошибаются одинаково:

> «у вас будут у всех одинаковые ошибки. Те же самые, что и у меня. Поэтому я вам говорю, не верьте мне, сами проверяйте.»

Ансамбль выигрывает не за счёт количества, а за счёт независимости ошибок. Если пять моделей повторяют одну и ту же ошибку, голосование только увереннее её подтвердит. Поэтому экспертов обучают на разных данных и на разных признаках — и только потом объединяют.

## 3. Bagging: случайная выборка из датасета

> «Сэмплирование в машинном обучении — это случайная выборка из датасета.»

Делят не строки между экспертами, а датасет на пересекающиеся куски: каждый эксперт получает случайные 75% строк. Пересечение при этом около 50% — то есть модели всё равно видят половину одних и тех же примеров. В этом и недостаток:

> «Недостаток бэппинга заключается в том, что они все равно получаются зависимыми.»

Если данных мало, делить датасет нельзя — эксперт, которому досталось десять домов, ничему не научится. Поэтому строки не режут, а сэмплируют с возвращением.

```python
from sklearn.ensemble import BaggingClassifier
from sklearn.tree import DecisionTreeClassifier

bag = BaggingClassifier(
    estimator=DecisionTreeClassifier(max_depth=2),
    n_estimators=10,
    random_state=0,
)
bag.fit(X_train, y_train)
print(bag.score(X_test, y_test))
```

Здесь два параметра: глубина базового дерева и число экспертов. Глубина 2 означает, что каждое дерево выбирает два признака и режет по ним, — эксперт слабый, зато их десять. На практике score у bagging получается примерно такой же, как у одного дерева той же глубины: принцип обучения не изменился, модели остались коррелированными.

## 4. Random forest: bagging плюс случайные признаки

Чтобы разорвать корреляцию, каждому эксперту дают не все признаки, а случайный процент. Один смотрит на канализацию и вентиляцию, второй — на фундамент и крышу, третий — на вентиляцию и крышу.

> «Барьер у нас будет оптимальный, а переменную мы будем выбирать случайным образом.»

Это random subspaces. Вместе с bagging они дают случайный лес:

> «Будете делать бэкинг, берите random forest.»

Почему: обычное дерево на каждом сплите жадно выбирает самый сильный признак, поэтому все деревья получаются похожими. Если признак для сплита выбирается случайно из подмножества, деревья становятся разными — и их ошибки перестают совпадать.

```python
from sklearn.ensemble import RandomForestClassifier

rf = RandomForestClassifier(
    max_depth=2,
    n_estimators=10,
    random_state=0,
)
rf.fit(X_train, y_train)
print(rf.score(X_test, y_test))
```

В записи лес обсуждали с одним главным параметром — максимальной глубиной эксперта, плюс число деревьев. Score на тех же данных обычно чуть выше bagging, потому что признаки уже разные. На экзамене важно сказать не «лес лучше», а **почему**: bagging сэмплирует строки, лес добавляет к этому сэмплирование признаков на каждом сплите.

## 5. Стекинг: эксперт, который учится, кого слушать

Голосование считает всех экспертов одинаково компетентными:

> «Мы считаем, что у нас все эксперты одинаково экспертные. А это не всегда так.»

Стекинг это исправляет. Сначала обучают несколько базовых моделей. Потом на их предсказаниях обучают ещё одну модель — мета-эксперта, который решает, чьему мнению верить. В записи его называют дядей Илоном: школу закончил только четыре класса, но умеет одно — смотреть, кто чаще прав.

Схема двухэтапная:

1. базовые модели дают прогнозы;
2. финальная модель учится на этих прогнозах и настоящих метках.

Проверка на занятии простая: одному дереву поднимают глубину до 5, и мета-эксперт начинает слушать именно его. Значит, схема работает — она перераспределяет доверие, а не просто усредняет.

```python
from sklearn.ensemble import StackingClassifier

stack = StackingClassifier(
    estimators=[
        ("tree", DecisionTreeClassifier(max_depth=2)),
        ("tree5", DecisionTreeClassifier(max_depth=5)),
        ("knn", KNeighborsClassifier()),
    ],
    final_estimator=DecisionTreeClassifier(max_depth=1),
)
stack.fit(X_train, y_train)
print(stack.score(X_test, y_test))
```

Важно: мета-признаки нельзя считать на тех же строках, на которых потом проверяется мета-модель. Иначе базовые модели уже видели ответы, и оценка завышена. В sklearn это делает `StackingClassifier` через кросс-валидацию; если собирать руками — сначала split, потом `fit` базовых на трейне и `predict` для обеих частей.

## 6. Бустинг: эксперты идут по цепочке

В bagging и random forest эксперты работают параллельно и независимо. В бустинге — последовательно, и каждый следующий видит ошибки предыдущего:

> «Каждый последующий эксперт пытается исправить ошибки предыдущего.»

AdaBoost обучает слабые модели по очереди; каждая следующая получает больший вес на тех объектах, где предыдущая ошиблась. База — «решающий пень», дерево глубины 1. Этапов обычно от 10 до 100.

```python
from sklearn.ensemble import AdaBoostClassifier
from sklearn.tree import DecisionTreeClassifier

boost = AdaBoostClassifier(
    estimator=DecisionTreeClassifier(max_depth=1),
    n_estimators=50,
    random_state=0,
)
boost.fit(X_train, y_train)
print(boost.score(X_test, y_test))
```

Цепочка — одновременно сила и слабость: если одно звено выдало мусор, следующие будут исправлять именно этот мусор. Ещё одна деталь — `random_state`: он показывает, в каком месте генератора случайных чисел начинается перемешивание, поэтому без него результаты у всех разные.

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
bag = BaggingClassifier(
    estimator=DecisionTreeClassifier(max_depth=2),
    n_estimators=10,
    random_state=0,
)
bag.fit(X_train, y_train)
print(bag.score(X_test, y_test))
```

<div class="drill__qs" markdown="1">
1. Что на входе и что на выходе?
2. Что означают глубина 2 и `n_estimators=10`?
3. Почему score может почти не отличаться от одного дерева?
4. Что изменится, если поставить `n_estimators=100`?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Вход — матрица признаков и метки, выход — accuracy на тесте. Глубина 2 ограничивает каждого эксперта двумя уровнями, десять — число таких экспертов на разных подвыборках. Score близок к одиночному дереву, потому что bagging не меняет принцип обучения и модели остаются зависимыми. С сотней деревьев качество обычно чуть растёт, но время обучения увеличивается линейно; после некоторого числа прирост исчезает.</p>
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
base = [
    DecisionTreeClassifier(max_depth=2),
    KNeighborsClassifier(),
    LogisticRegression(max_iter=1000),
]

meta_X = np.column_stack([m.fit(X, y).predict(X) for m in base])
meta_X_train, meta_X_test, y_train, y_test = train_test_split(
    meta_X, y, test_size=0.25, random_state=0
)

meta = LogisticRegression().fit(meta_X_train, y_train)
print(meta.score(meta_X_test, y_test))
```

<div class="drill__qs" markdown="1">
Одна ошибка, но она делает всю оценку бессмысленной. Где она?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Базовые модели обучаются на всех <code>X</code>, включая те строки, которые потом попадают в <code>meta_X_test</code>. Их предсказания для этих строк — фактически подсмотренные ответы, поэтому мета-модель проверяется на утечке. Исправление: сначала <code>train_test_split</code>, потом <code>fit</code> базовых только на трейне и <code>predict</code> для трейна и теста отдельно; либо использовать <code>StackingClassifier</code>, который делает это через кросс-валидацию.</p>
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
На одном и том же split обучи три модели — `DecisionTreeClassifier(max_depth=2)`, `BaggingClassifier` с таким же деревом и 10 экспертами, `RandomForestClassifier(max_depth=2, n_estimators=10)` — и верни словарь с их accuracy на тесте. Данные раздели один раз, `random_state=0` везде.

Дополнительно: напиши одним предложением, какая модель лучше и за счёт чего.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>def compare_ensembles(X, y, test_size=0.25, random_state=0):
    X_tr, X_te, y_tr, y_te = train_test_split(
        X, y, test_size=test_size, random_state=random_state
    )
    models = {
        "tree": DecisionTreeClassifier(max_depth=2, random_state=random_state),
        "bagging": BaggingClassifier(
            estimator=DecisionTreeClassifier(max_depth=2),
            n_estimators=10,
            random_state=random_state,
        ),
        "forest": RandomForestClassifier(
            max_depth=2,
            n_estimators=10,
            random_state=random_state,
        ),
    }
    scores = {}
    for name, model in models.items():
        model.fit(X_tr, y_tr)
        scores[name] = model.score(X_te, y_te)
    return scores
</code></pre>
<p>Чек-лист: split один раз и до обучения; у всех моделей одинаковая глубина; число экспертов одинаковое; <code>random_state</code> зафиксирован; возвращаются три ключа; в выводе сказано, что лес выигрывает за счёт случайных признаков, а bagging — нет.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="ai-04-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- Ансамбль — объединение нескольких схем; для категорий голосование, для чисел усреднение.
- Эксперты должны быть независимыми: одинаковые ошибки ансамбль не исправляет.
- Bagging сэмплирует строки; random forest добавляет случайные признаки на сплитах.
- Стекинг — два этапа: мета-модель учится на предсказаниях базовых, а не на исходных признаках.
- AdaBoost идёт по цепочке и исправляет ошибки предыдущей модели; база — пень глубины 1.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, чем bagging отличается от random forest и почему второе обычно лучше.
2. **Баг:** найди утечку в стекинге, где базовые модели обучались на всём датасете до `train_test_split`.
3. **С нуля:** собери сравнение дерева, bagging и леса на своих данных и пришли три score.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="ai-04-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
