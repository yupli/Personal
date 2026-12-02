---
pageClass: ml-notes
---

# 第一章 模型评估与选择

## 第一节 经验误差与过拟合 {#empirical-error-and-overfitting}

### 1. 经验误差与泛化误差

**经验误差**也叫训练误差，是模型 $f$ 在训练集 $D=\{(x_i,y_i)\}_{i=1}^{n}$ 上的平均损失。分类采用 0–1 损失时，预测错记 1、预测对记 0，经验误差就是训练集上的错分比例。

$$
\widehat R_D(f)=\frac{1}{n}\sum_{i=1}^{n}\mathbf 1\{f(x_i)\ne y_i\}.
$$

**泛化误差**是模型在目标分布的新样本上的期望损失。采用 0–1 损失时，它等于错分概率 $R(f)=\Pr(f(X)\ne Y)$。训练误差低的模型在新样本上仍可能表现较差，因此用独立测试集估计泛化误差。

### 2. 过拟合与欠拟合

- **过拟合**（overfitting）是指模型学到了训练集中的噪声或偶然规律，训练误差低，但同分布的独立样本上误差明显更高。例如，分类器记住了垃圾邮件的发件地址，换个地址就容易漏判。
- **欠拟合**（underfitting）是指模型没学到数据中可预测的主要规律，训练误差和独立样本上的误差都较高。例如，分类器只看邮件长度，忽略了更有区分力的关键词和链接。

### 3. 偏差与方差

从同一分布反复抽取等大的训练集，用同一种方法训练，再让各模型对同一个输入 $x$ 预测。记训练集 $D$ 得到的预测为 $f_D(x)$，各次预测的均值为 $\bar f(x)=\mathbb E_D[f_D(x)]$，真实目标的条件均值为 $f^*(x)=\mathbb E[Y\mid X=x]$。

- **偏差**（bias）衡量平均预测对目标的系统性高估或低估。
- **方差**（variance）衡量换一批训练数据后，预测围绕平均值波动多大。

$$
\begin{aligned}
\operatorname{Bias}(x) &= \bar f(x)-f^*(x),\\
\operatorname{Var}(x) &= \mathbb E_D[(f_D(x)-\bar f(x))^2].
\end{aligned}
$$

固定输入 $x$，模型对独立测试样本的期望平方误差可分解为下式。$\sigma^2(x)=\operatorname{Var}(Y\mid X=x)$ 是不可约噪声，表示输入相同时真实目标仍有的随机波动。

$$
\begin{aligned}
&\mathbb E_{D,Y\mid X=x}[(f_D(x)-Y)^2]\\
&\quad=\operatorname{Bias}(x)^2+\operatorname{Var}(x)+\sigma^2(x).
\end{aligned}
$$

用直线拟合弯曲趋势时，换几批数据后预测可能很接近，平均预测仍系统性偏离真实趋势，体现了欠拟合常伴随的高偏差。用高次多项式穿过训练点时，换一批数据就可能得到差异很大的曲线，体现了过拟合常伴随的高方差。

## 第二节 评估方法 {#evaluation-methods}

用未参与训练、能代表未来数据的样本评估模型。设测试集 $D_{\mathrm{test}}$ 含 $m$ 个样本，损失函数为 $\ell$。**测试误差**是模型 $f$ 在测试集上的平均损失，可用来估计泛化误差。

$$
\widehat R_{\mathrm{test}}(f)=\frac{1}{m}\sum_{i=1}^{m}\ell(f(x_i),y_i).
$$

例如，200 封测试邮件中错分 18 封，采用 0–1 损失时，测试误差为 $18/200=9\%$。

### 1. 留出法（Hold-out）

把数据集一次划成互不重叠的训练集和测试集。例如，1,000 封邮件按 80% 和 20% 划分，800 封用于训练，200 封用于测试。

分类时可用**分层抽样**保持两组的类别比例接近原数据集。留出法只训练一次，评估结果受单次划分影响。测试样本越多，误差估计通常越稳定，可用的训练样本也越少。

### 2. 交叉验证法（Cross-validation）

**$k$ 折交叉验证**把数据划成 $k$ 个互不重叠、大小相近的子集。每轮留一折测试，其余 $k-1$ 折用于训练。轮换 $k$ 次，每个样本恰好测试一次、参与训练 $k-1$ 次。

设第 $j$ 折有 $n_j$ 个样本，平均测试损失为 $e_j$。按各折的样本数加权，得到交叉验证误差。

$$
\widehat R_{\mathrm{CV}}=\frac{\sum_{j=1}^{k}n_j e_j}{\sum_{j=1}^{k}n_j}.
$$

各折等大时，对 $k$ 个测试误差直接取平均。例如，对 1,000 封邮件做 5 折交叉验证，每轮用 800 封训练、200 封测试。结果较少依赖一次留出，代价是要训练 5 次。

**留一交叉验证**（leave-one-out cross-validation，LOOCV）是 $k=n$ 的特例，$n$ 为样本总数。每轮用 $n-1$ 个样本训练、留 1 个测试，再对 $n$ 次测试损失取平均。1,000 封邮件需要训练 1,000 次，每次用 999 封。样本较多或单次训练较慢时，计算开销会很大。

### 3. 自助法（Bootstrapping）

从 $n$ 个样本中**有放回抽样** $n$ 次，把抽出的记录连同重复项用于训练。一次也没被抽到的样本称为**袋外样本**（out-of-bag，OOB），用于测试本轮模型。

对任意一个样本，每次没抽到它的概率是 $1-1/n$。连续 $n$ 次都没抽到的概率为

$$
\left(1-\frac{1}{n}\right)^n\xrightarrow[n\to\infty]{}e^{-1}\approx 36.8\%.
$$

当 $n$ 较大时，袋外样本的期望比例约为 36.8%。例如，从 1,000 封邮件中抽 1,000 次，训练记录仍有 1,000 条，平均覆盖约 632 封不同的邮件，余下约 368 封用于测试。可重复抽样和训练，汇总各轮的袋外误差。

数据较少、难以一次划出足够的训练样本和测试样本时，自助法很有用。一个样本可在某轮参与训练，在另一轮参与测试。每轮训练用到的不同样本较少，直接用袋外误差估计全量训练模型的泛化误差会引入**估计偏差**。如果训练样本减少使模型表现变差，袋外误差就容易偏高。

### 4. 验证集（Validation set） {#validation-set}

训练误差可能偏向更容易拟合训练数据的模型。反复用测试集选模型，又容易选中恰好适合这批测试样本的方案，使最终成绩偏乐观。**验证集**用未参与拟合的样本比较候选方案，把独立测试集留给最终评估。

- **训练集**用于拟合模型参数，例如学习邮件分类器中各个特征的权重。
- **验证集**用于选择模型或超参数，例如比较不同的正则化强度。
- **测试集**用于在模型和超参数确定后，估计最终模型的泛化误差。

例如，把 1,000 封邮件按 700、150、150 划分。用训练集拟合三种正则化强度下的模型，按验证误差选定强度，最后用测试集评估。

用 $k$ 折交叉验证调参时，留出的一折就是该轮的验证集。按汇总的验证误差选超参数，再用预先保留的独立测试集评估最终模型。

## 第三节 性能度量 {#performance-metrics}

评估方法决定**用哪些样本评估**，性能度量决定**怎样给预测打分**。回归看预测值偏离真实值的程度，分类可以看预测正确的比例，信息检索还关心返回结果的相关性和覆盖范围。

### 1. 回归任务：MSE 与 RMSE

设测试集有 $n$ 个样本，第 $i$ 个样本的真实值为 $y_i$，预测值为 $\hat y_i$。**均方误差**（mean squared error，MSE）对误差平方后取平均。**均方根误差**（root mean squared error，RMSE）是 MSE 的平方根。

$$
\begin{aligned}
\mathrm{MSE}&=\frac{1}{n}\sum_{i=1}^{n}(\hat y_i-y_i)^2,\\
\mathrm{RMSE}&=\sqrt{\mathrm{MSE}}.
\end{aligned}
$$

平方使大误差的影响更大。MSE 的单位是目标单位的平方，RMSE 与目标单位相同。例如，温度预测误差以摄氏度计分别为 $1$、$-2$ 和 $2$，则 MSE 为 $3\,({}^\circ\mathrm{C})^2$，RMSE 约为 $1.73\,{}^\circ\mathrm{C}$。两个指标都越小越好，在同一测试集上给出的模型排序相同。

### 2. 分类任务：准确率

**准确率**（accuracy）是预测正确的样本占比，等于 $1$ 减去按 0–1 损失计算的错误率。二分类中，真正例（TP）和真负例（TN）分别是预测正确的正类和负类，假正例（FP）和假负例（FN）分别是被错判为正类和负类的样本。

总样本数为 $n=\mathrm{TP}+\mathrm{TN}+\mathrm{FP}+\mathrm{FN}$。

$$
\mathrm{Accuracy}=\frac{\mathrm{TP}+\mathrm{TN}}{n}.
$$

准确率受类别比例影响。例如，1,000 篇文档中只有 20 篇相关。全部判为不相关，准确率仍有 $980/1000=98\%$，召回率却为 $0$。

### 3. 信息检索：精确率与召回率

相关文档是真实正类，返回的文档是预测正类。**精确率** $P$（precision，查准率）是返回结果中相关文档的比例，**召回率** $R$（recall，查全率）是相关文档中被返回的比例。

$$
\begin{aligned}
P&=\frac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FP}},\\
R&=\frac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FN}}.
\end{aligned}
$$

仍以 20 篇相关文档为例。

- **返回前 10 篇**，其中 8 篇相关，精确率为 $8/10=80\%$，召回率为 $8/20=40\%$。
- **返回前 25 篇**，其中 15 篇相关，精确率降至 $15/25=60\%$，召回率升至 $15/20=75\%$。

对同一份排序，扩大返回范围时，召回率不会下降。如果新增结果的相关比例低于原有结果，精确率就会下降。选择返回数量或相关性阈值时，经常需要权衡两者。

### 4. PR 曲线 {#precision-recall-curve}

**PR 曲线**（precision–recall curve）以召回率 $R$ 为横轴、精确率 $P$ 为纵轴。每个返回数量或分类阈值对应一个点。前例的两个点分别是 $(0.40,0.80)$ 和 $(0.75,0.60)$。[PR 曲线示例](https://scikit-learn.org/stable/auto_examples/model_selection/plot_precision_recall.html)

<figure>
  <img src="./resources/precision-recall-curves.png" alt="三条示意 PR 曲线，A 与 B 相交，C 始终较低。对角点线标出了 A 和 B 的平衡点。" width="1116" height="1007" loading="lazy">
  <figcaption>图 1　三个模型的 PR 曲线与平衡点</figcaption>
</figure>

图中用示意点连成三条曲线。相同召回率下，C 的精确率始终低于 A 和 B。A 和 B 则有交叉，召回率为 40% 时 A 更准，80% 时 B 更准。比较这两个模型，需要确定如何权衡精确率和召回率，例如用平衡点或 F 分数。

### 5. 平衡点（BEP） {#break-even-point}

**平衡点**（break-even point，BEP）是 PR 曲线与 $P=R$ 的交点，BEP 的数值就是该点共同的精确率和召回率。图中 A 为 70%，B 为 75%，按 BEP 比较 B 更好。BEP 只反映这个点的表现。如果离散阈值对应的相邻两点落在对角线两侧，可用线性插值估计交点。[《Introduction to Information Retrieval》第 8.4 节](https://www-nlp.stanford.edu/IR-book/html/htmledition/evaluation-of-ranked-retrieval-results-1.html)

### 6. F1 与 $F_\beta$ {#f-score}

**F1 分数**（F1 score）是精确率和召回率的等权调和平均数，任一项偏低都会明显拉低分数。

$$
F_1=\frac{2PR}{P+R}.
$$

沿用前例，返回前 10 篇时，$P=0.80$、$R=0.40$，$F_1\approx 0.533$。返回前 25 篇时，$P=0.60$、$R=0.75$，$F_1\approx 0.667$。后一种设置的精确率较低，F1 却更高。

用 F1 比较 A 和 B 时，可以分别在验证集上选出使 F1 最大的阈值，固定阈值后在同一份独立测试集上比较 F1。

侧重不同，可用加权调和平均数 $F_\beta$，其中 $\beta>0$。

$$
F_\beta=\frac{(1+\beta^2)PR}{\beta^2P+R}.
$$

- $\beta=1$ 时，两者权重相同，得到 $F_1$。
- $\beta>1$ 时更重视召回率，例如 $F_2$ 适合更在意漏检的任务。
- $0<\beta<1$ 时更重视精确率，例如 $F_{0.5}$ 适合更在意误报的任务。

[《Introduction to Information Retrieval》第 8.3 节](https://nlp.stanford.edu/IR-book/pdf/08eval.pdf#page=6)

### 7. 宏平均精确率、召回率与 F1 {#macro-averaging}

**宏平均**（macro-average）可汇总多张二分类混淆矩阵。例如，每次训练和测试得到一张矩阵。多分类时，也可依次把一个类别当作正类、其余类别当作负类，为每类得到一张矩阵。

设第 $i$ 张矩阵的精确率和召回率为 $P_i$ 和 $R_i$。对 $n$ 张矩阵等权平均，得到**宏平均精确率** $\bar P$（macro-P）和**宏平均召回率** $\bar R$（macro-R）。每组权重与样本数无关。

$$
\begin{aligned}
\bar P&=\frac{1}{n}\sum_{i=1}^{n}P_i,\\
\bar R&=\frac{1}{n}\sum_{i=1}^{n}R_i.
\end{aligned}
$$

按教材口径，**宏 F1**（macro-F1）是 $\bar P$ 与 $\bar R$ 的调和平均数。

$$
\mathrm{macro\text{-}F1}=\frac{2\bar P\bar R}{\bar P+\bar R}.
$$

scikit-learn 的 `f1_score(average="macro")` 先算每类的 F1，再取算术平均。平均顺序不同，结果也可能不同。[scikit-learn 文档](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html)

例如，两组的 $(P_i,R_i)$ 分别为 $(0.8,0.2)$ 和 $(0.2,0.8)$。先平均得到 $\bar P=\bar R=0.5$，教材口径的宏 F1 为 $0.5$。先算每组 F1 则各得 $0.32$，平均也是 $0.32$。

### 8. ROC 曲线 {#roc-curve}

二分类模型给样本打分，分数越高越倾向判为正类。把分数达到阈值的样本判为正类，计算该阈值下的两个比例。

$$
\begin{aligned}
\mathrm{TPR}&=\frac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FN}},\\
\mathrm{FPR}&=\frac{\mathrm{FP}}{\mathrm{FP}+\mathrm{TN}}.
\end{aligned}
$$

- **真正例率**（true positive rate，TPR）是实际正类中被识别的比例，也就是召回率。
- **假正例率**（false positive rate，FPR）是实际负类中被误报为正类的比例。

**ROC 曲线**（receiver operating characteristic curve）以 FPR 为横轴、TPR 为纵轴，展示识别正类与误报负类的权衡。阈值从高到低扫过全部分数时，曲线从 $(0,0)$ 到 $(1,1)$。左上角 $(0,1)$ 表示找出所有正类且无误报，对角线表示随机排序基准。[Fawcett，ROC 分析入门](https://www.math.ucdavis.edu/~saito/data/roc/fawcett-roc.pdf#page=2)

例如，6 个测试样本按分数从高到低排列为 $0.9(+)$、$0.8(-)$、$0.7(+)$、$0.6(+)$、$0.5(-)$、$0.4(-)$，括号内为真实类别。阈值取 $0.7$ 时，前三个样本被判为正类，其中 2 个真正例、1 个假正例。图上的坐标为 $(\mathrm{FPR},\mathrm{TPR})=(1/3,2/3)$。

<figure>
  <img src="./resources/roc-auc.png" alt="六个测试样本的阶梯形 ROC 曲线。圆点标出阈值 0.7，虚线表示随机排序基准，曲线下的阴影面积为 7/9。" width="1116" height="1007" loading="lazy">
  <figcaption>图 2　六个样本的 ROC 曲线与曲线下面积</figcaption>
</figure>

### 9. AUC {#roc-auc}

**ROC AUC**（area under the ROC curve）是 ROC 曲线下的面积，取值在 $[0,1]$。完美排序的 AUC 为 $1$，随机排序的期望为 $0.5$。图 2 中两块阴影矩形的面积分别为 $(1/3)(1/3)$ 和 $(2/3)(1)$，相加得 $7/9\approx 0.778$。[Fawcett，ROC 曲线下面积](https://www.math.ucdavis.edu/~saito/data/roc/fawcett-roc.pdf#page=8)

AUC 也衡量**正负样本的排序**。随机抽一正一负，分数记为 $S_+$ 和 $S_-$。正样本得分较高记 1 分，同分记半分，较低记 0 分。AUC 就是期望得分。

$$
\begin{aligned}
\mathrm{AUC}&=\Pr(S_+>S_-)\\
&\quad+\tfrac12\Pr(S_+=S_-).
\end{aligned}
$$

例中 3 个正样本与 3 个负样本组成 9 对。分数为 $0.9$ 的正样本排在 3 个负样本前面，另外两个各排在 2 个负样本前面，共排对 $3+2+2=7$ 对，AUC 同样为 $7/9$。

AUC 汇总了各阈值下的排序表现。如果任务要求低误报，可在同一 FPR 上比较 TPR。如果关心预测为正的样本有多少确实是正类，可通过 [PR 曲线](#precision-recall-curve) 看精确率。
