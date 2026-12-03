---
pageClass: ml-notes boosting-standard
---

# 第二章 集成学习

## 第一节 个体集成 {#individual-learners-and-ensembles}

### 1. 集成学习的结构

**集成学习**（ensemble learning）先训练一组**个体学习器**，再按一定策略合并它们的预测。个体学习器是用学习算法训练得到的模型，例如一棵决策树或一个支持向量机（SVM）。分类可用投票，回归可对预测取平均，也可以为各学习器设置不同权重。

- **同质集成**中的个体由同一种算法训练，例如集成多棵决策树。此时，个体学习器也称为**基学习器**。
- **异质集成**中的个体由不同算法训练，例如把决策树和支持向量机的预测结合起来。

### 2. 个体学习器要「好而不同」

集成多个学习器，常能获得比单个学习器更好的泛化性能。要让集成有效，个体学习器既要有一定的**准确性**，也要有**多样性**。例如，几棵决策树若总在同一批样本上出错，投票很难纠正这些错误。如果它们经常错在不同样本上，其他树的正确预测就有机会纠正个别树的错误。

### 3. 串行生成与并行生成

- **串行生成**。个体学习器之间有较强依赖，后续学习器的训练取决于前面学习器的结果，必须按顺序训练。代表方法是 **Boosting**。例如，后续模型可以重点学习前面模型预测较差的样本。
- **并行生成**。训练一个个体学习器时，无需等待其他学习器的训练结果，因此可以同时训练多个学习器。代表方法是 **Bagging** 和**随机森林**。

## 第二节 Boosting {#boosting}

**Boosting** 串行训练基学习器。先用初始训练集训练第一个学习器，再根据已有模型的表现，决定下一轮需要重点修正什么。重复至预设的轮数 $T$，最后把各轮预测加权组合。常见方法的区别在于，每一轮怎样确定修正方向。

<figure class="boosting-map">
  <div class="boosting-map__root"><strong>Boosting</strong></div>
  <ul class="boosting-map__branches">
    <li>
      <div class="boosting-map__node">
        <strong>AdaBoost</strong>
        <small>调整样本权重</small>
      </div>
      <ul class="boosting-map__children">
        <li><strong>AdaBoost.M1</strong> <small>分类</small></li>
        <li><strong>AdaBoost.R2</strong> <small>回归</small></li>
      </ul>
    </li>
    <li>
      <div class="boosting-map__node">
        <strong>Gradient Boosting</strong>
        <small>按损失的负梯度逐轮修正</small>
      </div>
      <ul class="boosting-map__children">
        <li>
          <strong>GBDT</strong> <small>以决策树为基学习器</small>
          <ul class="boosting-map__children">
            <li id="xgboost"><a href="#xgboost-training">XGBoost</a></li>
            <li><a href="#lightgbm">LightGBM</a></li>
            <li>CatBoost</li>
          </ul>
        </li>
      </ul>
    </li>
  </ul>
  <figcaption>图 1　Boosting 的两种思路与代表方法</figcaption>
</figure>

AdaBoost 和 Gradient Boosting 都采用**前向分步加法模型**。每一轮训练一个新的基学习器，把它加到已有的集成模型上。

$$
F_t(x)=F_{t-1}(x)+a_t h_t(x).
$$

- $F_{t-1}(x)$ 是前 $t-1$ 个学习器组成的集成模型。
- $h_t(x)$ 是第 $t$ 轮新训练的基学习器，$a_t$ 是它的组合系数。
- $F_t(x)$ 是加入新学习器后得到的集成模型。

### 从整体迭代流程理解 {#boosting-example}

<figure class="boosting-flow">
  <section class="boosting-flow__card" aria-label="AdaBoost 训练流程">
    <strong>AdaBoost</strong>
    <ol>
      <li>原始训练数据<span>(xᵢ, yᵢ, wᵢ⁽¹⁾)</span></li>
      <li>训练学习器<span>h₁(x)</span></li>
      <li><strong>更新样本权重</strong><span>wᵢ⁽¹⁾ → wᵢ⁽²⁾</span></li>
      <li>训练学习器<span>h₂(x)</span></li>
      <li><strong>再次更新样本权重</strong><span>wᵢ⁽²⁾ → wᵢ⁽³⁾</span></li>
      <li>训练学习器<span>h₃(x)</span></li>
    </ol>
    <small>标签相同，每轮更新样本权重。</small>
  </section>
  <section class="boosting-flow__card" aria-label="Gradient Boosting 训练流程">
    <strong>Gradient Boosting</strong>
    <ol>
      <li>初始化模型<span>F₀(x)</span></li>
      <li>拟合初始负梯度<span>h₁(x)</span></li>
      <li><strong>更新预测，重新计算负梯度</strong><span>rᵢ⁽¹⁾ → rᵢ⁽²⁾</span></li>
      <li>拟合新的负梯度<span>h₂(x)</span></li>
      <li><strong>再次更新预测和负梯度</strong><span>rᵢ⁽²⁾ → rᵢ⁽³⁾</span></li>
      <li>拟合新的负梯度<span>h₃(x)</span></li>
    </ol>
    <small>原始标签相同，每轮更新拟合目标。</small>
  </section>
  <figcaption>图 2　两种方法怎样进入下一轮</figcaption>
</figure>

<div class="boosting-standard-steps">

### 1. AdaBoost {#adaboost-example}

**核心思想是不断调整样本权重，使后续学习器更加关注之前被错分的样本。**

给定训练数据集 $D$。以下是经典二分类 AdaBoost，标签 $y_i\in\{-1,+1\}$。

$$
D=\{(x_i,y_i)\}_{i=1}^{N}.
$$

#### 迭代过程

##### Step 1. 初始化样本权重和集成模型

$$
w_i^{(1)}=\frac{1}{N},\qquad F_0(x)=0.
$$

##### Step 2. 训练第 $m$ 个基学习器

基于当前样本权重和原始标签训练。

$$
h_m(x)=\operatorname{Train}(X,y,w^{(m)}).
$$

##### Step 3. 计算基学习器的加权错误率及组合系数

$$
\epsilon_m=\sum_{i=1}^{N}w_i^{(m)}\mathbf{1}\bigl(y_i\ne h_m(x_i)\bigr).
$$

$$
\alpha_m=\frac12\ln\frac{1-\epsilon_m}{\epsilon_m}.
$$

##### Step 4. 更新样本权重

$$
w_i^{(m+1)}=
\frac{w_i^{(m)}\exp\bigl(-\alpha_m y_i h_m(x_i)\bigr)}{Z_m}.
$$

提高错分样本的权重，降低正确分类样本的权重。$Z_m$ 使权重之和为 $1$。

##### Step 5. 更新集成模型

$$
F_m(x)=F_{m-1}(x)+\alpha_mh_m(x).
$$

重复 Step 2–5，直至达到停止条件。最终模型取加权投票的符号。

$$
\boxed{\hat y(x)=\operatorname{sign}\left(\sum_{m=1}^{M}\alpha_m h_m(x)\right)}.
$$

### 2. Gradient Boosting {#gradient-boosting-example}

**核心思想是拟合当前集成模型损失函数的负梯度，让后续学习器逐轮修正预测结果。**

给定训练数据集 $D$ 及损失函数 $L$。

$$
D=\{(x_i,y_i)\}_{i=1}^{N}.
$$

$$
\mathcal L(F)=\sum_{i=1}^{N}L(y_i,F(x_i)).
$$

#### 迭代过程

##### Step 1. 初始化集成模型

$$
F_0(x)=\operatorname*{arg\,min}_{c}\sum_{i=1}^{N}L(y_i,c).
$$

##### Step 2. 计算当前集成模型的负梯度

$$
r_{im}=-\left[\frac{\partial L(y_i,F(x_i))}{\partial F(x_i)}\right]_{F=F_{m-1}}.
$$

当损失为 $L(y,F)=\tfrac12(y-F)^2$ 时，负梯度就是残差。

$$
r_{im}=y_i-F_{m-1}(x_i).
$$

##### Step 3. 训练第 $m$ 个基学习器

构造这轮的训练数据集。

$$
D_m=\{(x_i,r_{im})\}_{i=1}^{N}.
$$

训练基学习器拟合负梯度。

$$
h_m=\operatorname*{arg\,min}_{h}\sum_{i=1}^{N}\bigl(r_{im}-h(x_i)\bigr)^2.
$$

##### Step 4. 确定基学习器的最优步长

$$
\alpha_m=\operatorname*{arg\,min}_{\alpha}\sum_{i=1}^{N}
L\bigl(y_i,F_{m-1}(x_i)+\alpha h_m(x_i)\bigr).
$$

##### Step 5. 更新集成模型

$$
F_m(x)=F_{m-1}(x)+\eta\alpha_m h_m(x).
$$

$\eta$ 是**学习率**，通常取 $0<\eta\le 1$，控制这一轮实际采用多少修正量。Step 4 算出的 $\alpha_m$ 决定这一轮沿新树方向的最优步长，$\eta$ 再把这一步缩小。例如，某个样本的修正量 $\alpha_m h_m(x)$ 为 $4$，取 $\eta=0.5$ 时，这一轮的预测只增加 $2$。

重复 Step 2–5，直至达到停止条件。

$$
\boxed{F_M(x)=F_0(x)+\eta\sum_{m=1}^{M}\alpha_m h_m(x)}.
$$

这是通用的一阶 Gradient Boosting 流程，具体算法也可以对各叶节点分别优化步长。

</div>

### 总结对比 {#boosting-comparison}

- **AdaBoost** 保留原标签，每轮调整样本权重，再按各基学习器的组合系数加权投票。
- **Gradient Boosting** 每轮重新计算负梯度作为拟合目标，再把新学习器的修正量加到已有预测上。

[拓展阅读 · AdaBoost 与 Gradient Boosting 的逐轮算例](./boosting-worked-examples.md)

## 第三节 GBDT {#gbdt}

<div class="boosting-standard-steps">

### 1. GBDT 的核心思想

**Gradient Boosting 是通用框架，GBDT 是用回归树实现这个框架。** 两者每轮都根据当前集成的损失计算负梯度，用一个新学习器拟合这个方向，再把修正量加到已有预测上。

- **上一节的 Gradient Boosting 流程**先拟合新学习器 $h_m$，然后固定它的输出，只为整个学习器优化一个组合系数 $\alpha_m$，再乘学习率 $\eta$ 加入集成。
- **这里采用的 GBDT 流程**每轮用 CART 回归树拟合负梯度。树的切分决定哪些样本共享同一个修正量。树长好后，再按原损失给每个叶节点分别确定修正量 $\gamma_{jm}$，最后统一乘学习率 $\eta$。例如，两个叶子的修正量分别为 $-3$ 和 $+3$，取 $\eta=0.5$，落在两叶的样本预测就分别减 $1.5$ 和加 $1.5$。

[单棵 CART 回归树](./decision-trees.md#cart-regression)直接拟合训练目标。GBDT 中每棵新树拟合的是本轮计算出的负梯度，下一轮会根据更新后的集成重新计算。

### 2. GBDT 的训练流程

给定训练数据集 $D=\{(x_i,y_i)\}_{i=1}^N$、单个样本的损失函数 $L(y,F)$ 和学习率 $\eta$。

#### Step 1. 初始化集成模型

选一个常数，让所有训练样本的总损失最小。平方损失回归中，这个常数就是目标值的均值。

$$
F_0(x)=\operatorname*{arg\,min}_{c}\sum_{i=1}^{N}L(y_i,c).
$$

#### Step 2. 计算当前集成模型的负梯度

第 $m$ 轮使用已有的整个集成 $F_{m-1}$，给每个样本计算这一轮的拟合目标 $r_{im}$。

$$
r_{im}=-\left[\frac{\partial L(y_i,F)}{\partial F}\right]_{F=F_{m-1}(x_i)}.
$$

对平方损失 $L(y,F)=\tfrac12(y-F)^2$，负梯度就是残差。

$$
r_{im}=y_i-F_{m-1}(x_i).
$$

#### Step 3. 用 CART 回归树拟合负梯度

用 $\{(x_i,r_{im})\}_{i=1}^{N}$ 训练一棵 CART 回归树。每次切分比较左右子节点内拟合负梯度的总平方误差。训练完成后，第 $m$ 棵树把特征空间划分成 $J_m$ 个叶区域 $R_{1m},\ldots,R_{J_m m}$。

#### Step 4. 确定各叶节点的输出

树的结构已经确定。对第 $j$ 个叶区域，找一个修正量 $\gamma_{jm}$，加到该叶所有样本的当前预测上，使**原损失**尽可能小。

$$
\gamma_{jm}=\operatorname*{arg\,min}_{\gamma}
\sum_{x_i\in R_{jm}}L\bigl(y_i,F_{m-1}(x_i)+\gamma\bigr).
$$

平方损失下，最优修正量正好是叶内残差的均值。其他损失可按叶单独优化，因此训练树时拟合的叶值和最终用于更新的叶值可以不同。

#### Step 5. 更新集成模型

若样本 $x$ 落入叶区域 $R_{jm}$，就把该叶的修正量乘以学习率 $\eta$，再加到原预测上。

$$
F_m(x)=F_{m-1}(x)+\eta\gamma_{jm},\qquad x\in R_{jm}.
$$

用更新后的 $F_m$ 进入下一轮，重复 Step 2–5，直至达到停止条件。

#### Step 6. 输出最终预测

设 $h_m(x)$ 是第 $m$ 棵树对样本 $x$ 给出的叶修正量，则最终集成模型为

$$
\boxed{F_M(x)=F_0(x)+\eta\sum_{m=1}^{M}h_m(x)}.
$$

回归时，$F_M(x)$ 可直接作为预测值。以使用对数损失的二分类为例，$F(x)$ 是原始分数，正类概率为 $p(x)=1/(1+e^{-F(x)})$。当真实标签 $y_i\in\{0,1\}$ 时，本轮负梯度为 $y_i-p_{m-1}(x_i)$。这个目标是连续数值，所以**分类任务中的基学习器仍是回归树**。最后把集成分数转成概率，再按阈值输出类别。

### 3. 从整棵树的步长到逐叶优化

**优化思想相同，优化粒度不同。** 两种做法都在问：加上新学习器后，怎样让原训练损失尽可能小？

在上一节的 Gradient Boosting 流程里，拟合完 $h_m$ 后就固定它的输出，只优化一个全模型共享的组合系数 $\alpha_m$。如果新树左右叶的输出为 $-1$ 和 $+2$，候选修正量就分别是 $-\alpha_m$ 和 $2\alpha_m$，两者随同一个系数变化。

经典 GBDT 可以把这一步细化到每个叶节点。CART 回归树是**分段常数函数**，每个样本只落入一个叶节点，同一叶的样本共享一个修正量。固定树的分裂结构后，可以把整棵树的损失按叶拆开。记 $Q_j(\gamma)$ 为第 $j$ 个叶节点加上修正量 $\gamma$ 后的总损失。

$$
Q_j(\gamma)=\sum_{x_i\in R_{jm}}L\bigl(y_i,F_{m-1}(x_i)+\gamma\bigr).
$$

整棵树的损失是 $\sum_{j=1}^{J_m} Q_j(\gamma_{jm})$。改动一个叶子的修正量只会影响对应的那一项，因此可以独立求出每片叶子的最优修正量。左叶和右叶可以分别取 $-2$ 和 $+3$，无需保持初始输出的比例。最后，所有叶子的修正量统一乘以学习率 $\eta$。

[拓展阅读 · 用回归树手算两轮 GBDT](./boosting-worked-examples.md#gradient-boosting-example)

</div>

## 第四节 XGBoost {#xgboost-training}

<div class="boosting-standard-steps">

### XGBoost 的完整训练流程

XGBoost 延续了 GBDT 逐轮加树、逐叶修正预测的思路。下面讨论标量预测、使用 L2 叶权重惩罚的情形。**每轮先用损失的一阶、二阶导数构造带正则项的近似目标，再用这个目标决定怎样分裂、叶子输出多少。**

#### Step 1. 初始化集成模型

选一个常数，使整个训练集的初始损失最小。例如，平方损失下取训练标签的均值。

$$
F_0(x)=\operatorname*{arg\,min}_{c}\sum_{i=1}^{N}L(y_i,c).
$$

#### Step 2. 计算一阶导数和二阶导数

第 $t$ 轮开始时，先固定已有集成。对样本 $i$，记当前预测分数为 $s_i=F_{t-1}(x_i)$。

$$
\begin{aligned}
g_i&=\left.\frac{\partial L(y_i,s)}{\partial s}\right|_{s=s_i},\\
h_i&=\left.\frac{\partial^2 L(y_i,s)}{\partial s^2}\right|_{s=s_i}.
\end{aligned}
$$

$g_i$ 表示当前损失随预测分数变化的方向，$h_i$ 表示曲率。例如，若 $L(y,s)=\tfrac12(y-s)^2$，就有 $g_i=s_i-y_i$、$h_i=1$。这一轮建树时使用这组导数，加入新树后才重新计算。

#### Step 3. 构建本轮近似目标函数

若新树给样本 $i$ 增加修正量 $u$，对它的损失变化做二阶近似，得到 $g_i u+\tfrac12h_i u^2$。同一个叶子的样本共享输出 $w_j$。把落入第 $j$ 个叶区域 $R_{jt}$ 的样本的 $g_i$ 和 $h_i$ 分别相加，记为 $G_j$ 和 $H_j$。

去掉与新树无关的常数项后，本轮目标为

$$
\widetilde{\mathrm{Obj}}^{(t)}
=\sum_{j=1}^{J}\!\left[G_jw_j+\tfrac12(H_j+\lambda)w_j^2\right]+\gamma J.
$$

其中 $J$ 是新树的叶节点数。$\lambda$ 抑制过大的叶子输出，$\gamma$ 是每个叶节点的复杂度惩罚。

#### Step 4. 构建回归树的分裂结构

对候选特征和阈值，分别汇总左右子节点的梯度与二阶导数。对任一节点 $A$，定义 $S(A)=G_A^2/(H_A+\lambda)$。把各节点的最优叶输出代回近似目标，就可以比较分裂前后目标值下降了多少。

$$
\mathrm{Gain}=\tfrac12\bigl[S(L)+S(R)-S(P)\bigr]-\gamma.
$$

这里 $P$ 是父节点，$L$、$R$ 是左右子节点。分裂后多了一个叶子，所以扣除一次 $\gamma$。选择满足约束且净增益最大的正增益分裂，继续长树，直到达到深度限制或没有符合条件的切分。

#### Step 5. 确定各叶节点的输出值

树结构确定后，每个叶子的目标都是一个关于 $w_j$ 的二次函数。令导数 $G_j+(H_j+\lambda)w_j$ 为零，得到叶节点的最优输出。

$$
w_j^*=-\frac{G_j}{H_j+\lambda}.
$$

同一叶的样本得到相同的修正。用指示函数写出本轮新树。

$$
f_t(x)=\sum_{j=1}^{J}w_j^*\,\mathbf{1}(x\in R_{jt}).
$$

#### Step 6. 更新集成模型

把新树的输出乘以学习率 $\eta$，再加到已有预测上。例如，样本所在的叶子输出 $-2$，若 $\eta=0.1$，这一轮的预测分数就减少 $0.2$。

$$
F_t(x)=F_{t-1}(x)+\eta f_t(x).
$$

#### Step 7. 重复迭代

用更新后的集成重新计算导数，重复 Step 2–6，直到达到预设轮数或满足提前停止条件。若最终保留 $T$ 棵树，集成模型为

$$
\boxed{F_T(x)=F_0(x)+\eta\sum_{t=1}^{T}f_t(x)}.
$$

### GBDT 与 XGBoost 的核心区别 {#gbdt-vs-xgboost}

两者都逐轮加入回归树，也都可以独立确定每个叶节点的输出。区别在于**用什么目标来决定树怎么分裂，以及每个叶节点输出多少**。这里的 GBDT 指前面介绍的经典一阶流程。

#### 1. 从拟合负梯度到利用二阶信息

**GBDT** 将损失对当前预测的一阶导数取负，得到伪残差 $r_{it}=-g_i$，再用回归树做最小二乘拟合。

$$
f_t \approx \arg\min_f \sum_{i=1}^{N}(r_{it}-f(x_i))^2.
$$

**XGBoost** 同时使用一阶导数 $g_i$ 和二阶导数 $h_i$。对加入新树后的损失做二阶泰勒展开，略去常数项，得到本轮的近似损失。

$$
\sum_{i=1}^{N}\left[g_i f_t(x_i)+\frac12 h_i f_t(x_i)^2\right].
$$

$g_i$ 描述当前损失的斜率，$h_i$ 描述曲率。两者一起决定预测往哪个方向调整、调整多大。

#### 2. 在目标函数中显式加入树的复杂度惩罚

**GBDT** 的基本目标是降低训练损失，也可以用学习率、树深度等控制模型复杂度。

**XGBoost** 将每棵树的复杂度惩罚直接加进目标函数。前面推导的形式使用叶节点数量惩罚和叶输出的 L2 正则化。

$$
\mathrm{Obj}=\sum_{i=1}^{N}L(y_i,F_T(x_i))+\sum_{t=1}^{T}\Omega(f_t).
$$

$$
\Omega(f_t)=\gamma J+\frac{\lambda}{2}\sum_{j=1}^{J}w_j^2.
$$

$\gamma$ 提高新增叶节点的成本，$\lambda$ 抑制过大的叶节点输出。

#### 3. 节点分裂准则

**GBDT** 选择使左右子节点的伪残差总平方误差最小的分裂。$c_L$、$c_R$ 分别是两侧的伪残差均值。

$$
\mathrm{SSE}=\sum_{x_i\in R_L}(r_{it}-c_L)^2
+\sum_{x_i\in R_R}(r_{it}-c_R)^2.
$$

**XGBoost** 选择使带正则化的二阶近似目标下降最多的分裂。沿用上文的节点得分 $S(A)=G_A^2/(H_A+\lambda)$，净增益为

$$
\mathrm{Gain}=\frac12\bigl[S(L)+S(R)-S(P)\bigr]-\gamma.
$$

#### 4. 叶节点输出值

**GBDT** 在树结构确定后，对每个叶节点独立最小化原始损失。设 $I_j$ 是落在第 $j$ 个叶节点的样本下标集合。

$$
c_{jt}=\arg\min_c\sum_{i\in I_j} L(y_i,F_{t-1}(x_i)+c).
$$

**XGBoost** 对每个叶节点最小化带 L2 正则化的二次近似目标，直接得到最优输出。

$$
w_j^*=-\frac{\sum_{i\in I_j}g_i}{\sum_{i\in I_j}h_i+\lambda}.
$$

取半平方误差损失 $L(y,F)=\tfrac12(y-F)^2$ 时，$r_{it}=y_i-F_{t-1}(x_i)$，且 $h_i=1$。在同一个叶节点上，两种方法的输出分别为

$$
c_{jt}=\frac{\sum_{i\in I_j}r_{it}}{|I_j|},
\qquad
w_j^*=\frac{\sum_{i\in I_j}r_{it}}{|I_j|+\lambda}.
$$

当 $\lambda=0$ 时，这两个叶输出相同。增大 $\lambda$ 会把 XGBoost 的叶输出向零收缩。

**数学上的两项核心变化是引入二阶信息，以及在目标函数中显式加入正则化。** 分裂增益和叶节点输出公式都由这个目标推导而来。

</div>

## 第五节 LightGBM {#lightgbm}

### LightGBM 的完整训练流程

LightGBM 与上一节的 XGBoost 一样，每轮根据当前集成模型的一阶、二阶导数训练一棵回归树。这里重点看**怎样更高效地构建这棵树**。

<div class="boosting-standard-steps">

#### Step 1. 数据预处理

将连续特征的原始值 $x_{ij}$ 映射到离散的箱编号 $b_{ij}$。同一个箱内的特征值在搜索阈值时作为整体处理。

$$
x_{ij}\longrightarrow b_{ij}.
$$

启用 EFB（互斥特征捆绑）时，可把很少同时取非零值的稀疏特征合并存储。分箱和捆绑通常在构建训练数据集时完成，后续训练轮次复用这些结果。

#### Step 2. 初始化集成模型

以最小化训练损失的常数作为初始预测。对于平方误差回归，这个常数就是目标值的平均值。

$$
F_0(x)=\arg\min_{c}\sum_{i=1}^{N} L(y_i,c).
$$

#### Step 3. 计算一阶导数和二阶导数

第 $t$ 轮，用当前集成模型 $F_{t-1}$ 预测每个样本，在该预测值处计算损失的斜率 $g_i$ 和曲率 $h_i$。

$$
g_i=\left.\frac{\partial L(y_i,z)}{\partial z}\right|_{z=F_{t-1}(x_i)},
\qquad
h_i=\left.\frac{\partial^2 L(y_i,z)}{\partial z^2}\right|_{z=F_{t-1}(x_i)}.
$$

以半平方误差为例，$g_i=F_{t-1}(x_i)-y_i$，$h_i=1$。本轮建树时，这些导数保持固定。

#### Step 4. 样本采样（可选）

启用 GOSS（单边梯度采样）时，优先保留 $|g_i|$ 大的样本，再从其余样本中随机抽取一部分。若从小梯度组抽取了比例 $q$ 的样本，就把这些入选样本的梯度和二阶导数统计量乘以 $1/q$，以补偿未入选样本对统计量的贡献。这样可以用更少的样本构建直方图。

#### Step 5. 构建直方图

对当前节点的每个候选特征，按箱汇总参与建树的样本。设 $I_b$ 是当前节点落在该特征第 $b$ 个箱里的入选样本，$\omega_i$ 是采样补偿系数。没有采样补偿时取 $\omega_i=1$。

$$
G_b=\sum_{i\in I_b}\omega_i g_i,
\qquad
H_b=\sum_{i\in I_b}\omega_i h_i.
$$

根节点的直方图覆盖本轮参与建树的样本。节点分裂后，可以利用父节点的直方图更快地得到两个子节点的统计量。

#### Step 6. 寻找最佳分裂方案

**先找每个叶节点的最佳阈值。** 对每个特征依次扫描箱边界。若在第 $k$ 个箱之后切开，前 $k$ 个箱的累计值就是左侧的 $G_L,H_L$，用节点总量减去左侧的值即可得到右侧的 $G_R,H_R$。用这些统计量计算分裂前后的二阶目标下降量。

**再选本次要分裂的叶节点。** LightGBM 采用 Leaf-wise 策略，从所有可分裂叶节点中选择最佳增益最大的一个。分裂后，通常只扫描样本较少的子节点，再逐箱相减得到另一个子节点的直方图。这一步称为直方图相减。

$$
\mathrm{Hist}_{\text{大子节点}}
=\mathrm{Hist}_{\text{父节点}}-\mathrm{Hist}_{\text{小子节点}}.
$$

重复上述过程，直到达到叶节点数上限，或没有满足深度、样本数和最小增益等约束的分裂。

#### Step 7. 计算叶节点输出值

树结构确定后，每个叶节点内的样本共享同一个修正值。在仅考虑叶输出的 L2 正则化时，用叶内的一阶、二阶导数总和 $G_j,H_j$ 直接计算。

$$
w_j^*=-\frac{G_j}{H_j+\lambda}.
$$

设本轮得到 $J_t$ 个叶节点，$R_{jt}$ 为第 $j$ 个叶节点对应的区域。本轮新树的输出为

$$
f_t(x)=\sum_{j=1}^{J_t}w_j^*\,\mathbf{1}(x\in R_{jt}).
$$

#### Step 8. 更新集成模型

将新树的输出乘以学习率 $\eta$，再加到当前预测上。$\eta$ 控制每一轮实际加上多少修正量。

$$
F_t(x)=F_{t-1}(x)+\eta f_t(x).
$$

用新的预测重新计算导数，重复 Step 3–8，直到达到预设轮数或触发提前停止。保留 $T$ 棵树时，最终模型为

$$
\boxed{F_T(x)=F_0(x)+\eta\sum_{t=1}^{T}f_t(x)}.
$$

### LightGBM 相较于 XGBoost 的主要改进 {#lightgbm-vs-xgboost}

两者都可以用二阶信息计算分裂增益和叶节点输出。下表列出 LightGBM 最具代表性的四项建树改进。

| 核心技术 | 改进方向 | 核心思想 |
| --- | --- | --- |
| Histogram | 减少候选分裂点 | 将连续特征分箱，只搜索 Bin 边界 |
| Leaf-wise | 优化树的生长策略 | 优先分裂 Gain 最大的叶节点 |
| GOSS | 减少样本数量 | 保留大梯度样本，随机采样小梯度样本 |
| EFB | 减少有效特征数量 | 将互斥的稀疏特征进行捆绑 |

#### 1. Histogram 减少候选分裂点

假设一个节点的某个连续特征有六个不同取值。逐值搜索要比较五个相邻取值之间的切分。分成三个箱后，只需比较两个箱边界。

<figure class="lgbm-diagram" aria-label="六个特征值合并成三个箱，两个箱间位置可作为阈值">
  <div class="lgbm-flow"><span>箱 1<br>1.0、1.2</span><b>│</b><span>箱 2<br>2.1、2.4</span><b>│</b><span>箱 3<br>3.0、3.5</span></div>
  <figcaption>图 2　竖线对应两个候选切分。同箱的样本在搜索时一起划入左侧或右侧。</figcaption>
</figure>

设各箱的统计量为 $(G_b,H_b)$。扫描到箱 $k$ 时，用前缀和取左侧统计量，再用节点总量减去左侧得到右侧。

$$
(G_L,H_L)=\sum_{b=1}^{k}(G_b,H_b),\qquad
(G_R,H_R)=(G_P,H_P)-(G_L,H_L).
$$

在仅考虑叶输出 L2 正则化的情形，用这些统计量计算该边界的目标下降量。

$$
S(G,H)=\frac{G^2}{H+\lambda},\qquad
\Delta=\frac{S(G_L,H_L)+S(G_R,H_R)-S(G_P,H_P)}{2}.
$$

对单个特征，构建直方图仍需扫过当前节点的 $n$ 个样本。构建完成后，搜索只需扫过 $B$ 个箱。若父节点直方图可复用，还可以用 $\mathrm{Hist}_{\text{父}}-\mathrm{Hist}_{\text{小子}}$ 得到较大子节点的直方图，省去对它的样本扫描。分箱越粗，搜索越快，但可能错过落在箱内的有用阈值。

#### 2. GOSS 减少参与建树的样本数

按 $|g_i|$ 区分样本。假设一轮有 100 个样本，保留绝对梯度最大的 20 个，再从另外 80 个中均匀随机抽取 16 个。建直方图时，实际只累加 36 个样本。

<figure class="lgbm-diagram" aria-label="保留全部20个大梯度样本，从80个小梯度样本中抽16个">
  <div class="lgbm-flow"><span>大梯度组<br>20 个 → 保留 20 个<br>权重 ×1</span><span>小梯度组<br>80 个 → 抽取 16 个<br>权重 ×5</span></div>
  <figcaption>图 3　小梯度组每个样本的入选概率是 16/80，入选后乘以相应的逆概率权重。</figcaption>
</figure>

对于一个箱，记 $A_b$ 为保留的大梯度样本，$S_b$ 为抽中的小梯度样本。若小梯度组的采样比例为 $q$，加权后的箱统计量为

$$
(\widehat G_b,\widehat H_b)=
\sum_{i\in A_b}(g_i,h_i)+\frac{1}{q}\sum_{i\in S_b}(g_i,h_i).
$$

例子中 $q=16/80=0.2$，所以抽中的小梯度样本对统计量的贡献乘以 $5$。在均匀抽样下，补偿后的箱统计量在期望上等于全量统计量。分裂增益对这些统计量是非线性的，抽样仍可能改变最佳分裂。省下的主要是**构建直方图时的逐样本累加**，每轮仍要先计算梯度来确定采样组。

#### 3. EFB 减少建树时需要处理的特征组

以两列互斥的稀疏特征为例。设 $A$ 的非零箱编号是 $1,2$，$B$ 的非零箱编号是 $1,2,3$，$0$ 表示该特征在该行不活跃。给 $B$ 的非零编号加上偏移量 $2$，就能在同一个捆绑列中区分两列。

<figure class="lgbm-diagram" aria-label="A 的非零箱使用编号1至2，B 的非零箱偏移到3至5">
  <div class="lgbm-flow"><span>样本 (A, B)<br>(2, 0)　(0, 1)　(0, 0)</span><b>→</b><span>捆绑编号<br>2　　　 3　　　 0</span></div>
  <figcaption>图 4　捆绑编号 1–2 属于 A，3–5 属于 B，0 表示两列都不活跃。</figcaption>
</figure>

$$
z_i=\begin{cases}
A_i, & A_i>0,\\
2+B_i, & B_i>0,\\
0, & A_i=B_i=0.
\end{cases}
$$

严格互斥时，每行至多进入一个非零区间。扫描捆绑列时，可以按编号区间把梯度统计归到原特征，再在各自的箱范围内评估分裂。原特征的候选阈值仍各自有意义，节省的是稀疏特征的**存储与直方图构建开销**。若捆绑的特征偶尔同时非零，就会产生冲突，捆绑时需要限制这类冲突。

#### 4. Leaf-wise 提高有限分裂次数下的收益

每个可分裂叶节点先找自己的最佳阈值，再比较这些最优增益。设 $\mathcal{L}$ 为当前可分裂的叶节点集合，$\mathcal{C}_{\ell}$ 为叶节点 $\ell$ 上满足约束的候选切分。

$$
(\ell^*,s^*)=\arg\max_{\ell\in\mathcal{L},\,s\in\mathcal{C}_{\ell}}\Delta(\ell,s).
$$

<figure class="lgbm-diagram" aria-label="左叶增益为2，右侧较深叶增益为9，按叶生长选后者">
  <div class="lgbm-flow"><span>根节点</span><b>↙　↘</b></div>
  <div class="lgbm-flow"><span>左侧浅层叶<br>最佳增益 2</span><span>右侧子树中的深层叶<br><strong>最佳增益 9 → 优先分裂</strong></span></div>
  <figcaption>图 5　只剩一次分裂机会时，Leaf-wise 将这次机会用在增益为 9 的深层叶。</figcaption>
</figure>

深度优先级较高的策略会先考虑浅层节点。Leaf-wise 直接比较全部可分裂叶的收益，因此在固定叶节点预算下，往往能让更多分裂用在损失下降较大的位置。这个选择只保证**当前一步**的增益最大。树可能向一侧长得较深，因此训练时还会约束最大深度和最小叶节点样本数。

XGBoost 也支持直方图建树和按增益优先生长。对照时，Histogram 缩小阈值搜索范围，GOSS 缩小用于建直方图的样本集合，EFB 合并稀疏列的处理，Leaf-wise 则调整有限分裂次数的分配。

</div>
