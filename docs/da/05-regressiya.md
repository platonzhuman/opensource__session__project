---
title: Регрессия
description: МНК и метод Крамера, R² как сравнение со средним, полиномиальные признаки, выбросы, Ridge и Lasso.
tags:
  - da
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="da-05" data-subtopic="da-05" data-title="Регрессия" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="da" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">Анализ данных · Регрессия · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Регрессия — это «предсказать число». Здесь ты разбираешь её с самого низа: функция потерь, нормальные уравнения, метод Крамера, потом R² и его база сравнения. Дальше — как парабола превращается в плоскость добавлением признака, что делает один выброс с прямой и зачем нужны Ridge и Lasso. На экзамене это объяснить `LinearRegression` и найти ошибку в ручном МНК. Третий уровень — самому собрать полиномиальную модель и выбрать степень по тесту.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — `fit`, `coef_`, `intercept_`, `score`, `PolynomialFeatures`.
- «Где ошибка?» — потерянный множитель в методе Крамера, R² на обучении, штраф без масштабирования.
- «Напиши» — МНК по формулам или подбор степени полинома с проверкой на тесте.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Регрессия





## 1. МНК: минимизировать сумму квадратов

> «Самый простой способ провести линию, вам необходимо минимизировать функцию потерь. Функция потерь у вас будет считаться по сумме квадратов расстояния до этой линии.»

Прямая задаётся двумя числами: `y = a·x + b`. Для каждой точки ошибка — вертикальное расстояние до прямой, функция потерь — сумма их квадратов. Квадраты берут по двум причинам: знак не мешает (иначе +5 и −5 взаимно уничтожатся), и большие промахи наказываются сильнее мелких.

> «По-хорошему вы, конечно, эти расстояния должны считать перпендикулярно линии, но обычно при расчетах делают все значительно проще и считают расстояние по у.»

Это важная честность: МНК минимизирует не геометрическое расстояние до прямой, а ошибку по `y`. Поэтому точка, уехавшая вверх или вниз, тянет прямую на себя сильнее, чем сдвиг вдоль неё.

В коде всё коротко:

```python
import numpy as np
from sklearn.linear_model import LinearRegression

x = np.linspace(0, 10, 5)
y = 5 * x + 3 + np.random.normal(0, 0.5, 5)

model = LinearRegression().fit(x.reshape(-1, 1), y)
print(model.coef_, model.intercept_)   # примерно [5.1] и 3.25
print(model.score(x.reshape(-1, 1), y))
```

`coef_` — наклон, `intercept_` — сдвиг. В занятии на пяти точках с шумом 0.5 получилось около 5.1 и 3.25 вместо истинных 5 и 3: шум никуда не делся, и это нормально.

## 2. Откуда берутся коэффициенты: метод Крамера

Приравниваем производные функции потерь к нулю — получаем систему из двух уравнений:

```text
a·Σx  + b·n   = Σy
a·Σx² + b·Σx  = Σxy
```

Дальше её можно решить через определители.

> «был такой математик, звали его Крама. И он сказал, для того, чтобы посчитать решение вот этой системы, надо посчитать определитель вот этой матрицы.»

```python
n = len(x)
Sx, Sy = x.sum(), y.sum()
Sx2, Sxy = (x ** 2).sum(), (x * y).sum()

D0 = n * Sx2 - Sx ** 2
a = (n * Sxy - Sx * Sy) / D0
b = (Sy * Sx2 - Sx * Sxy) / D0
```

Проверка ровно одна: эти `a` и `b` должны совпасть с `model.coef_` и `model.intercept_` с точностью до шума. Если не совпали — ищи арифметику, а не модель.



## 3. R²: сравнение с самым тупым прогнозом

База сравнения — модель «всегда отвечаю средним». Её R² равен нулю по определению. Всё, что лучше среднего, даёт плюс; всё, что хуже, — минус:

> «Если у вас модель предсказывает чуть хуже, чем эта x средняя, то r квадрат будет отрицательным. Если чуть лучше, то положительным.»

Формула: `R² = 1 − SS_res / SS_tot`, где `SS_res` — сумма квадратов остатков, `SS_tot` — сумма квадратов отклонений от среднего. Отсюда чтение числа: 0.66 значит «объяснили две трети разброса», а не «66% правильных ответов».

И ещё одно, что путают на экзамене: «линейная» относится к коэффициентам, а не к графику.

> «Линейная регрессия это любая регрессия, где у вас неизвестные коэффициенты А и Б входят сюда линейно.»

Поэтому `y = a·x² + b` — тоже линейная регрессия: коэффициенты входят в первой степени, а признак `x²` просто новый.

## 4. Полиномы и спрямляющее пространство

В практике 6 дерево не смогло разделить параболу прямой. Вместо того чтобы мучить модель, добавили третий признак:

> «Если вы не можете разделить в обычном пространстве ваши переменные, то вы используете так называемое спрямляющее пространство.»

Идея: в двумерном пространстве граница — парабола, а в трёхмерном, где по третьей оси отложен `x²`, та же граница становится плоскостью. Классификатору проще, потому что он умеет только плоскости.

```python
from sklearn.preprocessing import PolynomialFeatures

poly = PolynomialFeatures(degree=2, include_bias=False)
X_poly = poly.fit_transform(X)     # x, x²
print(poly.get_feature_names_out())
```

Обратная сторона — размерность растёт быстро: для двух признаков и степени 2 получается `x1, x2, x1², x1x2, x2²`. Чем больше признаков, тем проще модель, которая их разделит, и тем выше шанс переобучиться:

> «чем больше у вас размерность пространства, тем проще обычно модель, которую вы можете использовать для разделения.»

Поэтому степень — гиперпараметр, и проверять его надо на отложенных данных, а не по R² на обучении.

## 5. Выбросы, Ridge и Lasso

> «Если вы добавите один глобальный выброс, то у вас вот эта вот линия, она перестанет быть в линии.»

Первый способ борьбы — найти точку по интервалу и заменить:

```python
lo = y.mean() - 2 * y.std()
hi = y.mean() + 2 * y.std()
outliers = (y < lo) | (y > hi)
y_clean = y.copy()
y_clean[outliers] = y.mean()
```

> «Это первый и самый неправильный подход, но его часто очень используют.»

Почему неправильный: мы правим данные, а не модель, и среднее само сдвинуто выбросом. Второй способ — изменить функцию потерь, добавив штраф за большие коэффициенты. Это регуляризация.

Ridge добавляет сумму квадратов коэффициентов (L2): наклон уменьшается, но не обнуляется. Lasso добавляет сумму модулей (L1): часть коэффициентов становится ровно нулём, и признак выпадает из модели. Рычаг — `alpha`: в занятии перебирали 0.1, 1, 10, 100 и смотрели, как прямая сначала прижимается, а потом становится почти горизонтальной.

```python
from sklearn.linear_model import Ridge, Lasso

ridge = Ridge(alpha=10.0).fit(X, y)
lasso = Lasso(alpha=1.0).fit(X, y)
print(ridge.coef_, lasso.coef_)
```

Смысл штрафа простой: он не даёт коэффициентам раздуваться, чтобы подогнать каждую точку. Это лекарство от переобучения, а не от плохих данных.



## 6. Подбери степень сам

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
from sklearn.linear_model import LinearRegression

X = x.reshape(-1, 1)

model = LinearRegression().fit(X, y)
print(model.coef_, model.intercept_)
print(model.score(X, y))

y_pred = model.predict(X)
```

<div class="drill__qs" markdown="1">
1. Что минимизирует `fit` и какие два числа он находит?
2. Что показывает `score` и почему это не «точность»?
3. Может ли `score` быть отрицательным и когда?
4. Что случится с `coef_`, если в `y` добавить один большой выброс?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p><code>fit</code> минимизирует сумму квадратов вертикальных отклонений и находит наклон <code>coef_</code> и сдвиг <code>intercept_</code>. <code>score</code> возвращает R² — долю разброса, объяснённую моделью, относительно предсказания средним; это не accuracy, потому что задача регрессионная. Отрицательным R² бывает, когда модель хуже константы — среднего. Один глобальный выброс тянет прямую на себя: наклон и сдвиг уезжают, линия перестаёт быть линией.</p>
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
n = len(x)
Sx, Sy = x.sum(), y.sum()
Sx2, Sxy = (x ** 2).sum(), (x * y).sum()

D0 = n * Sx2 - Sx ** 2
a = (Sxy - Sx * Sy) / D0
b = (Sy * Sx2 - Sx * Sxy) / D0

print(a, b)
```

<div class="drill__qs" markdown="1">
Код считается без ошибок, но наклон не совпадает с `LinearRegression` — расхождение тем больше, чем больше точек. Одна ошибка. Найди её и назови правильный числитель.
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>В числителе для <code>a</code> потерян множитель <code>n</code> у первого слагаемого. По правилу Крамера определитель числителя — <code>n·Σxy − Σx·Σy</code>, а в коде стоит <code>Σxy − Σx·Σy</code>. При <code>n = 5</code> наклон отличается примерно в пять раз, и чем больше точек, тем хуже. Правильно: <code>a = (n * Sxy - Sx * Sy) / D0</code>. Свободный член <code>b</code> записан верно — проверять надо оба, но ошибка ровно одна.</p>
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
Напиши `best_poly(X, y, degrees=(1, 2, 3, 5))`:

1. делит данные на train/test;
2. для каждой степени строит `PolynomialFeatures`, обучает `LinearRegression`;
3. возвращает словарь `{degree: (r2_train, r2_test)}` и лучшую степень по тесту.

Проверь на `y = sin(x) + шум`, `x` от −3 до 3. Ожидание: `r2_train` растёт монотонно, `r2_test` на степени 5 падает. Объясни, почему.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression

def best_poly(X, y, degrees=(1, 2, 3, 5)):
    X_tr, X_te, y_tr, y_te = train_test_split(
        X, y, test_size=0.3, random_state=0
    )
    report = {}
    for d in degrees:
        poly = PolynomialFeatures(degree=d, include_bias=False)
        Xtr_p = poly.fit_transform(X_tr)
        Xte_p = poly.transform(X_te)

        model = LinearRegression().fit(Xtr_p, y_tr)
        report[d] = (model.score(Xtr_p, y_tr),
                     model.score(Xte_p, y_te))

    best = max(report, key=lambda d: report[d][1])
    return report, best
</code></pre>
<p>Чек-лист: <code>fit_transform</code> на train, <code>transform</code> на test; R² считается на обоих наборах; лучшая степень выбирается по тесту, а не по обучению; при степени 5 train почти 1.0, а test падает — это переобучение; если падает и train, дело в недообучении или в данных.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="da-05-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- МНК минимизирует сумму квадратов отклонений по `y`; нормальные уравнения дают систему на `a` и `b`.
- R² = 0 у предсказания средним, отрицательный — хуже среднего.
- «Линейная» — про коэффициенты: `y = a·x² + b` линейна.
- Один выброс ломает прямую; замена по интервалу — грубый, но частый приём.
- Ridge (L2) сжимает коэффициенты, Lasso (L1) обнуляет; `alpha` перебирают по порядку.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, почему R² на обучении 0.999 при степени 15 и десяти точках — плохая новость.
2. **Баг:** найди ошибку в коде, где `b` считается как `(Sy * Sx2 - Sx * Sxy) / Sx2` — без `D0` в знаменателе.
3. **С нуля:** реализуй `ols_cramer(x, y)` и сравни с `LinearRegression`; затем добавь в `y` выброс и покажи, как изменятся `a` и `b` до и после замены выброса.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="da-05-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
