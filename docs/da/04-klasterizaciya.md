---
title: Кластеризация
description: DBSCAN, силуэт, гауссовы смеси и EM, BIC, иерархические методы — и почему у любого алгоритма есть рычажок.
tags:
  - da
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="da-04" data-subtopic="da-04" data-title="Кластеризация" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="da" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">Анализ данных · Кластеризация · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Кластеризация — это единственная тема курса, где нет правильного ответа: разметки нет, а «хорошо» определяется выбранным критерием. Поэтому на экзамене спрашивают не «сколько кластеров», а «почему столько» и «какой гиперпараметр ты крутил». Здесь три семейства методов, DBSCAN с его эпсилоном, силуэт и его предел, гауссовы смеси с EM и BIC, плюс иерархические методы. Третий уровень — посчитать силуэт руками.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — `DBSCAN(eps=...).fit_predict`, `GaussianMixture(n_components=k).fit`, `silhouette_score`.
- «Где ошибка?» — гиперпараметр подобран по train без сравнения, `best_bic = 0`, шум DBSCAN принят за кластер.
- «Напиши» — подбор `eps` по силуэту или силуэт с нуля по матрице расстояний.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Кластеризация





## 1. Три семейства и один рычажок

Все методы кластеризации делятся на три группы. Метрические работают с расстояниями:

> «Метрические методы включают в себя понятие расстояния. То есть для того, чтобы кластеризовать точки, вам необязательно знать их координаты. Достаточно знать между ними расстояние.»

Модельные предполагают, что данные — смесь распределений. Иерархические строят дерево вложенных разбиений.

У каждого семейства свой характер. Метрические ломаются от шума, модельные — нет:

> «У модельных методов есть одно большое преимущество. Они всегда работают в шумах. То есть для них шум — это нормальное состояние.»

Зато модельные ограничены заложенной формой: заложил сферы — найдёт сферы, заложил подковы — найдёт подковы. Метрические гибче по форме, но требуют чистоты.

И главное, что надо помнить про любой алгоритм:

> «То есть всегда есть какой-то рычажок, который вы должны подкручивать.»

У DBSCAN это `eps`, у гауссовой смеси — число компонент, у иерархических — число кластеров. Нет кластеризации без гиперпараметра, и результат меняется от него целиком.

## 2. DBSCAN: кластер — это связность

Идея простая: точки принадлежат одному кластеру, если между ними можно пройти ломаной, у которой каждый отрезок короче `eps`.

```python
from sklearn.cluster import DBSCAN

db = DBSCAN(eps=0.5, min_samples=5)
labels = db.fit_predict(X)        # сразу fit и predict
print(len(set(labels)))           # -1 — это шум, а не кластер
```

Важная деталь, на которой валятся: `fit_predict` — не то же самое, что `fit` плюс `predict`. У DBSCAN нет отдельной стадии предсказания для новых точек, он размечает то, что видит. И метка `-1` — это шум: если считать `len(set(labels))`, шум попадёт в счёт как отдельная группа.

Вторая деталь — чувствительность. В практике 5 к хорошим кластерам добавили тысячу случайных точек, и разделение рассыпалось: при том же `eps` всё слиплось в один комок. Метрический метод не умеет игнорировать фон.



## 3. Силуэт: насколько точка ближе к своим

Силуэт отвечает на вопрос «правильно ли точка попала в свой кластер». Для каждой точки считают `a` — среднее расстояние до своих — и `b` — среднее расстояние до ближайшего чужого кластера. Дальше `s = (b − a) / max(a, b)`. Около единицы — точка сидит глубоко в своём облаке, около нуля — на границе, отрицательное — попала не туда.

Среднее по всем точкам и есть `silhouette_score`. Метрика внутренняя: разметка не нужна, поэтому ею и подбирают `eps` и число кластеров.

Но у неё есть допущение, о котором преподаватель говорит прямо: кластер должен помещаться в шар.

```python
from sklearn.metrics import silhouette_score
print(silhouette_score(X, labels))
```

На `make_blobs` силуэт работает отлично, на «лунах» — плохо: два серпа не описываются сферами, и метрика предпочитает разрезать их неправильно. Отсюда вывод практики 5: разные алгоритмы на данных разной формы дают разные результаты, и «лучший силуэт» не всегда лучшая кластеризация.

## 4. Гауссовы смеси, EM и BIC

Модельный подход: считаем, что облако точек — это смесь нескольких многомерных гауссов, у каждого свой центр и своя матрица ковариации. Задача — найти параметры.

> «expectation, это как раз то, как вы предполагаете… А maximization, это у вас как раз поиск вот этих вот коэффициентов.»

Цикл EM: задали центры → посчитали, к какому компоненту относится каждая точка → пересчитали параметры по этим вероятностям → снова. На выходе, в отличие от DBSCAN, у каждой точки есть вероятность принадлежности каждому кластеру, а не жёсткая метка.

Число компонент — гиперпараметр, и выбирают его не по силуэту, а по информационному критерию. Логика такая: правдоподобие модели растёт с числом гауссов всегда — если гауссов столько же, сколько точек, правдоподобие идеально. Поэтому к правдоподобию добавляют штраф за число параметров; это и есть BIC.

> «Не надо множить сущности.»

```python
import numpy as np
from sklearn.mixture import GaussianMixture

best_bic, best_k = np.inf, None
for k in range(1, 11):
    gm = GaussianMixture(n_components=k, random_state=42).fit(X)
    bic = gm.bic(X)
    if bic < best_bic:
        best_bic, best_k = bic, k
print(best_k, best_bic)
```

Абсолютное значение BIC не интерпретируется — сравнивают только варианты между собой, минимум лучше. Знак при этом может быть любым, поэтому начальное значение берут `np.inf`, а не ноль.



## 5. Иерархические: чуть-чуть сдвинул — чуть-чуть изменилось

У метрических и модельных методов общий недостаток: результат скачет от гиперпараметра.

> «Чуть-чуть сдвинули эпсилон, у вас полностью развалилась кластеризация.»

Иерархические устроены иначе. Агломеративный вариант начинает с того, что каждая точка — свой кластер, и последовательно сливает два самых близких. Дивизивный идёт сверху: один кластер делится на два, потом самый большой делится снова. Результат — дерево, и, разрезав его на разной высоте, получаешь разное число групп.

> «Основа иерархических методов составляет принцип. Если мы чуть-чуть двинем гиперпараметр, у нас все должно измениться чуть-чуть.»

Это и есть их ценность: разбиение на 3 и на 4 кластера похожи, а не противоречат друг другу. Плата — скорость и жадность: решение, принятое на шаге, не пересматривается.

```python
from sklearn.cluster import AgglomerativeClustering

agg = AgglomerativeClustering(n_clusters=3, linkage="ward")
labels = agg.fit_predict(X)
```

Отдельно в записи упоминается гибрид GMM и DBSCAN (в конспекте — «ГМСДБ»): сначала смесь, потом склейка компонент по уровню значимости. Гиперпараметр у него зашит, зато на «лунах» он разделил то, с чем обычная смесь не справилась. Стоит это временем вычисления.

## 6. Силуэт руками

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
from sklearn.cluster import DBSCAN
from sklearn.metrics import silhouette_score

for eps in [0.2, 0.3, 0.5, 0.8]:
    labels = DBSCAN(eps=eps, min_samples=5).fit_predict(X)
    n_clusters = len(set(labels)) - (1 if -1 in labels else 0)
    score = silhouette_score(X, labels) if n_clusters > 1 else None
    print(eps, n_clusters, score)
```

<div class="drill__qs" markdown="1">
1. Что делает цикл и почему `eps` перебирается, а не задаётся?
2. Зачем вычитать единицу при подсчёте кластеров?
3. Что произойдёт при `eps` слишком маленьком и слишком большом?
4. Почему силуэт нельзя считать, когда кластер один?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Цикл подбирает гиперпараметр по внутренней метрике: <code>eps</code> — радиус связности, от него зависит всё. Единица вычитается, потому что <code>-1</code> — метка шума, а не кластер. Маленький <code>eps</code> даёт сотни микро-групп и горы шума, большой — один кластер, куда слиплось всё. Силуэт при одном кластере не определён: нет «чужих», с которыми сравнивать, поэтому <code>silhouette_score</code> требует минимум два.</p>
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
best_bic, best_k = 0, None

for k in range(1, 11):
    gm = GaussianMixture(n_components=k, random_state=42)
    gm.fit(X)
    bic = gm.bic(X)
    if bic < best_bic:
        best_bic, best_k = bic, k

print("лучшее k:", best_k)
```

<div class="drill__qs" markdown="1">
Код печатает `лучшее k: None`, хотя данные нормальные и модель считается без ошибок. Найди строку и объясни, почему условие никогда не срабатывает.
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p>Ошибка в инициализации: <code>best_bic = 0</code>. BIC на непрерывных данных — большое положительное число (штраф и логарифм правдоподобия дают тысячи), поэтому ни один вариант не оказывается меньше нуля и <code>best_k</code> остаётся <code>None</code>. Правильно — <code>best_bic = np.inf</code>: тогда первый же посчитанный BIC становится текущим минимумом. Инициализация нулём — классическая ловушка: ноль не «пусто», а вполне конкретное число.</p>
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
Напиши `my_silhouette(X, labels)` без sklearn: для каждой точки посчитай `a` и `b` по евклидову расстоянию и верни среднее `s = (b − a) / max(a, b)`. Точки с меткой `-1` (шум) пропускай. Если кластер один — верни `None`.

Проверь на `make_blobs(n_samples=300, centers=3, cluster_std=0.5)` с метками из `GaussianMixture(n_components=3)` и сравни с `silhouette_score`. Разница должна быть меньше 0.01. Отдельно проверь на метках DBSCAN: `silhouette_score` считает `-1` полноценным кластером, поэтому сравнивать надо на отфильтрованных точках.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>import numpy as np

def my_silhouette(X, labels):
    labels = np.asarray(labels)
    mask = labels != -1
    X, labels = X[mask], labels[mask]
    uniq = np.unique(labels)
    if len(uniq) &lt; 2:
        return None

    D = np.sqrt(((X[:, None, :] - X[None, :, :]) ** 2).sum(-1))

    scores = []
    for i in range(len(X)):
        own = labels == labels[i]
        own[i] = False
        a = D[i, own].mean()

        b = min(D[i, labels == c].mean() for c in uniq if c != labels[i])
        scores.append((b - a) / max(a, b))

    return float(np.mean(scores))
</code></pre>
<p>Чек-лист: своя точка исключена из <code>a</code>; <code>b</code> — минимум по чужим кластерам, а не среднее по всем; шум <code>-1</code> выброшен до расчёта; деление на <code>max(a, b)</code>, а не на <code>a</code>; при одном кластере возвращается <code>None</code>, а не ноль; на метках GMM результат совпадает с <code>silhouette_score</code>. Для DBSCAN помни: sklearn по умолчанию считает <code>-1</code> отдельным кластером, поэтому либо фильтруй шум, либо не удивляйся расхождению.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="da-04-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- Три семейства: метрические, модельные, иерархические; гиперпараметр есть у любой кластеризации.
- DBSCAN: `fit_predict`, `-1` — шум, и он ломается от фонового шума.
- Силуэт предполагает шарообразные кластеры и не годится для «лун».
- Число компонент GMM выбирают по минимуму BIC, а не по максимуму силуэта.
- Иерархические методы устойчивы: сдвиг гиперпараметра меняет разбиение плавно.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, почему силуэт на «лунах» выбирает неправильное разбиение.
2. **Баг:** найди ошибку в коде, где `n_clusters = len(set(labels))` без вычета шума, и объясни, что напечатается.
3. **С нуля:** на `make_moons(noise=0.1)` прогони DBSCAN, GMM и AgglomerativeClustering, для каждого подбери гиперпараметр и покажи три картинки с числом кластеров и силуэтом.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="da-04-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
