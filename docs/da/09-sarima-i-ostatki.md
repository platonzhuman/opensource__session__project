---
title: SARIMA и остатки
description: Сезонная регрессия через период, семь параметров SARIMAX, три проверки остатков и почему без нормальных остатков MSE не работает.
tags:
  - da
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="da-09" data-subtopic="da-09" data-title="SARIMA и остатки" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="da" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">Анализ данных · SARIMA и остатки · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
ARIMA не знает, что у ряда есть сезон: она видит периодичность как обычную автокорреляцию и тратит на неё порядки. SARIMA добавляет сезон явно — отдельной регрессией через период. Во второй половине урока — то, что обычно забывают: модель без проверки остатков не считается построенной. На экзамене это два вопроса: «что означает `seasonal_order`» и «почему нельзя считать MSE по этим остаткам».
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — `SARIMAX(..., order=(5,1,3), seasonal_order=(1,1,1,34))`: что означает каждая цифра и почему тест идёт после train.
- «Где ошибка?» — `train_test_split` с перемешиванием на временном ряде, сезонный порядок без сезона, остатки проверили только глазами.
- «Напиши» — диагностику остатков: среднее, t-критерий, стационарность, QQ-plot.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# SARIMA и остатки





## 1. Зачем буква S

> «Писарима. Она почти такая же, как Арима, только с буквочкой S».

Идея сезонной части — не «добавить ещё один лаг», а использовать знание о периоде. Если ряд повторяется каждые `S` точек, то лучший предиктор для точки `t` — не `t-1`, а `t-S`.

> «Раз мы знаем период, Давайте на этот период отступим и вот эти вот точечки, по ним построим регрессию».

> «Если эта функция периодична, то когда мы будем строить регрессию, у нас шум уменьшится, а точность предсказания этой точки повысится».

Метафора простая: шаг назад ровно на сезон — и шум, который накопился за этот сезон, перестаёт мешать. Модель видит «то же самое место в прошлом цикле» вместо «соседнюю точку на склоне».

На разминке это проверяли на синтетике: `sin(x/5) + 5*cos(x/2) + x + шум`, от 0 до 100 тысяч точек, четыре минуты на модель. Если сезон угадан, модель вычитает его почти целиком; если нет — борется с ним авторегрессией и проигрывает.

## 2. Семь параметров

У SARIMA их семь, и на экзамене надо уметь назвать каждый.

> «У этой модельки 7 параметров… p и q это параметры для авторегрессии… P большое, q большое. Это то же самое, но для регрессии через период… два параметра для интегрирования… седьмой параметр это у нас сам период».

Раскладываем по полкам:

| Параметр | Что означает |
|---|---|
| `p` | авторегрессия по предыдущим точкам |
| `d` | сколько раз вычли предыдущее значение |
| `q` | скользящее среднее по предыдущим ошибкам |
| `P` | авторегрессия по точкам на расстоянии сезона |
| `D` | сезонное дифференцирование |
| `Q` | скользящее среднее по сезонным ошибкам |
| `S` | сам период |

```python
from statsmodels.tsa.statespace.sarimax import SARIMAX

train, test = y[:-100], y[-100:]

model = SARIMAX(
    train,
    order=(5, 1, 3),
    seasonal_order=(1, 1, 1, 34),
    enforce_stationarity=False,
    disp=False,
).fit()

pred = model.forecast(len(test))
```

Проверка «это точно SARIMA, а не ARIMA» — сезонный порядок из нулей:

```python
SARIMAX(train, order=(5, 1, 3), seasonal_order=(0, 0, 0, 0)).fit(disp=False)
```

Так модель вырождается в обычную ARIMA. Это хороший способ сравнить два варианта на одном графике и увидеть, дал ли сезон выигрыш.

Цена — ресурсы:

> «Она требует еще больше вычислительных ресурсов, чем Arima».

> «Вот сейчас вот этот алгоритм, ребята, жрал 5 гигов оперативки».

На занятии сезон 34 считался около тридцати секунд, и это на небольшом ряде. Поэтому `S` не подбирают перебором от 1 до 100: его берут из знания предметной области — сутки, неделя, год, цикл солнечной активности.



## 3. Остатки — это тоже ряд

Модель построена, но это половина работы. Прогноз хорош тогда, когда ошибка ведёт себя прилично.

> «чтобы у вас прогноз был хороший, эта ошибка должна быть стационарна и иметь нулевое среднее».

Три проверки, все — из предыдущих уроков.

**Среднее равно нулю.** Считаем среднее остатков и t-статистику `m / (s / sqrt(n))`.

> «Итак, среднее здесь 0,97. Я говорил, что голевым оно не будет».

Смещение в 0.97 при большом `n` даёт огромный t и p, близкий к нулю. Такую ошибку называют смещённой: модель систематически промахивается в одну сторону. На занятии t вышло около 26 — при таком значении нулевая гипотеза о нулевом среднем уверенно отвергается.

**Стационарность.** Тот же приём, что в прошлом уроке: делим остатки на две половины по 150 и сравниваем средние.

> «Т-критерии у нас в пределах единицы».

**Нормальность.** Гистограмма и QQ-plot.

> «Берут нормальное распределение, неважно какое, нулевым средним, и начинают считать квантели… И с тем же самым процентом будем идти по нашему распределению, которое у нас есть с ошибками. Если у нас распределение нормальное, ребята, мы должны получить диагональ».

```python
import statsmodels.api as sm
from scipy import stats
import matplotlib.pyplot as plt

resid = model.resid
n = len(resid)

t_stat = resid.mean() / (resid.std(ddof=1) / np.sqrt(n))
p_val = 2 * (1 - stats.norm.cdf(abs(t_stat)))

fig, ax = plt.subplots(1, 2, figsize=(12, 4))
ax[0].hist(resid, bins=17)
sm.qqplot(resid, line="45", ax=ax[1])
plt.show()
```

Почему это не формальность:

> «метод наименьших квадратов… можно использовать только в том случае, если у вас остатки подчиняются нормальному закону распределения».

Смысл: MSE — это оценка максимального правдоподобия при нормальных остатках. Если хвосты тяжёлые, MSE раздувается одним выбросом, и сравнение моделей по нему превращается в сравнение везения. Отсюда и правило: сначала QQ-plot, потом цифры.



## 4. Зачем остатки проверять ещё и спектром

Последний сюжет занятия — параметрическая спектральная оценка. Оконное преобразование Фурье давит ложные пики, но расширяет каждый настоящий в 1.7 раза, поэтому две близкие гармоники всё равно сливаются.

> «для того, чтобы разделять два пика, ребята, используется авторегрессионная модель».

Идея: подогнать AR-модель к ряду и посчитать спектр по её коэффициентам. Коэффициенты дифференциального уравнения пересчитываются в амплитуды спектральных составляющих, и пики получаются острыми, без боковых лепестков. В записи функция названа «арковар» — точное имя API не подтверждается, поэтому на экзамене достаточно сказать «AR-оценка спектра, `arcovar`-подобная функция».

Практическая связка: остатки модели не должны содержать периодичности. Если в спектре остатков торчит пик — сезон угадан не до конца, и `S` или `Q` надо менять.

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
train, test = y[:-100], y[-100:]

model = SARIMAX(
    train,
    order=(5, 1, 3),
    seasonal_order=(1, 1, 1, 34),
    enforce_stationarity=False,
    disp=False,
).fit()

pred = model.forecast(len(test))
mse = mean_squared_error(test, pred)
```

<div class="drill__qs" markdown="1">
1. Что означают `(5, 1, 3)` и `(1, 1, 1, 34)` по отдельности?
2. Почему `train` — это `y[:-100]`, а не случайные 80%?
3. Что изменится, если поставить `seasonal_order=(0, 0, 0, 0)`?
4. Зачем здесь `enforce_stationarity=False`?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p><code>(5, 1, 3)</code> — AR(5), одно дифференцирование, MA(3). <code>(1, 1, 1, 34)</code> — сезонная AR(1), сезонное дифференцирование, сезонная MA(1), период 34. Тест — последние 100 точек, потому что во времени перемешивать нельзя: иначе модель увидит будущее. С нулями сезонная часть исчезает, остаётся ARIMA. <code>enforce_stationarity=False</code> снимает проверку стационарности коэффициентов — нужно, когда после дифференцирования ряд всё ещё пограничный, иначе `fit` падает.</p>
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
from sklearn.model_selection import train_test_split

train, test = train_test_split(y, test_size=0.2, random_state=42)

model = SARIMAX(train, order=(5, 1, 3),
                seasonal_order=(1, 1, 1, 34)).fit(disp=False)
pred = model.forecast(len(test))
print(mean_squared_error(test, pred))
```

<div class="drill__qs" markdown="1">
Код запускается и даже выдаёт правдоподобное число. В чём ошибка и почему на временном ряде она смертельна?
</div>

<details class="drill__answer">
<summary>Разбор</summary>
<p><code>train_test_split</code> по умолчанию перемешивает данные (<code>shuffle=True</code>). В train попадают точки из будущего, а в test — из прошлого, поэтому модель обучается на том, что ещё не наступило, и «прогнозирует» назад. Ошибка занижается, и на реальном прогнозе модель разваливается. Правильно: <code>train, test = y[:-100], y[-100:]</code> или <code>train_test_split(..., shuffle=False)</code>. В записи это сказано прямо: «тестовый датасет должен стоять после обучающего. Иначе будет неправильно».</p>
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
Напиши функцию `residual_report(resid)`, которая возвращает словарь с четырьмя полями:

```python
{
    "mean": float,        # среднее остатков
    "t_stat": float,      # t для гипотезы mean = 0
    "p_value": float,     # двустороннее p
    "stationary": bool,   # среднее двух половин не различается при alpha=0.05
}
```

Плюс отдельно нарисуй гистограмму и QQ-plot. Проверь на остатках `SARIMAX`-модели и на специально испорченных остатках `resid + 0.5`.
</div>

<details class="drill__answer">
<summary>Эталон и чек-лист</summary>
<pre><code>import numpy as np
from scipy import stats

def residual_report(resid, alpha=0.05):
    r = np.asarray(resid, dtype=float)
    n = len(r)
    se = r.std(ddof=1) / np.sqrt(n)
    t_stat = r.mean() / se if se else 0.0
    p_value = 2 * (1 - stats.norm.cdf(abs(t_stat)))

    half = n // 2
    a, b = r[:half], r[half:]
    t_two = (a.mean() - b.mean()) / np.sqrt(
        a.var(ddof=1) / len(a) + b.var(ddof=1) / len(b)
    )
    p_two = 2 * (1 - stats.norm.cdf(abs(t_two)))

    return {
        "mean": r.mean(),
        "t_stat": t_stat,
        "p_value": p_value,
        "stationary": p_two > alpha,
    }
</code></pre>
<p>Чек-лист: деление на ноль при нулевом СКО обработано; p двустороннее; половины считаются по своим <code>n</code>; испорченные остатки дают <code>mean ≈ 0.5</code> и p около нуля; QQ-plot строится через <code>sm.qqplot(resid, line="45")</code>.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="da-09-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- SARIMA = ARIMA + семь параметров; `seasonal_order=(P, D, Q, S)`, `S` берут из предметной области.
- Сезонный порядок из нулей сводит SARIMAX к ARIMA — так сравнивают модели.
- Тест всегда после train: `shuffle=False` или срез `y[-100:]`.
- Остатки проверяют на среднее 0, стационарность и нормальность; MSE законен при нормальных остатках.
- Пик в спектре остатков — сигнал, что сезон угадан не полностью.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, что означают `(1, 1, 1, 34)` и почему `S` нельзя подобрать перебором.
2. **Баг:** найди ошибку в коде, где `train_test_split` без `shuffle=False` применён к временному ряду.
3. **С нуля:** построй SARIMAX с сезоном, проверь остатки всеми тремя способами, построй QQ-plot и напиши вывод: можно ли доверять MSE этой модели.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="da-09-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
