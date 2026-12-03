---
pageClass: ml-notes cart-lesson
---

# 第三章 决策树

## 第一节 CART 回归树 {#cart-regression}

### 1. CART 回归树的核心思想

CART 回归树（Classification and Regression Tree）的核心思想是**通过递归二分的方式将特征空间划分为若干个区域，使每个区域内样本的目标值尽可能接近，并以区域内样本目标值的均值作为预测结果。**

在每一次节点分裂过程中，采用贪心策略，遍历候选特征及其分裂阈值，选择使左右子节点总平方误差（SSE）最小的分裂方案，直至满足停止条件。

### 2. CART 回归树的训练流程

#### Step 1. 初始化训练数据

给定训练数据集 $D$。

$$
D=\{(x_i,y_i)\}_{i=1}^{N}.
$$

其中，每个样本包含 $p$ 个特征。

$$
x_i=(x_{i1},x_{i2},\ldots,x_{ip}).
$$

#### Step 2. 遍历候选特征及分裂阈值

选择第 $j$ 个特征和分裂阈值 $s$，将当前节点划分为两个子区域。

$$
R_1(j,s)=\{x\mid x_j\le s\}
$$

$$
R_2(j,s)=\{x\mid x_j>s\}.
$$

#### Step 3. 计算左右子节点的预测值

分别计算两个区域内样本目标值的均值。

$$
c_1=\frac{1}{|R_1|}\sum_{x_i\in R_1}y_i
$$

$$
c_2=\frac{1}{|R_2|}\sum_{x_i\in R_2}y_i.
$$

#### Step 4. 确定最优分裂方案

遍历所有可行的候选特征 $j$ 和分裂阈值 $s$，选择使左右子节点总平方误差最小的方案。

$$
\boxed{
(j^*,s^*)=\operatorname*{arg\,min}_{j,s}
\left[
\sum_{x_i\in R_1(j,s)}(y_i-c_1)^2+
\sum_{x_i\in R_2(j,s)}(y_i-c_2)^2
\right]
}.
$$

#### Step 5. 递归分裂

根据最优分裂方案将当前节点划分为左右子节点，并分别重复 Step 2–4，直至满足停止条件，例如最大树深度、最小叶节点样本数量或最小误差下降量。

#### Step 6. 构建最终预测模型

假设最终得到 $J$ 个叶节点，每个叶节点的输出值为

$$
c_j=\frac{1}{|R_j|}\sum_{x_i\in R_j}y_i.
$$

最终的 CART 回归树可以表示为一个分段常数函数。

$$
\boxed{f(x)=\sum_{j=1}^{J}c_j\mathbf{1}(x\in R_j)}.
$$

### 3. 整体流程

<figure class="training-flow" aria-label="CART 回归树整体流程">
  <ol>
    <li>输入训练数据集 <span>D = {(xᵢ, yᵢ)}</span></li>
    <li>遍历候选特征及分裂阈值</li>
    <li>计算左右子节点的均值及总平方误差</li>
    <li>选择 SSE 最小的分裂方案</li>
    <li>划分左右子节点</li>
    <li>是否满足停止条件？</li>
  </ol>
  <div class="training-flow__branches">
    <div><span>否</span><div><span aria-hidden="true">↻</span> 递归分裂子节点</div></div>
    <div><span>是</span><div>确定叶节点输出值</div></div>
  </div>
</figure>

### 4. 核心要点

CART 回归树的训练本质上要解决两个问题。

1. **怎么分裂？** 选择使左右子节点总平方误差最小的特征和阈值。
2. **叶节点预测什么？** 输出落入该叶节点的训练样本目标值的均值。

## 第二节 CART 分类树 {#cart-classification}

### 1. CART 分类树的核心思想

CART 分类树的核心思想是**通过递归二分的方式划分特征空间，使每个区域内样本的类别尽可能一致，并以区域内的多数类别作为预测结果。**

在每一次节点分裂过程中，遍历候选特征及其分裂阈值，选择使左右子节点的**加权基尼指数**最小的分裂方案，直至满足停止条件。

### 2. CART 分类树的训练流程

#### Step 1. 初始化训练数据

给定含 $N$ 个样本的训练数据集 $D$。每个样本含 $p$ 个特征，标签属于 $K$ 个类别之一。

$$
D=\{(x_i,y_i)\}_{i=1}^{N},\qquad y_i\in\mathcal C.
$$

#### Step 2. 遍历候选特征及分裂阈值

选择第 $j$ 个特征和分裂阈值 $s$，将当前节点划分为两个子区域。

$$
R_1(j,s)=\{x\mid x_j\le s\}
$$

$$
R_2(j,s)=\{x\mid x_j>s\}.
$$

#### Step 3. 计算左右子节点的类别比例和基尼指数

在任一子区域 $R$ 内，记类别 $k$ 的样本数为 $n_k(R)$，总样本数为 $|R|$。类别比例是 $p_k(R)=n_k(R)/|R|$，节点的基尼指数为

$$
\operatorname{Gini}(R)=1-\sum_{k\in\mathcal C}p_k(R)^2.
$$

当区域中的样本都属于同一类时，基尼指数为 $0$。不同类别混在一起时，基尼指数越大，节点越不纯。

#### Step 4. 确定最优分裂方案

用两个子节点的样本数占比对各自的基尼指数加权。记 $n=|R_1|+|R_2|$，选择使加权基尼指数最小的候选特征和阈值。

$$
\begin{aligned}
G(j,s)&=\frac{|R_1|}{n}\operatorname{Gini}(R_1)
       +\frac{|R_2|}{n}\operatorname{Gini}(R_2),\\[0.4em]
&\boxed{(j^*,s^*)=\operatorname*{arg\,min}_{j,s}G(j,s)}.
\end{aligned}
$$

#### Step 5. 递归分裂

根据最优分裂方案将当前节点划分为左右子节点，再分别重复 Step 2–4。节点已纯、达到最大树深度、剩余样本不足以形成合格的叶节点，或不纯度下降不足时，可停止分裂。

#### Step 6. 构建最终预测模型

假设最终得到 $J$ 个叶节点。区域 $R_j$ 的预测类别为该叶节点的多数类别。

$$
c_j=\operatorname*{arg\,max}_{k\in\mathcal C}p_k(R_j).
$$

若新样本 $x$ 落入叶节点 $R_j$，最终预测为

$$
\boxed{\hat y(x)=c_j,\quad x\in R_j}.
$$

### 3. 整体流程

<figure class="training-flow" aria-label="CART 分类树整体流程">
  <ol>
    <li>输入训练数据集 <span>D = {(xᵢ, yᵢ)}</span></li>
    <li>遍历候选特征及分裂阈值</li>
    <li>计算左右子节点的类别比例及加权基尼指数</li>
    <li>选择加权基尼指数最小的分裂方案</li>
    <li>划分左右子节点</li>
    <li>是否满足停止条件？</li>
  </ol>
  <div class="training-flow__branches">
    <div><span>否</span><div><span aria-hidden="true">↻</span> 递归分裂子节点</div></div>
    <div><span>是</span><div>确定叶节点的预测类别</div></div>
  </div>
</figure>

### 4. 核心要点

CART 分类树的训练也要解决两个问题。

1. **怎么分裂？** 选择使左右子节点加权基尼指数最小的特征和阈值。
2. **叶节点预测什么？** 输出该叶节点中样本数最多的类别。
