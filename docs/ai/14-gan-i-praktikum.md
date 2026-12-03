---
title: GAN и экзаменационный практикум
description: Состязание генератора и дискриминатора плюс mock-экзамен по всему курсу — 8 объяснений, 6 багов, 4 задачи.
tags:
  - ai
  - exam
hide:
  - navigation
  - toc
---

<div class="mission" data-mission="ai-14" data-subtopic="ai-14" data-title="GAN и экзаменационный практикум" data-review="1,3,7,14,30" data-review-url="../../review/" data-skills="ai" data-strict="1" data-hint-default="Сначала попытка. Потом проверка. Решение — после третьей попытки." markdown="1">

<div class="mission-top">
  <span class="mission-kicker">ИИ · GAN и экзаменационный практикум · 7 шагов</span>
  <span class="mission-track"><span data-progress></span></span>
  <span class="mission-count" data-count>1 / 7</span>
</div>

<section class="mission-step" data-step="1" markdown="1">

<span class="mission-label">Шаг 1 · зачем · 3 минуты</span>

## Зачем это

<div class="lesson-lead" markdown="1">
Последний урок закрывает GAN и собирает весь курс в один экзамен. Сначала — две сети, которые играют друг против друга: генератор из шума и дискриминатор, который ловит подделку. Потом — практикум в формате экзамена: восемь карточек «объясни код за 90 секунд», шесть «найди баг» и четыре «напиши с нуля». Это не новая теория, а проверка того, что предыдущие тринадцать уроков уложились в голове.
</div>

<div class="exam-box" markdown="1">
**Что спрашивают на экзамене**

- «Что делает этот код?» — генератор, дискриминатор, заморозка, `train_on_batch`.
- «Где ошибка?» — не заморожен дискриминатор, перепутаны метки, неверная размерность.
- «Напиши» — мини-GAN, TF-IDF, CNN или пайплайн инференса.
</div>

</section>

<section class="mission-step" data-step="2" markdown="1">

<span class="mission-label">Шаг 2 · теория · 12 минут</span>

## Ключевые идеи

# GAN и экзаменационный практикум





## 1. Две сети против друг друга

GAN — это генератор и дискриминатор. Генератор получает случайный шум и превращает его в объект: «он не решает, какую цифру генерировать. Он просто преобразует шум так, чтобы получилась какая-нибудь цифра и все». Дискриминатор получает объект — настоящий или поддельный — и выдаёт одно число: вероятность, что объект настоящий.

> «GAN это архитектура, в которой нейронные сети пытаются переиграть друг друга. То есть если одна выиграет, вторая проиграет.»

Задачи у них противоположны. Генератор хочет, чтобы дискриминатор не отличил фейк от правды. Дискриминатор хочет отличать всегда. «Это у нас антагонистическое поведение. Это такой термин из теории игры». В отличие от seq2seq, где две сети тянут в одну сторону, здесь улучшение одной ухудшает положение другой.

Нетренированный генератор выдаёт шум. В записи показывали, как после первой эпохи на картинке только мутное пятно, после одиннадцатой — намёк на цифры, после двухсот — узнаваемые символы. Никто не размечал, где какая цифра: дискриминатор сам служит обучающим сигналом.

## 2. Как это обучают

Главный принцип — чередование. «Наш самый главный принцип – это чередовать эти обучения». Сначала шаг дискриминатора: показать ему настоящие картинки с меткой 1 и подделки с меткой 0. Потом шаг генератора: попросить дискриминатор оценить новые подделки, но обновлять веса только генератора.

> «Итак, сначала в генеративно-состязательной сети всегда тренируется дискриминатор.»

Чтобы обновлялась только одна сеть, вторую замораживают через `trainable=False`. «Это означает, что когда мы будем тренировать эту нейронную сеть, дискриминатор тренировать не надо». В Keras после смены `trainable` модель надо перекомпилировать, иначе флаг не подхватится.

Шаг обучения делают вручную, по батчу: `train_on_batch` — «специальная функция, которая позволяет сделать один шаг градиентного спуска». Обычный `fit` здесь неудобен, потому что на каждом шаге меняются и данные, и заморозка.

```python
import numpy as np
from tensorflow.keras import Sequential
from tensorflow.keras.layers import Dense, LeakyReLU, Dropout
from tensorflow.keras.optimizers import Adam

adam = Adam(learning_rate=2e-4, beta_1=0.5)
init = "random_normal"

generator = Sequential([
    Dense(256, input_dim=100, kernel_initializer=init),
    LeakyReLU(0.2),
    Dense(784, activation="tanh"),
])

discriminator = Sequential([
    Dense(1024, input_dim=784),
    LeakyReLU(0.2),
    Dropout(0.3),
    Dense(1, activation="sigmoid"),
])
discriminator.compile(loss="binary_crossentropy", optimizer=adam)

discriminator.trainable = False
gan = Sequential([generator, discriminator])
gan.compile(loss="binary_crossentropy", optimizer=adam)
```

Сборка восстановлена по описанию слоёв в записи: точный листинг там не диктуется, но слои и их порядок названы.

Детали, которые спрашивают. `tanh` на выходе генератора — потому что данные приведены к диапазону [−1, 1]. `sigmoid` на выходе дискриминатора — потому что это бинарная классификация. `LeakyReLU` вместо ReLU: между двумя плотными слоями нужна нелинейность, «иначе первый слой можно выкидывать». `Dropout(0.3)` не даёт дискриминатору запомнить обучающую выборку.

Метки сглаживают: настоящим ставят 0.9, а не 1.0. «Мы ставим 0.9 для того, чтобы дать возможность потом генератору обучиться еще лучше». Слишком уверенный дискриминатор даёт генератору слабый градиент и обучение останавливается. В записи точная схема меток проговаривается сбивчиво, но принцип один: дискриминатор не должен быть уверен в ответе на 100%.

## 3. Равновесие Нэша

GAN — игра с нулевой суммой: «когда у вас сумма игры нулевая, это означает, что кто-то выигрывает, а кто-то проигрывает». Идеальное состояние — когда дискриминатор не лучше случайного угадывания, а генератор выдаёт правдоподобные объекты. Дальше улучшать стратегию в одиночку невыгодно: это и есть равновесие Нэша.

Практически до него не доходят. Обучение нестабильно: одна сеть может стать слишком сильной, и тогда вторая перестаёт учиться. Отсюда приёмы — сглаживание меток, отдельные оптимизаторы, малый learning rate, периодическая заморозка. И `gc.collect()` в цикле: «мусора производит Python прямо вагонами», а Colab падает по памяти.

</section>

<section class="mission-step" data-step="3" markdown="1">

<span class="mission-label">Шаг 3 · объясни код · 90 секунд</span>

## Проверь модель

<div class="drill" data-kind="explain" data-seconds="720" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · объясни за 90 секунд · 8 карточек</span>
<button class="drill__start" type="button">Старт</button>
<span class="drill__timer">12:00</span>
</div>

**1. TF-IDF.** Что делает код и почему `fit` только на train?

```python
vec = TfidfVectorizer(max_features=5000)
X_train = vec.fit_transform(train_texts)
X_test = vec.transform(test_texts)
```

<details class="drill__answer"><summary>Разбор</summary><p>Строит словарь и IDF по train, затем применяет те же веса к test. <code>fit</code> на test — утечка: словарь и частоты подсмотрят в тест. <code>max_features</code> оставляет 5000 самых частых слов, остальные отбрасываются.</p></details>

**2. Word2Vec.** Назови каждый параметр и что будет при `min_count=10`.

```python
model = Word2Vec(sentences, vector_size=300, window=5,
                 min_count=10, sg=1, workers=8)
model.wv.most_similar("whale", topn=5)
```

<details class="drill__answer"><summary>Разбор</summary><p>300 — длина вектора, 5 — окно контекста, 10 — порог частоты, <code>sg=1</code> — SkipGram. Слова с частотой меньше 10 в словарь не попадут, <code>most_similar</code> для них бросит <code>KeyError</code>, а векторы станут грубее, но быстрее.</p></details>

**3. CNN.** Какие формы после каждого слоя?

```python
Conv2D(16, 3, padding="same", input_shape=(28, 28, 1))
MaxPooling2D(2)
Conv2D(32, 3, padding="same")
MaxPooling2D(2)
Flatten()
Dense(10, activation="softmax")
```

<details class="drill__answer"><summary>Разбор</summary><p>28×28×16 → 14×14×16 → 14×14×32 → 7×7×32 → 1568 → 10. <code>same</code> держит размер, пул делит на два, <code>Flatten</code> умножает 7·7·32.</p></details>

**4. U-Net.** Почему здесь `Concatenate`, а не `Add`, и какие размеры?

```python
u = Conv2DTranspose(32, 3, strides=2, padding="same")(p2)  # 16→32
c = Concatenate()([u, d2])
```

<details class="drill__answer"><summary>Разбор</summary><p><code>u</code> — 32×32×32, <code>d2</code> — 32×32×32, вместе 32×32×64. <code>Concatenate</code> сохраняет и признаки декодера, и детали энкодера; <code>Add</code> смешал бы их и потребовал одинакового числа каналов.</p></details>

**5. char-CNN.** Почему на выходе 18 и откуда 620?

```python
Embedding(92, 3, input_length=33)
Conv1D(20, 3, activation="relu")
Flatten()
Dense(18, activation="softmax")
```

<details class="drill__answer"><summary>Разбор</summary><p>18 — число тегов CoNLL, 92 — словарь символов. Свёртка по длине 33 с ядром 3 даёт 31 позицию по 20 каналов: 620. Softmax нормирует 18 чисел, решение — <code>argmax</code>.</p></details>

**6. Веса классов.** Какой класс получит больший вес?

```python
w = 1.0 / np.maximum(counts, 1e-4)
w = w / w.min()
class_weight = {i: float(x) for i, x in enumerate(w)}
```

<details class="drill__answer"><summary>Разбор</summary><p>Самый редкий класс: вес обратен частоте. <code>eps=1e-4</code> ограничивает максимум, иначе класс с нулём примеров получил бы бесконечный вес. Нормировка на минимум не меняет соотношений.</p></details>

**7. Автоэнкодер.** Что вернёт `encoder` и зачем горлышко?

```python
inp = Input((784,))
z = Dense(32, activation="relu")(inp)
out = Dense(784, activation="sigmoid")(z)
ae = Model(inp, out); encoder = Model(inp, z)
```

<details class="drill__answer"><summary>Разбор</summary><p>Вектор из 32 чисел — сжатое представление входа. Горлышко заставляет сеть отбросить несущественное; без него она выучит тождество. Выход — реконструкция 784 пикселя в [0, 1].</p></details>

**8. GAN.** Что обучается в `gan.train_on_batch`, а что нет?

```python
discriminator.trainable = False
gan = Sequential([generator, discriminator])
gan.compile(loss="binary_crossentropy", optimizer=adam)
gan.train_on_batch(noise, np.ones((batch, 1)))
```

<details class="drill__answer"><summary>Разбор</summary><p>Только генератор. Дискриминатор заморожен и служит функцией потерь: его веса не меняются. Метка 1 говорит, что генератор хочет, чтобы фейк был признан настоящим. Компиляция после смены <code>trainable</code> обязательна.</p></details>
</div>

</section>

<section class="mission-step" data-step="4" markdown="1">

<span class="mission-label">Шаг 4 · найди и почини · 5 минут</span>

## Посчитай и почини

<div class="drill drill--bug" data-kind="bug" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · найди ошибку · 6 карточек</span>
<button class="drill__start" type="button">Показать разборы</button>
</div>

**1. TF-IDF.** Почему веса «наоборот»?

```python
df = (tf > 0).sum(axis=0)
idf = df / N
X = tf * idf
```

<details class="drill__answer"><summary>Разбор</summary><p><code>df / N</code> даёт большой вес частым словам. Нужно <code>np.log(N / np.maximum(df, 1))</code>; тогда слово, встречающееся везде, получает 0.</p></details>

**2. Word2Vec.** Почему падает `most_similar`?

```python
text = open("book.txt").read()
model = Word2Vec(text, vector_size=100, min_count=3)
model.wv.most_similar("whale")
```

<details class="drill__answer"><summary>Разбор</summary><p>В модель отдана строка, а не список предложений: gensim итерирует её по символам и учит эмбеддинги букв. Нужно <code>[text.split()]</code> или список строк-предложений.</p></details>

**3. CNN.** Почему `Negative dimension size`?

```python
Conv2D(16, 3, activation="relu", input_shape=(28, 28, 1))
Conv2D(16, 3, strides=2, padding="same", activation="relu")
Conv2D(32, 3, activation="relu")
Conv2D(32, 3, strides=2, padding="same", activation="relu")
Conv2D(32, 3, activation="relu")
Conv2D(32, 3, strides=2, padding="same", activation="relu")
Conv2D(32, 3, activation="relu")
```

<details class="drill__answer"><summary>Разбор</summary><p>28→26→13→11→6→4→2, и последняя свёртка 3×3 применяется к карте 2×2: ядро больше входа. Нужно <code>padding="same"</code> у последнего слоя, ядро 1×1 или убрать слой. Проверяй <code>n ≥ k</code> перед каждой valid-свёрткой.</p></details>

**4. U-Net.** Почему не соединяется skip?

```python
u = Conv2DTranspose(32, 3, strides=2, padding="same")(p2)  # 32×32
c = Concatenate()([u, d1])                                  # d1 — 64×64
```

<details class="drill__answer"><summary>Разбор</summary><p>Пространственные размеры разные: 32×32 против 64×64. Нужен skip того же уровня — <code>d2</code>, а не <code>d1</code>.</p></details>

**5. Веса классов.** Что не так с формулой?

```python
weights = counts / counts.sum()
class_weight = {i: float(w) for i, w in enumerate(weights)}
```

<details class="drill__answer"><summary>Разбор</summary><p>Частый класс получает больший вес, редкий — меньший: дисбаланс усиливается. Нужно <code>1.0 / np.maximum(counts, 1e-4)</code>.</p></details>

**6. GAN.** Почему обучение расходится?

```python
discriminator.trainable = True
gan = Sequential([generator, discriminator])
gan.compile(loss="binary_crossentropy", optimizer=adam)
gan.train_on_batch(noise, np.ones((batch, 1)))
```

<details class="drill__answer"><summary>Разбор</summary><p>Дискриминатор не заморожен: на шаге генератора обновляются обе сети, и дискриминатор учится на тех же фейках, которые генератор пытается улучшить. Перед сборкой <code>gan</code> нужно <code>discriminator.trainable = False</code> и перекомпиляция.</p></details>
</div>

</section>

<section class="mission-step" data-step="5" markdown="1">

<span class="mission-label">Шаг 5 · напиши с нуля · 15 минут</span>

## Перенеси в свой разбор

<div class="drill drill--write" data-kind="write" data-seconds="3600" markdown="1">
<div class="drill__bar">
<span class="drill__tag">drill · напиши с нуля · 4 задачи</span>
<button class="drill__start" type="button">Старт</button>
<span class="drill__timer">60:00</span>
</div>

<div class="drill__task" markdown="1">
**1. TF-IDF (15 минут).** Функция `tfidf(corpus)` → `(vocab, X)`, TF — счётчик, IDF — `log(N/df)`, плюс `top_words(row, k)`. Проверка: слово, встречающееся во всех документах, весит 0.

**2. CNN (15 минут).** Модель для MNIST: два блока `Conv2D(…, 3, same)` + `MaxPooling2D(2)`, затем `Flatten`, `Dropout(0.3)`, `Dense(10, softmax)`. После второго пула — 7×7×C. Посчитай параметры.

**3. POS-пайплайн (15 минут).** `build_model(92, 33, 18)` и `predict_tags(words, ...)`: слово → коды символов → дополнение до 33 → `argmax` → `id2label`. Проверь на слове длиннее 33 символов.

**4. Мини-GAN (15 минут).** Генератор 100 → 256 → 784 `tanh`, дискриминатор 784 → 1024 → 1 `sigmoid`, заморозка и один шаг каждого. Проверка: после шага дискриминатора его веса изменились, после шага GAN — нет.
</div>

<details class="drill__answer">
<summary>Эталоны и чек-лист</summary>
<pre><code># 1
def tfidf(corpus):
    toks = [c.lower().split() for c in corpus]
    vocab = sorted({w for d in toks for w in d})
    idx = {w: i for i, w in enumerate(vocab)}
    tf = np.zeros((len(corpus), len(vocab)))
    for i, d in enumerate(toks):
        for w in d:
            tf[i, idx[w]] += 1
    df = (tf &gt; 0).sum(axis=0)
    return vocab, tf * np.log(len(corpus) / np.maximum(df, 1))

# 2
model = Sequential([
    Conv2D(16, 3, padding="same", activation="relu", input_shape=(28, 28, 1)),
    MaxPooling2D(2),
    Conv2D(32, 3, padding="same", activation="relu"),
    MaxPooling2D(2),
    Flatten(), Dropout(0.3), Dense(10, activation="softmax"),
])

# 3
def predict_tags(words, model, char2id, id2label, max_len=33):
    X = np.zeros((len(words), max_len), dtype="int32")
    for i, w in enumerate(words):
        ids = [char2id.get(ch, 0) for ch in w.lower()][:max_len]
        X[i, :len(ids)] = ids
    return [(w, id2label[int(k)]) for w, k in zip(words, model.predict(X).argmax(1))]

# 4
discriminator.trainable = False
gan = Sequential([generator, discriminator])
gan.compile(loss="binary_crossentropy", optimizer=adam)

noise = np.random.normal(0, 1, (batch, 100))
fake = generator.predict(noise, verbose=0)

discriminator.trainable = True
discriminator.compile(loss="binary_crossentropy", optimizer=adam)
discriminator.train_on_batch(real, np.full((batch, 1), 0.9))
discriminator.train_on_batch(fake, np.zeros((batch, 1)))

discriminator.trainable = False
discriminator.compile(loss="binary_crossentropy", optimizer=adam)
gan.train_on_batch(noise, np.ones((batch, 1)))
</code></pre>
<p>Чек-лист: в TF-IDF <code>log(N/df)</code> и защита от нуля; в CNN размеры сходятся и пул стоит после свёртки; в пайплайне слово обрезается до 33; в GAN дискриминатор заморожен до компиляции <code>gan</code>, а метки генератора — единицы. На экзамене сначала назови вход и выход каждой функции, потом пиши.</p>
</details>
</div>

</section>

<section class="mission-step" data-step="6" markdown="1">

<span class="mission-label">Шаг 6 · собери половину · 10 минут</span>

## Собери половину

Сделай половину задачи из шага 5: выпиши план и первые строки кода, не открывая эталон. Затем запиши, где остановился и что вызывает сомнение.

<textarea data-save="ai-14-half" rows="5" placeholder="План, первые строки, где остановился"></textarea>

</section>

<section class="mission-step" data-step="7" markdown="1">

<span class="mission-label">Шаг 7 · что сдать · 5 минут</span>

## Что сдать

<div class="check-list" markdown="1">
- GAN — две сети с противоположными целями, а не одна сеть с двумя выходами.
- Порядок шага: сначала дискриминатор, потом генератор; вторую сеть замораживают.
- `tanh` у генератора под данные [−1, 1], `sigmoid` у дискриминатора под бинарный ответ.
- Сглаживание меток 0.9 и `Dropout` стабилизируют обучение.
- Экзамен проверяет не definitions, а умение прочитать код, найти одну ошибку и написать вариант.
</div>

<div class="homework" markdown="1">
**Домашка**

1. **Понимание:** объясни за 90 секунд, почему в GAN сначала обучают дискриминатор и что сломается при обратном порядке.
2. **Баг:** убери `discriminator.trainable = False` и покажи по истории лоссов, что обучение расходится.
3. **С нуля:** собери GAN на MNIST, обучи 50 эпох, сохрани картинки после 1, 10 и 50 эпох. Затем пройди практикум ещё раз без подсказок — это и есть репетиция экзамена.
</div>

**Защита:** объясни каждую строку своего кода и назови проверку.

<textarea data-save="ai-14-mistake" rows="4" placeholder="Где я ошибся и как это заметить в следующий раз"></textarea>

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
