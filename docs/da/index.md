---
title: Анализ данных под экзамен
description: 14 уроков по анализу данных — от EDA и гипотез до ARIMA, аномалий и GAN, с экзаменационными drill.
tags:
  - da
  - exam
---

# Анализ данных под экзамен

<div class="lesson-lead" markdown="1">
Курс собран по твоим лекциям и практикам: EDA, проверка гипотез, PCA/t-SNE, кластеризация, регрессия, Фурье, временные ряды, автоэнкодеры, аномалии и GAN. Каждый урок — теория твоим голосом и три экзаменационных drill: **объяснить код за 90 секунд**, **найти ошибку**, **написать с нуля за 15 минут**.
</div>

<div class="exam-box" markdown="1">
**Почему именно так**

- На экзамене дают код из практики или домашки, а не абстрактную задачу.
- Сначала нужно **понять**, что он делает, и объяснить словами.
- Потом — **найти ошибку** в похожем коде.
- На пятёрку — **написать** свой вариант за 15 минут.

Поэтому в каждом уроке код, баг и задача на написание взяты из твоих же занятий.
</div>

## Уроки

<div class="course-cards" markdown="1">

<a class="course-card" href="01-dannye-i-eda/">
<span class="course-card__tag">урок 1 · данные</span>
<span class="course-card__title">Данные и EDA</span>
<span class="course-card__desc">Типы переменных, пропуски, info/hist, KDE и датасет attrition.</span>
<span class="course-card__meta">25–30 минут</span>
</a>

<a class="course-card" href="02-proverka-gipotez/">
<span class="course-card__tag">урок 2 · статистика</span>
<span class="course-card__title">Проверка гипотез</span>
<span class="course-card__desc">Интервалы, t-критерий, p-value, доли и Z, Уилсон, Бонферрони и BH.</span>
<span class="course-card__meta">30 минут</span>
</a>

<a class="course-card" href="03-ponizhenie-razmernosti/">
<span class="course-card__tag">урок 3 · размерность</span>
<span class="course-card__title">Понижение размерности</span>
<span class="course-card__desc">Random projection, PCA, MDS, t-SNE, UMAP и многообразия.</span>
<span class="course-card__meta">30 минут</span>
</a>

<a class="course-card" href="04-klasterizaciya/">
<span class="course-card__tag">урок 4 · кластеры</span>
<span class="course-card__title">Кластеризация</span>
<span class="course-card__desc">DBSCAN, силуэт, ARI, GMM/EM, BIC и иерархические методы.</span>
<span class="course-card__meta">30 минут</span>
</a>

<a class="course-card" href="05-regressiya/">
<span class="course-card__tag">урок 5 · регрессия</span>
<span class="course-card__title">Регрессия</span>
<span class="course-card__desc">МНК, Крамер, полиномы, R², выбросы, Ridge и Lasso.</span>
<span class="course-card__meta">30 минут</span>
</a>

<a class="course-card" href="06-svertka-i-signaly/">
<span class="course-card__tag">урок 6 · сигналы</span>
<span class="course-card__title">Свёртка и сигналы</span>
<span class="course-card__desc">Скользящее среднее, ЦПТ, автокорреляция, Хаар, Уолш, сжатие.</span>
<span class="course-card__meta">30 минут</span>
</a>

<a class="course-card" href="07-fure-i-spektr/">
<span class="course-card__tag">урок 7 · спектр</span>
<span class="course-card__title">Фурье и спектр</span>
<span class="course-card__desc">Ряд Фурье, комплексные, fftshift, окна, периодограмма, алиасы.</span>
<span class="course-card__meta">30 минут</span>
</a>

<a class="course-card" href="08-vremennye-ryady-arima/">
<span class="course-card__tag">урок 8 · ряды</span>
<span class="course-card__title">Временные ряды: стационарность и ARIMA</span>
<span class="course-card__desc">Дики–Фуллер, Бокс–Кокс, дифференцирование, ACF/PACF, p/d/q.</span>
<span class="course-card__meta">35 минут</span>
</a>

<a class="course-card" href="09-sarima-i-ostatki/">
<span class="course-card__tag">урок 9 · ряды</span>
<span class="course-card__title">SARIMA и остатки</span>
<span class="course-card__desc">Сезонность, SARIMAX, диагностика остатков, QQ и спектр.</span>
<span class="course-card__meta">30 минут</span>
</a>

<a class="course-card" href="10-avtoenkodery/">
<span class="course-card__tag">урок 10 · сети</span>
<span class="course-card__title">Автоэнкодеры</span>
<span class="course-card__desc">Bottleneck, functional API, эмбеддинги и свёрточный вариант.</span>
<span class="course-card__meta">30 минут</span>
</a>

<a class="course-card" href="11-anomalii/">
<span class="course-card__tag">урок 11 · аномалии</span>
<span class="course-card__title">Поиск аномалий</span>
<span class="course-card__desc">Isolation forest, one-class SVM, EllipticEnvelope, LOF, DBSCAN.</span>
<span class="course-card__meta">30 минут</span>
</a>

<a class="course-card" href="12-gan/">
<span class="course-card__tag">урок 12 · генерация</span>
<span class="course-card__title">GAN</span>
<span class="course-card__desc">Генератор, дискриминатор, равновесие Нэша, WGAN.</span>
<span class="course-card__meta">25–30 минут</span>
</a>

<a class="course-card" href="13-proekt-attrition/">
<span class="course-card__tag">урок 13 · кейс</span>
<span class="course-card__title">Проект: HR attrition</span>
<span class="course-card__desc">Полный кейс: EDA, доли, Z, Уилсон, BH, модель и выводы.</span>
<span class="course-card__meta">35–40 минут</span>
</a>

<a class="course-card" href="14-praktikum/">
<span class="course-card__tag">урок 14 · финал</span>
<span class="course-card__title">Экзаменационный практикум</span>
<span class="course-card__desc">Mock-экзамен: 8 объяснений, 6 багов, 4 задачи с нуля.</span>
<span class="course-card__meta">45–60 минут</span>
</a>

</div>

## Как заниматься

1. Читай теорию с цитатами — на экзамене ценят формулировки, а не пересказ.
2. Drill 90 секунд: отвечай вслух, не подглядывая.
3. Баг-хант: сначала сам, потом разбор.
4. «С нуля»: пиши на бумаге или в редакторе, эталон — только после.
5. Повторяй карточки через день и через неделю.

<div class="callout callout--rule" markdown="1">
**Источник.** Курс собран из лекций 3–6 и практик 4–10, 13–14. Где запись обрывается или ASR сломал термин, это помечено. Пропущенные занятия 11–12 восстановлены по связям и помечены как реконструкция.
</div>
