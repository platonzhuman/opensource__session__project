---
title: Понижение размерности
description: Как из 64 признаков сделать две оси: случайные проекции, PCA, MDS, t-SNE и UMAP — и что именно теряется по дороге.
tags:
  - da
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="da-03" data-subtopic="da-03" data-title="Понижение размерности" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="da" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">Анализ данных · Понижение размерности · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Любой график — это проекция многомерных данных на две оси, и от выбора проекции зависит, увидишь ты структуру или кашу. Здесь разбирается вся цепочка методов: самая неправильная проекция двух произвольных координат, случайные проекции, PCA как оптимальный линейный метод, MDS, t-SNE и UMAP. На экзамене это объяснение «что делает `PCA(n_components=2)`» и поиск утечки при масштабировании. Третий уровень — собрать цепочку и показать, что кластеры действительно нашлись.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — `fit_transform` у PCA, `TSNE`, зачем `StandardScaler` перед ними.
- «Где ошибка?» — scaler или PCA обучены на всём датасете до разделения на train/test.
- «Напиши» — цепочку «масштабирование → PCA → t-SNE» и scatter с цветами по истинным меткам.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Понижение размерности





## 1. Сколько измерений ты видишь

Занятие начинается с вопроса, на который нет точного ответа: сколько измерений воспринимают органы чувств. Пять, плюс три по наклону, плюс два по звуку — получается минимум девять. Дальше аналогия переносится на данные: у изображения 8×8 уже 64 измерения, и нарисовать их напрямую нельзя.

> «вам необходимо будет построить какой-то график, который что-то объясняет»

Отсюда вся задача: из 64 чисел сделать два, но так, чтобы расстояния и группы не исчезли. В занятии работают с `digits` из sklearn — 1798 картинок 8×8, у каждой 64 пикселя и метка цифры.

## 2. Самая неправильная проекция

> «Ну, давайте пойдем самым простым и самым неправильным путем.»

Взять один пиксель по оси X, другой по оси Y и нарисовать точки. В занятии это третий и двадцать пятый пиксель.

> «Мы взяли просто две координаты. У нас было их 64… и в этих координатах отобразили наш дата-зен.»

Результат — «месиво»: десять классов цифр не распались на десять кучек, потому что две произвольные координаты не знают про остальные 62.

Случайные проекции делают то же самое, но честнее: оси — это случайные векторы коэффициентов, и координата точки считается скалярным произведением её вектора на этот вектор. Работает это благодаря теореме о том, что многомерное облако можно вложить в пространство меньшей размерности, почти сохранив попарные расстояния.

```python
from sklearn.random_projection import GaussianRandomProjection

rp = GaussianRandomProjection(n_components=2, random_state=42)
X_2d = rp.fit_transform(X)      # X: (1798, 64)
```

Важное слово — «почти»: расстояния искажаются, но не катастрофически. Проекция — это преобразование, поэтому в sklearn у неё всегда есть `fit` и `transform`.

## 3. PCA: разложить по направлению максимального разброса

> «Раз они разнесены сильнее всего, значит они сильнее всего друг на друга не похожи.»

Идея PCA: найти направление, вдоль которого точки разъехались максимально, поставить туда первую ось, затем вторую — перпендикулярно первой и снова по максимуму оставшегося разброса. Это линейная комбинация исходных признаков, а не выбор одного из них.

> «Для линейного, для линейных преобразований, для линейных проекций оптимальным считается метод главных компонентов.»

Отсюда и статус: среди всех линейных методов PCA — оптимум по сохранённой дисперсии. Но именно линейных: если структура в данных искривлена, никакая прямая её не развернёт.

```python
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

scaler = StandardScaler().fit(X_train)
X_train_s = scaler.transform(X_train)

pca = PCA(n_components=2)
X_train_2d = pca.fit_transform(X_train_s)
print(pca.explained_variance_ratio_.sum())   # сколько дисперсии осталось
```

Два правила, которые спрашивают. Первое: масштаб. Пиксели 0–16 и зарплата 100 000 несравнимы, поэтому перед PCA данные стандартизуют. Второе: `explained_variance_ratio_` показывает, какую долю разброса удержали две компоненты; если это 20%, график красивый, но описывает пятую часть данных.



## 4. MDS и многообразие

Многомерное шкалирование подходит иначе: ему не нужны координаты, только матрица расстояний. Первую точку ставят куда угодно, вторую — на известном расстоянии, дальше остальные двигают так, чтобы попарные расстояния на плоскости совпали с исходными.

> «Она квадратичная по числу точек, поэтому считаем долго.»

Это плата за точность: MDS честно сохраняет расстояния, но на больших данных превращается в квадратичную задачу.

Дальше — ключевое слово занятия. Данные лежат не на плоскости, а на многообразии:

> «Многообразие – это такой топологический объект, который характеризуется расстоянием между точками и их положением.»

Бытовая картинка: лист бумаги можно согнуть и помять, но расстояние «по листу» между двумя точками останется тем же. Задача методов ниже — развернуть этот лист обратно в плоскость, не разрывая соседства.

## 5. t-SNE и UMAP

t-SNE смотрит не на координаты, а на распределение расстояний до соседей. В исходном пространстве близость точки к соседям описывается гауссовым распределением, в двумерном — распределением с тяжёлыми хвостами (Стьюдента). Дальше положение точек подбирается так, чтобы два распределения совпали, то есть минимизируется KL-дивергенция между ними. Зачем тяжёлые хвосты: они позволяют далёким точкам разъехаться далеко, а не упираться в край картинки.

> «Похожие точки у нас будут ближе, а непохожие точки дальше друг от друга на этой двумерной площади.»

Цена: t-SNE не сохраняет глобальные расстояния. Расстояние между двумя облаками на картинке ничего не значит, важен только факт отдельности. И осей у него нет — подписать «компонента 1» нельзя.

UMAP решает другую проблему — неевклидовость. Оси могут быть в разных единицах, а пространство — искривлённым, и тогда «расстояние по прямой» врёт: близкие точки считаются по локальной геометрии, далёкие — по геодезической. В sklearn UMAP нет, его ставят отдельно.

```python
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE
# import umap  — ставится отдельно, в sklearn его нет

X_s = StandardScaler().fit_transform(X)
X_pca = PCA(n_components=30, random_state=42).fit_transform(X_s)
X_tsne = TSNE(n_components=2, random_state=42, perplexity=30).fit_transform(X_pca)
```

На практике цепочка такая: сначала PCA до 30–50 компонент (убрать шум и ускорить), потом t-SNE или UMAP до двух. Глазами проверяют одно — распались ли классы:

> «я могу, не посмотрев на датасет, я могу уже просто попробовать догадаться, сколько разных типов изображений в этом датасете есть»



## 6. Собери цепочку сам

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
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

scaler = StandardScaler().fit(X_train)
X_train_s = scaler.transform(X_train)

pca = PCA(n_components=2, random_state=42).fit(X_train_s)
X_2d = pca.transform(X_train_s)

print(X_train.shape, X_2d.shape)
print(pca.explained_variance_ratio_)
```

<div class="drill__qs" markdown="1">
1. Что на входе и что на выходе?
2. Почему перед PCA стоит `StandardScaler` и что будет, если его убрать?
3. Что означает `explained_variance_ratio_ = [0.15, 0.09]`?
4. Чем PCA отличается от случайной проекции?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Вход — матрица объектов на 64 признака, выход — те же объекты в двух координатах. Без масштабирования компоненты потянет признак с самым большим разбросом, и PCA будет описывать не структуру, а единицы измерения. Числа <code>[0.15, 0.09]</code> значат, что две оси удержали 24% дисперсии: картинка законная, но большая часть информации потеряна. Случайная проекция оси не оптимизирует, PCA выбирает направления с максимальным разбросом — это и есть его оптимальность среди линейных методов.</p>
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
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.model_selection import train_test_split

scaler = StandardScaler().fit(X)
X_s = scaler.transform(X)

X_train, X_test, y_train, y_test = train_test_split(
    X_s, y, test_size=0.2, random_state=42, stratify=y
)

pca = PCA(n_components=2).fit(X_train)
X_train_2d = pca.transform(X_train)
X_test_2d = pca.transform(X_test)
```

<div class="drill__qs" markdown="1">
Код запускается и даже даёт красивые картинки, но оценка на тесте завышена. Найди строку, из-за которой это происходит, и объясни механизм.
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Ошибка в <code>StandardScaler().fit(X)</code>: scaler обучен на всех данных, включая тестовую часть, поэтому среднее и стандартное отклонение теста попали в преобразование. Это утечка: тест косвенно участвовал в подготовке признаков, и метрика на нём перестаёт быть честной. Правильно — <code>StandardScaler().fit(X_train)</code>, а тест только <code>transform</code>. PCA здесь как раз сделан корректно: <code>fit</code> на train, <code>transform</code> на оба.</p>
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
Собери функцию `embed(X_train, X_test, y_train)`, которая:

1. масштабирует признаки, обучая scaler только на `X_train`;
2. сжимает данные PCA до 30 компонент и печатает суммарную объяснённую дисперсию;
3. строит двумерный t-SNE по train и рисует scatter с цветами по `y_train`;
4. возвращает двумерную матрицу и обученные `scaler`, `pca`.

Проверь на `digits`: форма `(n, 2)`, число цветов на графике равно числу классов, `scaler` не видел `X_test`.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>import matplotlib.pyplot as plt
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE

def embed(X_train, X_test, y_train):
    scaler = StandardScaler().fit(X_train)
    X_tr = scaler.transform(X_train)
    X_te = scaler.transform(X_test)

    pca = PCA(n_components=30, random_state=42).fit(X_tr)
    X_tr_p = pca.transform(X_tr)

    print("дисперсия:", pca.explained_variance_ratio_.sum())

    tsne = TSNE(n_components=2, random_state=42)
    Z = tsne.fit_transform(X_tr_p)

    plt.figure(figsize=(8, 6))
    plt.scatter(Z[:, 0], Z[:, 1], c=y_train, s=8, cmap="tab10")
    plt.axis("off")
    plt.show()

    return Z, scaler, pca
</code></pre>
<p>Чек-лист: <code>fit</code> scaler и PCA только на train; <code>transform</code> на тест — отдельно; t-SNE получает уже сжатые признаки, а не 64 исходных; <code>random_state</code> фиксирован, иначе картинка каждый раз новая; оси не подписаны — у t-SNE нет интерпретируемых координат; число цветов совпадает с числом классов.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="da-03-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- Случайные проекции почти сохраняют расстояния, PCA — оптимален среди линейных по дисперсии.
- Перед PCA и t-SNE данные масштабируют, иначе признак с большим разбросом задаёт всё.
- MDS работает по матрице расстояний и стоит O(n²) — на больших данных дорого.
- t-SNE сохраняет соседство, но не глобальные расстояния и не оси.
- UMAP нужен там, где оси в разных единицах или пространство неевклидово.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, почему `explained_variance_ratio_.sum() = 0.2` не мешает t-SNE найти кластеры.
2. **Баг:** найди ошибку в коде, где `PCA().fit(X)` вызван до `train_test_split`, а потом результаты сравнивают с обучением на тех же данных.
3. **С нуля:** возьми `digits`, построй четыре картинки — две произвольные координаты, случайная проекция, PCA, t-SNE — и напиши, на какой из них классы читаются и почему.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="da-03-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
