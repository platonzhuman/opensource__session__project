---
title: Экзаменационный практикум
description: Полный mock-экзамен по курсу — 8 объяснений за 90 секунд, 6 багов и 4 задачи с нуля с эталонами и чек-листами.
tags:
  - da
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="da-14" data-subtopic="da-14" data-title="Экзаменационный практикум" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="da" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">Анализ данных · Экзаменационный практикум · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Это не урок с новой теорией, а репетиция экзамена. Восемь карточек на «объясни за 90 секунд», шесть — на «найди ошибку», четыре задачи на 15 минут. Коды взяты из уроков 8–13, ни одного нового. Проходи по таймеру, не подглядывая: смысл в том, чтобы узнать, где ты поплывёшь, до экзамена, а не на нём.
</div>

<div class="exam-box" markdown="1">
**Как устроен практикум**

- **Блок 1** — 8 карточек, по 90 секунд: назвать вход, выход, ключевую операцию и что изменится при правке.
- **Блок 2** — 6 карточек: одна ошибка в каждой, найти строку и назвать исправление.
- **Блок 3** — 4 задачи по 15 минут: код с нуля, проверка по чек-листу.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# Экзаменационный практикум





## 1. Блок «объясни» — 8 карточек

Правило блока: 90 секунд на карточку, говорить вслух. Если запнулся на «что на выходе» — карточка не сдана.

> «Не бойтесь ошибаться, ребята. Не ошибается только тот, кто ничего не делает».



## 2. Блок «найди ошибку» — 6 карточек

В каждой ровно одна ошибка. Формулируй ответ как «строка N, потому что…, исправить на…».



## 3. Блок «напиши» — 4 задачи

По 15 минут. Эталон — в скрытом блоке, но сначала пиши сам: подглядывание обнуляет тренировку.



## 4. Как сдавать

Три привычки, которые дают балл на устной части.

> «вы можете только отвергнуть нулевую или не отвергнуть нулевую».

1. **Начинай с входов и выходов.** «На входе ряд из 200 точек, на выходе — 60 прогнозов». Это сразу снимает половину вопросов.
2. **Называй гипотезу, а не только число.** «Нулевая — единичный корень», «нулевая — доли равны». Без гипотезы p-value бессмысленно.
3. **Говори, что изменится.** «Если убрать дифференцирование, прогноз выйдет на среднее». Это отличает понимание от заучивания.

## 5. Время и самопроверка

Полный прогон — около 85 минут: 12 на объяснения, 12 на баги, 60 на четыре задачи. Тренируйся с запасом: если карточка не сдалась за 90 секунд, помечай её и иди дальше, возвращайся в конце. Разбор важнее скорости — после прогона выпиши, на каком слове запнулся: «гипотеза», «выход», «масштаб». Повторяй именно этот блок, а не весь курс заново.

Считай результат честно, без скидок: 6 из 8 объяснений, 5 из 6 багов и 3 из 4 задач — уверенная четвёрка. Всё выше — пятёрка. Если багов найдено меньше четырёх, дело почти всегда не в невнимательности, а в одном пропущенном правиле: несоблюдённый масштаб, незамороженная сеть, потерянное `/n`. Вернись к уроку, где это правило вводилось, и перечитай только его.

</section>

<section class="mission-step" data-step="3" markdown="1">

<span class="mission-label">Шаг 3 · объясни код · 90 секунд</span>

## Проверь модель

<div class="drill" data-kind="explain" data-seconds="90" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · объясни за 90 секунд · 8 карточек</span>
<button class="drill__start" type="button">Старт</button>
<span class="drill__timer">01:30</span>
</div>

**1. Стационарность**

```python
half = len(y) // 2
t = (y[:half].mean() - y[half:].mean()) / np.sqrt(
    y[:half].var(ddof=1) / half + y[half:].var(ddof=1) / half)
print(t, adfuller(y)[1])
```

**2. ARIMA с интегрированием**

```python
model = ARIMA(y[:200], order=(15, 1, 0)).fit()
pred = model.forecast(len(y) - 200)
print(model.resid.mean(), mean_squared_error(y[200:], pred))
```

**3. Сезонная модель**

```python
m = SARIMAX(train, order=(5, 1, 3),
            seasonal_order=(1, 1, 1, 34)).fit(disp=False)
pred = m.forecast(len(test))
```

**4. Остатки**

```python
resid = m.resid
t = resid.mean() / (resid.std(ddof=1) / np.sqrt(len(resid)))
sm.qqplot(resid, line="45", ax=ax)
```

**5. Автоэнкодер**

```python
z = Dense(2, activation="tanh")(Dense(30, activation="relu")(inp))
out = Dense(64, activation="linear")(Dense(32, activation="relu")(z))
ae = Model(inp, out); enc = Model(inp, z)
ae.compile(optimizer="adam", loss="mse"); ae.fit(X, X, epochs=50)
```

**6. Аномалии**

```python
iso = IsolationForest(contamination=0.05).fit(X_train)
pred = iso.predict(X_test)
emb = TSNE(n_components=2).fit_transform(X_test)
```

**7. GAN**

```python
with tf.GradientTape() as g_tape:
    logits = D(G(z, training=True), training=True)
    loss = bce(tf.ones_like(logits), logits)
g_opt.apply_gradients(zip(
    g_tape.gradient(loss, G.trainable_variables), G.trainable_variables))
```

**8. Доли**

```python
z = (p - p0) / np.sqrt(p0 * (1 - p0) / n)
lo, hi = proportion_confint(p * n, n, method="wilson")
reject, p_adj, _, _ = multipletests(pvals, method="fdr_bh")
```

<div class="drill__qs" markdown="1">
1. Карточка 1: что означает `t` и что — `p` из `adfuller`?
2. Карточка 2: почему `d = 1` и что будет с прогнозом через 20 шагов при `d = 0`?
3. Карточка 3: что означают `(5, 1, 3)` и `(1, 1, 1, 34)`?
4. Карточка 4: три проверки остатков — какие и зачем?
5. Карточка 5: зачем `tanh` в горлышке и `linear` на выходе?
6. Карточка 6: что такое `-1` в `pred` и почему `fit` на train?
7. Карточка 7: чьи веса обновляются и почему метка — единица?
8. Карточка 8: зачем `/n` и зачем `fdr_bh`?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p><strong>1.</strong> <code>t</code> — сравнение средних двух половин, <code>p</code> — критерий на единичный корень; малое p отвергает нестационарность. <strong>2.</strong> <code>d=1</code> — работаем с приращениями; при <code>d=0</code> прогноз выходит на среднее через ~20 точек. <strong>3.</strong> AR(5), одно дифференцирование, MA(3); сезонные AR(1), D=1, MA(1), период 34. <strong>4.</strong> Среднее 0 (t-критерий), стационарность (две половины), нормальность (QQ); без нормальности MSE не интерпретируется. <strong>5.</strong> <code>tanh</code> держит эмбеддинги в <code>[-1,1]</code>, <code>linear</code> нужен, чтобы вернуть произвольные числа. <strong>6.</strong> <code>-1</code> — аномалия; обучение на train, чтобы порог не подгонялся под тест. <strong>7.</strong> Только генератор; единица — «обмануть дискриминатор». <strong>8.</strong> <code>/n</code> — стандартная ошибка доли; <code>fdr_bh</code> — поправка на сотни сравнений.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="4" markdown="1">

<span class="mission-label">Шаг 4 · найди и почини · 5 минут</span>

## Посчитай и почини

<div class="drill drill--bug" data-kind="bug" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · найди ошибку · 6 карточек</span>
<button class="drill__start" type="button">Показать разбор</button>
</div>

**1. Дифференцирование**

```python
d = y.diff().dropna()
pred = ARIMA(d[:200], order=(15, 0, 0)).fit().forecast(len(y) - 200)
print(mean_squared_error(y[200:], pred))
```

**2. Разбиение ряда**

```python
train, test = train_test_split(y, test_size=0.2, random_state=42)
model = SARIMAX(train, order=(5, 1, 3)).fit(disp=False)
```

**3. Декодер**

```python
X = (X - X.mean()) / X.std()
out = Dense(64, activation="sigmoid")(Dense(32, activation="relu")(z))
ae.fit(X, X, epochs=50)
```

**4. Аномалии**

```python
iso = IsolationForest(contamination=50).fit(X_train)
pred = iso.predict(X_test)
```

**5. GAN**

```python
discriminator.trainable = True
combined = Model(g_in, discriminator(generator(g_in)))
combined.compile(loss="binary_crossentropy", optimizer=opt)
combined.train_on_batch(noise, np.ones((batch, 1)))
```

**6. Доли**

```python
z = (p - p0) / np.sqrt(p0 * (1 - p0))
p_value = 2 * (1 - norm.cdf(abs(z)))
```

<div class="drill__qs" markdown="1">
Шесть независимых фрагментов. В каждом найди одну строку с ошибкой и назови исправление.
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p><strong>1.</strong> Последняя строка: прогноз разностей сравнивают с исходным рядом. Нужно восстановить уровень: <code>y[199] + np.cumsum(pred)</code>. <strong>2.</strong> <code>train_test_split</code> перемешивает; на временном ряде — <code>shuffle=False</code> или срез <code>y[:-100]</code>. <strong>3.</strong> <code>sigmoid</code> на выходе регрессии: стандартизованные данные содержат отрицательные значения. Нужен <code>linear</code>. <strong>4.</strong> <code>contamination=50</code> — это доля, допустимо <code>(0, 0.5]</code>; нужно <code>0.05</code>. <strong>5.</strong> Дискриминатор не заморожен: <code>trainable=True</code> до <code>compile</code> — учится говорить «настоящее» на всё. Нужно <code>False</code>. <strong>6.</strong> В знаменателе нет деления на <code>n</code>: <code>np.sqrt(p0 * (1 - p0) / n)</code>.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="5" markdown="1">

<span class="mission-label">Шаг 5 · напиши с нуля · 15 минут</span>

## Перенеси в свой разбор

<div class="drill drill--write" data-kind="write" data-seconds="900" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · напиши с нуля · 4 задачи по 15 минут</span>
<button class="drill__start" type="button">Старт</button>
<span class="drill__timer">15:00</span>
</div>

<div class="drill__task" markdown="1">
**Задача 1. Ряд.** `make_stationary(series, d=1, season=None)` → `(diff_series, restore)`. `restore` по прогнозу разностей возвращает исходный масштаб. Проверка: обучи на `y[:-12]` с `season=12`, подай истинные значения преобразованного ряда на последних 12 шагах — восстановление обязано совпасть с `y[-12:]`; `adfuller` после — меньше.

**Задача 2. Сезон и остатки.** Построй `SARIMAX` с сезоном, посчитай прогноз на последних 60 точках, верни словарь `{mse, mean_resid, t_stat, p_value, stationary}`. Тест — строго после train.

**Задача 3. Автоэнкодер.** Собери автоэнкодер для `8×8×1` с горлышком на 3, верни `(autoencoder, encoder)`, построй scatter эмбеддингов. Проверка: `encoder.predict(X).shape == (n, 3)`.

**Задача 4. Доли.** `attrition_scan(df, alpha=0.05)`: все категориальные признаки, Z для доли, поправка BH, только значимые строки.
</div>

<details class="drill__answer">
<summary>Эталоны и чек-лист</summary>
<pre><code># 1
s = np.asarray(series, float); anchors = []
if season:
    anchors.append(("s", s[-season:].copy())); s = s[season:] - s[:-season]
for _ in range(d):
    anchors.append(("d", s[-1])); s = np.diff(s)
def restore(f):
    out = np.asarray(f, float)
    for kind, v in reversed(anchors):
        if kind == "d":
            out = v + np.cumsum(out)
        else:
            hist = list(v)
            for step in out:
                hist.append(hist[-season] + step)
            out = np.array(hist[len(v):])
    return out

# 2
train, test = y[:-60], y[-60:]
m = SARIMAX(train, order=(5, 1, 3), seasonal_order=(1, 1, 1, 34)).fit(disp=False)
pred = m.forecast(60); r = m.resid
t = r.mean() / (r.std(ddof=1) / np.sqrt(len(r)))

# 3
inp = Input((8, 8, 1))
x = Conv2D(16, 2, strides=2, padding="same", activation="relu")(inp)
z = Dense(3, activation="tanh")(Flatten()(x))
y = Reshape((2, 2, 32))(Dense(128, activation="relu")(z))
out = Conv2DTranspose(1, 2, strides=2, padding="same", activation="sigmoid")(y)

# 4
out = pd.DataFrame(rows)
out["p_adj"] = multipletests(out.p_value, method="fdr_bh")[1]
out = out[out.p_adj < alpha].sort_values("p_adj")
</code></pre>
<p>Чек-лист: в 1 — стек якорей и обратный порядок; в 2 — срез без перемешивания, p двустороннее; в 3 — <code>Reshape</code> перед транспонированной свёрткой, форма выхода равна входу; в 4 — поправка по всем тестам сразу, а не по отфильтрованным. Ни в одной задаче нельзя считать метрику до восстановления масштаба.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="da-14-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- 90 секунд: вход, выход, ключевая операция, одна правка.
- Баг: строка, причина, исправление — три части, не больше.
- 15 минут: рабочий код, потом проверки, потом комментарий о допущениях.
- Любая метрика — только после возврата в исходный масштаб.
- Незначимый результат — тоже результат; так и говори.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** пройди блок 1 на диктофон, послушай, убери слова-паразиты и повтори.
2. **Баг:** придумай по одному своему багу к урокам 8–13 и обменяйся с кем-нибудь.
3. **С нуля:** реши блок 3 за 60 минут суммарно, без подсказок; всё, что не успел, — в список на повтор.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="da-14-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
